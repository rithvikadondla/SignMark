"""Read-only information endpoints: health, classes, config, insights, report images."""
import json
from pathlib import Path

from flask import Blueprint, current_app, send_from_directory

from src.api.responses import fail, ok
from src.model_service import TASKS

bp = Blueprint("info", __name__)
PUBLIC_KEY = {"alphabet": "alphabet", "numbers": "number", "phrases": "phrase"}   # names used in the API contract


@bp.get("/api/health")
def health():
    svc = current_app.extensions["signmark_models"]
    return ok({"status": "ok", "models": svc.status()})


@bp.get("/api/classes")
def classes():
    svc = current_app.extensions["signmark_models"]
    return ok({PUBLIC_KEY[t]: {"available": svc.available(t), "classes": svc.class_names(t)} for t in TASKS})


@bp.get("/api/config")
def config():
    svc = current_app.extensions["signmark_models"]
    c = current_app.config
    return ok({"confidence_threshold": c["DEFAULT_THRESHOLD"],
               "thresholds": {PUBLIC_KEY[t]: svc.threshold(t) for t in TASKS},
               "green_frames_required": c["GREEN_FRAMES"], "red_frames_required": c["RED_FRAMES"],
               "frame_interval_ms": c["FRAME_INTERVAL_MS"], "max_upload_mb": c["MAX_UPLOAD_MB"],
               "frame_input": {"alphabet": "square crop of the guide box", "number": "square crop of the guide box",
                               "phrase": "the full 4:3 camera frame"}})


@bp.get("/api/insights")
def insights():
    reports = Path(current_app.config["REPORTS_DIR"])
    source = reports / "model_insights.json"
    if not source.exists():
        return ok({"available": False, "message": "Evaluation has not been completed yet."})
    data = json.loads(source.read_text(encoding="utf-8"))
    model_names = {
        "cnn": "Convolutional neural network (CNN)",
        "mobilenetv2": "MobileNetV2 (transfer learning)",
        "random_forest": "Random Forest (32×32 pixel features)",
        "svm_rbf": "RBF SVM (32×32 pixel features)",
        "landmarks_mlp": "MLP (63 hand-landmark features)",
        "landmarks_random_forest": "Random Forest (63 hand-landmark features)",
        "landmarks_svm_rbf": "RBF SVM (63 hand-landmark features)",
    }
    def model_label(model_id):
        return model_names.get(model_id, str(model_id or "Model").replace("_", " "))

    images = [
        {"title": "Model comparison", "description": "Held-out test accuracy and macro F1 across the evaluated models.", "file": "model_comparison.png"},
        {"title": "Per-class F1 · active models", "description": "Class-level F1 scores for the models currently used by Sign Studio.", "file": "per_class_f1.png"},
        {"title": "Training image balance", "description": "Number of training images available for each class.", "file": "class_distribution.png"},
    ]
    task_labels = {"alphabet": "Alphabet", "numbers": "Numbers", "phrases": "Phrases"}
    for task, info in data.get("tasks", {}).items():
        if not info.get("available"):
            continue
        active = info.get("deployed_model") or {}
        model_id = active.get("model") or info.get("details_describe")
        if info.get("confusion_matrix_file"):
            images.append({
                "title": f"{task_labels.get(task, task.title())} · {model_label(model_id)} confusion matrix",
                "description": "Held-out test predictions. Darker cells show more examples in that true/predicted class pair.",
                "file": info["confusion_matrix_file"],
            })
        if model_id:
            history_file = f"{task}_{model_id}_training_history.png"
            if (reports / history_file).exists():
                images.append({
                    "title": f"{task_labels.get(task, task.title())} · {model_label(model_id)} training history",
                    "description": "Training and validation loss and accuracy across epochs.",
                    "file": history_file,
                })
    images = [dict(image, url=f"/reports/{image['file']}") for image in images if (reports / image["file"]).is_file()]
    models = []
    for task, info in data.get("tasks", {}).items():
        if not info.get("available"):
            continue
        for model in info.get("models", []):
            model_id = model.get("model")
            models.append({
                "task": task,
                "algorithm": model_id,
                "family": model.get("family"),
                "features": model.get("features"),
                "images": model.get("images"),
                "accuracy": model.get("accuracy"),
                "precision": model.get("precision_macro"),
                "recall": model.get("recall_macro"),
                "f1": model.get("f1_macro"),
                "validation_accuracy": model.get("validation_accuracy"),
                "deployed": model.get("deployed", False),
            })
    return ok({"available": True, "generated": data.get("generated"), "models": models,
               "tasks": data.get("tasks"), "images": images, "notes": data.get("limitations", [])})


@bp.get("/reports/<path:name>")
def report_image(name):
    if not name.lower().endswith(".png"):
        return fail("NOT_FOUND", "Only chart images are served here.", 404)
    return send_from_directory(Path(current_app.config["REPORTS_DIR"]), name)
