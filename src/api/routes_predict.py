"""Prediction endpoints: uploaded image, webcam frame, sign-practice check."""
import base64
import binascii

import cv2
import numpy as np
from flask import Blueprint, current_app, request

from src.api.responses import fail, ok
from src.model_service import normalize_mode

bp = Blueprint("predict", __name__)
ALLOWED_EXT = {".jpg", ".jpeg", ".png"}
PUBLIC_KEY = {"alphabet": "alphabet", "numbers": "number", "phrases": "phrase"}


class ApiError(Exception):
    def __init__(self, code, message, status=400):
        self.code, self.message, self.status = code, message, status


@bp.errorhandler(ApiError)
def handle_api_error(e):
    return fail(e.code, e.message, e.status)


def decode_image(data):
    """bytes -> RGB uint8 array, or ApiError."""
    img = cv2.imdecode(np.frombuffer(data, dtype=np.uint8), cv2.IMREAD_COLOR)
    if img is None or img.shape[0] < 16 or img.shape[1] < 16:
        raise ApiError("BAD_IMAGE", "The file is not a readable image.")
    return cv2.cvtColor(img, cv2.COLOR_BGR2RGB)


def get_task(mode):
    raw_mode = str(mode or "").strip().lower()
    svc = current_app.extensions["signmark_models"]
    if raw_mode == "auto":
        if not any(svc.available(task) for task in ("alphabet", "numbers", "phrases")):
            raise ApiError("MODEL_NOT_AVAILABLE", "No sign models are available yet.", 503)
        return "auto"
    task = normalize_mode(raw_mode)
    if task is None:
        raise ApiError("BAD_MODE", "mode must be 'auto', 'alphabet', 'number' or 'phrase'.")
    if not svc.available(task):
        raise ApiError("MODEL_NOT_AVAILABLE", f"The {mode} model is not available yet.", 503)
    return task


def frame_from_json(body, task):
    """Decode a camera frame; honor a hand crop already centered by MediaPipe."""
    if not isinstance(body, dict) or not isinstance(body.get("image"), str):
        raise ApiError("VALIDATION_ERROR", "JSON body with an 'image' field (base64) is required.")
    text = body["image"].split(",", 1)[-1]
    if len(text) > current_app.config["MAX_FRAME_B64"]:
        raise ApiError("FILE_TOO_LARGE", "The frame is too large. Send a smaller JPEG.", 413)
    try:
        raw = base64.b64decode(text, validate=True)
    except (binascii.Error, ValueError):
        raise ApiError("BAD_IMAGE", "The image is not valid base64.")
    rgb = decode_image(raw)

    # Untargeted full-frame callers use the centered camera guide for alphabet/numbers.
    if task in ("alphabet", "numbers") and body.get("hand_crop") is not True:
        height, width = rgb.shape[:2]
        side = max(1, round(min(height, width) * 0.8))
        left = (width - side) // 2
        top = (height - side) // 2
        rgb = rgb[top:top + side, left:left + side]
    return rgb


def run_prediction(task, rgb):
    svc = current_app.extensions["signmark_models"]
    try:
        return svc.predict(task, rgb)
    except LookupError as e:
        raise ApiError("MODEL_NOT_AVAILABLE", str(e), 503)
    except Exception as e:
        raise ApiError("SERVER_ERROR", f"Prediction failed: {e}", 500)


def prediction_payload(task, result):
    return {"mode": PUBLIC_KEY[task], "detected_mode": PUBLIC_KEY[task],
            "hand_detected": None, "status": result["status"],
            "label": result["label"], "confidence": result["confidence"], "top3": result["top3"],
            "landmarks": None, "threshold": result["threshold"], "message": result["message"]}


def run_auto_prediction(rgb, camera_frame=False):
    svc = current_app.extensions["signmark_models"]
    try:
        return svc.predict_auto(rgb, camera_frame=camera_frame)
    except LookupError as e:
        raise ApiError("MODEL_NOT_AVAILABLE", str(e), 503)
    except Exception as e:
        raise ApiError("SERVER_ERROR", f"Prediction failed: {e}", 500)


def capture_feedback(rgb):
    """Give simple image-quality tips without claiming that a hand was detected."""
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    brightness = float(np.mean(gray))
    sharpness = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    tips = []
    if brightness < 48:
        tips.append("The frame looks dark. Add light in front of your hand.")
    elif brightness > 215:
        tips.append("The frame looks very bright. Avoid glare and strong backlight.")
    if sharpness < 24:
        tips.append("The frame looks blurry. Hold your hand and camera steady.")
    if not tips:
        tips.append("Lighting and image clarity look good. Keep your full hand inside the guide.")
    return {"tips": tips, "brightness": round(brightness, 1), "sharpness": round(sharpness, 1)}


def auto_prediction_payload(result):
    return {"mode": "auto", "detected_mode": PUBLIC_KEY[result["detected_task"]],
            "hand_detected": None, "status": result["status"], "label": result["label"],
            "confidence": result["confidence"], "top3": result["top3"], "landmarks": None,
            "threshold": result["threshold"], "message": result["message"]}


@bp.post("/api/predict/image")
def predict_image():
    file = request.files.get("file")
    if file is None or not file.filename:
        raise ApiError("NO_FILE", "Upload an image in the 'file' field.")
    name = file.filename.lower()
    if not any(name.endswith(ext) for ext in ALLOWED_EXT):
        raise ApiError("BAD_FILE_TYPE", "Only JPG, JPEG and PNG images are accepted.")
    task = get_task(request.form.get("mode"))
    rgb = decode_image(file.read())
    if task == "auto":
        return ok(auto_prediction_payload(run_auto_prediction(rgb)))
    return ok(prediction_payload(task, run_prediction(task, rgb)))


@bp.post("/api/predict/frame")
def predict_frame():
    body = request.get_json(silent=True)
    task = get_task((body or {}).get("mode"))
    rgb = frame_from_json(body, task)
    if task == "auto":
        result = auto_prediction_payload(run_auto_prediction(rgb, camera_frame=True))
    else:
        result = prediction_payload(task, run_prediction(task, rgb))
    result["capture_feedback"] = capture_feedback(rgb)
    return ok(result)


@bp.post("/api/practice/check")
def practice_check():
    """One webcam frame vs the expected sign. The FRONTEND counts consecutive frames:
    yellow = not reliable yet, match = expected sign seen, mismatch = a different sign seen."""
    body = request.get_json(silent=True)
    task = get_task((body or {}).get("mode"))
    expected = (body or {}).get("expected_label")
    svc = current_app.extensions["signmark_models"]
    if not isinstance(expected, str) or expected not in svc.class_names(task):
        raise ApiError("VALIDATION_ERROR", "expected_label must be one of the classes for this mode.")
    result = run_prediction(task, frame_from_json(body, task))
    if result["status"] != "confident":
        state, msg = "yellow", "Adjusting... hold your hand steady in the box."
    elif result["label"] == expected:
        state, msg = "match", "That looks right."
    else:
        state, msg = "mismatch", f"This looks like {result['label']}. Try again."
    return ok({"state": state, "expected_label": expected, "detected_label": result["label"],
               "confidence": result["confidence"], "landmarks": None, "message": msg})
