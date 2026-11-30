document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // ELEMENTS
    // ==========================================

    const imageInput = document.getElementById("imageInput");
    const imagePreview = document.getElementById("imagePreview");
    const chooseImageBtn = document.getElementById("chooseImageBtn");
    const uploadArea = document.getElementById("uploadArea");

    const recognizeBtn = document.getElementById("recognizeBtn");
    const removeImageBtn = document.getElementById("removeImageBtn");
    const resetStudioBtn = document.getElementById("resetStudioBtn");

    const startCameraBtn = document.getElementById("startCamera");
    const studioModeTabs = document.querySelectorAll("[data-studio-mode]");
    const studioContainer = document.getElementById("studioContainer");

    const cameraPreview = document.getElementById("cameraPreview");
    const cameraStatus = document.getElementById("cameraStatus");

    const handOverlayCanvas =
        document.getElementById("handOverlayCanvas");

    const handCtx = handOverlayCanvas
        ? handOverlayCanvas.getContext("2d")
        : null;

    const prediction = document.getElementById("prediction");
    const confidence = document.getElementById("confidence");
    const resultMessage = document.getElementById("resultMessage");
    const confidenceBar = document.getElementById("confidenceBar");

    const recognitionFeedback =
        document.getElementById("recognitionFeedback");

    const feedbackIcon = document.getElementById("feedbackIcon");
    const feedbackText = document.getElementById("feedbackText");

    const processingIndicator =
        document.getElementById("processingIndicator");
    const speechText = document.getElementById("speechText");
    const speechVoice = document.getElementById("speechVoice");
    const speechStatus = document.getElementById("speechStatus");
    const speakTextBtn = document.getElementById("speakText");
    const clearSpeechBtn = document.getElementById("clearSpeech");
    const speechBackBtn = document.getElementById("speechBackToRecognition");
    const speechPreviewBtn = document.getElementById("previewSpeechVoice");
    const speechResetBtn = document.getElementById("speechResetStudio");
    const combinedSequence = document.getElementById("combinedSequence");
    const clearSequenceBtn = document.getElementById("clearSequence");

    let combinedText = "";
    let previousOutputKind = null;
    let liveCandidateKey = null;
    let liveCandidateFrames = 0;
    let lastCommittedLiveKey = null;

    function clearCombinedSequence() {
        combinedText = "";
        previousOutputKind = null;
        liveCandidateKey = null;
        liveCandidateFrames = 0;
        lastCommittedLiveKey = null;
        if (combinedSequence) combinedSequence.value = "";
    }

    function addToCombinedSequence(data, live = false) {
        if (data?.status === "no_hand") {
            if (live) {
                liveCandidateKey = null;
                liveCandidateFrames = 0;
                lastCommittedLiveKey = null;
            }
            return;
        }
        if (data?.status !== "confident" || !data.label) {
            if (live) {
                liveCandidateKey = null;
                liveCandidateFrames = 0;
            }
            return;
        }

        const kind = data.detected_mode || "alphabet";
        const label = String(data.label);
        if (live) {
            const key = `${kind}:${label}`;
            if (key === lastCommittedLiveKey) return;
            if (key === liveCandidateKey) liveCandidateFrames += 1;
            else {
                liveCandidateKey = key;
                liveCandidateFrames = 1;
            }
            if (liveCandidateFrames < 2) return;
            lastCommittedLiveKey = key;
        }

        if (kind === "alphabet") {
            if (label === "nothing") return;
            if (label === "space") {
                if (combinedText && !combinedText.endsWith(" ")) combinedText += " ";
                previousOutputKind = "space";
            } else if (label === "del") {
                combinedText = combinedText.replace(/\s+$/, "").slice(0, -1);
                previousOutputKind = "alphabet";
            } else {
                if (combinedText && !combinedText.endsWith(" ") && previousOutputKind !== "alphabet") combinedText += " ";
                combinedText += label.toUpperCase();
                previousOutputKind = "alphabet";
            }
        } else {
            if (combinedText && !combinedText.endsWith(" ")) combinedText += " ";
            combinedText += label;
            previousOutputKind = kind;
        }
        if (combinedSequence) combinedSequence.value = combinedText;
    }

    clearSequenceBtn?.addEventListener("click", clearCombinedSequence);

    // ==========================================
    // CONFIGURATION
    // ==========================================

    const API_IMAGE = "/api/predict/image";
    const API_FRAME = "/api/predict/frame";

    const modeSelect = document.getElementById("studioMode");

    function currentUploadMode() {
        return "auto";
    }

    function currentLiveMode() {
        const mode = modeSelect?.value;
        return ["alphabet", "number", "phrase"].includes(mode) ? mode : "alphabet";
    }

    let cameraStream = null;
    let cameraTimer = null;
    let cameraBusy = false;
    let cameraRequestId = 0;
    let liveHandDetected = false;
    let liveHandVersion = 0;
    let handPredictionCanvas = null;
    let handPredictionReady = false;

    // MediaPipe variables
    let handsDetector = null;
    let handAnimationFrame = null;
    let handTrackingBusy = false;


    // ==========================================
    // MEDIAPIPE HAND CONNECTIONS
    // ==========================================

    const HAND_CONNECTIONS = [
        [0, 1], [1, 2], [2, 3], [3, 4],
        [0, 5], [5, 6], [6, 7], [7, 8],
        [5, 9], [9, 10], [10, 11], [11, 12],
        [9, 13], [13, 14], [14, 15], [15, 16],
        [13, 17], [0, 17], [17, 18], [18, 19],
        [19, 20]
    ];

    const THEME = {
        navy: "#0B1F3A",
        navyFill: "rgba(11, 31, 58, 0.14)",
        royal: "#4169E1",
        white: "#FFFFFF",
        line: "rgba(255, 255, 255, 0.92)"
    };


    function updateCameraToggle(active, busy = false) {
        if (!startCameraBtn) return;
        startCameraBtn.disabled = busy;
        startCameraBtn.textContent = active ? "⏹ Stop Camera" : "📷 Start Live Recognition";
        startCameraBtn.classList.toggle("is-active", active);
        startCameraBtn.setAttribute("aria-pressed", String(active));
    }

    // ==========================================
    // STUDIO SECTION TABS
    function setStudioMode(mode) {
        if (!studioContainer || !["upload", "live", "speech"].includes(mode)) return;
        if (mode !== "live" && (cameraStream || startCameraBtn?.disabled)) stopCamera();
        studioContainer.classList.remove("upload-mode", "live-mode", "speech-mode");
        studioContainer.classList.add(mode === "speech" ? "speech-mode" : `${mode}-mode`);
        studioModeTabs.forEach(tab => {
            const selected = tab.dataset.studioMode === mode;
            tab.setAttribute("aria-selected", String(selected));
            tab.tabIndex = selected ? 0 : -1;
        });
        speechPanel?.setAttribute("aria-hidden", String(mode !== "speech"));
        if (mode === "speech") speechText?.focus();
        else if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    }

    studioModeTabs.forEach(tab => {
        tab.addEventListener("click", () => setStudioMode(tab.dataset.studioMode));
    });

    // ==========================================
    // INITIAL STATE
    // ==========================================

    updateCameraToggle(false);

    if (recognizeBtn) {
        recognizeBtn.style.display = "none";
    }

    if (processingIndicator) {
        processingIndicator.style.display = "none";
    }

    if (imagePreview) {
        imagePreview.style.display = "none";
    }

    if (handOverlayCanvas) {
        handOverlayCanvas.style.display = "none";
    }


    // ==========================================
    // PROCESSING INDICATOR
    // ==========================================

    function showProcessing(message = "Processing Sign...") {

        if (processingIndicator) {

            processingIndicator.style.display = "block";

            const processingText =
                processingIndicator.querySelector("p");

            if (processingText) {
                processingText.textContent = message;
            }
        }
    }


    function hideProcessing() {

        if (processingIndicator) {
            processingIndicator.style.display = "none";
        }
    }


    // ==========================================
    // FEEDBACK
    // ==========================================

    function setFeedback(type, icon, message) {

        if (recognitionFeedback) {
            recognitionFeedback.className =
                "recognition-feedback " + type;
        }

        if (feedbackIcon) {
            feedbackIcon.textContent = icon;
        }

        if (feedbackText) {
            feedbackText.textContent = message;
        }
    }


    // ==========================================
    // CAMERA STATUS
    // ==========================================

    function setCameraStatus(message, background, color) {

        if (!cameraStatus) return;

        cameraStatus.textContent = message;
        cameraStatus.style.background = background;
        cameraStatus.style.color = color;
    }


    // ==========================================
    // RESET RECOGNITION
    // ==========================================

    function resetRecognition(
        message = "Upload an image and click Recognize Sign."
    ) {

        hideProcessing();

        if (prediction) {
            prediction.textContent = "--";
        }

        if (confidence) {
            confidence.textContent = "--";
        }

        if (resultMessage) {
            resultMessage.textContent = message;
        }

        if (confidenceBar) {
            confidenceBar.style.width = "0%";
        }

        setFeedback(
            "ready",
            "✨",
            "Ready for recognition"
        );
    }


    // ==========================================
    // DISPLAY PREDICTION
    // ==========================================

    function displayPrediction(data) {

        const bestGuess = Array.isArray(data.top3) && data.top3.length
            ? data.top3[0].label
            : null;
        const label = data.label || (data.status === "no_hand"
            ? "No hand detected"
            : bestGuess || "Not recognized");

        let score = Number(data.confidence || 0);

        if (score <= 1) {
            score = score * 100;
        }

        score = Math.max(0, Math.min(100, score));

        if (prediction) prediction.textContent = label;
        if (confidence) confidence.textContent = score.toFixed(2) + "%";
        if (confidenceBar) confidenceBar.style.width = score + "%";

        if (data.status === "confident") {
            setFeedback("success", "✅", "Sign recognized successfully!");
            if (resultMessage) {
                resultMessage.textContent = data.message || "Recognition completed successfully.";
            }
        } else if (data.status === "no_hand") {
            setFeedback("ready", "🖐️", "No hand sign detected");
            if (resultMessage) {
                resultMessage.textContent = data.message ||
                    "Show one clear hand sign in the image and try again.";
            }
        } else {
            setFeedback(
                "ready",
                "⚠️",
                bestGuess ? "Possible match — low confidence" : "Low confidence prediction"
            );
            if (resultMessage) {
                resultMessage.textContent = bestGuess
                    ? `Closest match: ${bestGuess}. The model is not confident yet; try a clearer image with your hand centered and well lit.`
                    : (data.message || "The sign was not recognized confidently. Try a clearer, well-lit image.");
            }
        }

        if (resultMessage && Array.isArray(data.capture_feedback?.tips)) {
            resultMessage.textContent += " " + data.capture_feedback.tips.join(" ");
        }
    }


    // ==========================================
    // API ERROR HANDLING
    // ==========================================

    async function readApiResponse(response) {

        let payload;

        try {
            payload = await response.json();
        } catch (error) {
            throw new Error("Server returned an invalid response.");
        }

        if (!response.ok || payload?.success === false) {
            const apiError = payload?.error;
            let message = payload?.message ||
                (typeof apiError === "string" ? apiError : apiError?.message) ||
                "Prediction request failed.";

            if (response.status === 401) {
                message = "Please login again to use sign recognition.";
            }

            if (response.status === 503) {
                message = "AI model is currently unavailable. Check whether the model is loaded.";
            }

            throw new Error(message);
        }

        // Flask success responses use { success: true, data: { ...prediction } }.
        // Unwrap that envelope before the UI reads label, confidence, status, and top3.
        return payload?.data ?? payload;
    }


    // ==========================================
    // IMAGE RECOGNITION
    // ==========================================

    async function recognizeUploadedImage() {

        const file = imageInput?.files?.[0];

        if (!file) {
            alert("Please upload an image first.");
            return;
        }

        if (recognizeBtn) {
            recognizeBtn.disabled = true;
        }

        showProcessing("AI is recognizing your sign...");

        setFeedback(
            "ready",
            "🤖",
            "AI is analyzing your image..."
        );

        if (resultMessage) {
            resultMessage.textContent =
                "Please wait while AI processes your image.";
        }

        try {

            const formData = new FormData();

            formData.append("file", file);
            formData.append("mode", currentUploadMode());

            const response = await fetch(API_IMAGE, {
                method: "POST",
                body: formData
            });

            const data = await readApiResponse(response);

            displayPrediction(data);
            addToCombinedSequence(data);

        } catch (error) {

            console.error("Image recognition error:", error);

            setFeedback(
                "ready",
                "❌",
                "Recognition failed"
            );

            if (resultMessage) {
                resultMessage.textContent = error.message;
            }

        } finally {

            hideProcessing();

            if (recognizeBtn) {
                recognizeBtn.disabled = false;
            }
        }
    }


    // ==========================================
    // RECOGNIZE BUTTON
    // ==========================================

    if (recognizeBtn) {

        recognizeBtn.addEventListener(
            "click",
            recognizeUploadedImage
        );
    }


    // ==========================================
    // MEDIAPIPE: CANVAS SIZE
    // ==========================================

    function syncHandCanvasSize() {

        if (!handOverlayCanvas || !cameraPreview) {
            return;
        }

        const width = cameraPreview.videoWidth || 640;
        const height = cameraPreview.videoHeight || 480;

        if (
            handOverlayCanvas.width !== width ||
            handOverlayCanvas.height !== height
        ) {

            handOverlayCanvas.width = width;
            handOverlayCanvas.height = height;
        }
    }


    // ==========================================
    // MEDIAPIPE: CLEAR OVERLAY
    // ==========================================

    function clearHandOverlay() {

        if (!handCtx || !handOverlayCanvas) {
            return;
        }

        handCtx.clearRect(0, 0, handOverlayCanvas.width, handOverlayCanvas.height);
    }


    function updateHandPredictionCrop(detectedHands) {
        if (!cameraPreview || !cameraPreview.videoWidth || !cameraPreview.videoHeight) {
            handPredictionReady = false;
            return false;
        }

        const sourceWidth = cameraPreview.videoWidth;
        const sourceHeight = cameraPreview.videoHeight;
        const points = detectedHands.flat();
        if (!points.length) {
            handPredictionReady = false;
            return false;
        }

        const xs = points.map(point => point.x * sourceWidth);
        const ys = points.map(point => point.y * sourceHeight);
        const minX = Math.min(...xs), maxX = Math.max(...xs);
        const minY = Math.min(...ys), maxY = Math.max(...ys);
        const handSpan = Math.max(maxX - minX, maxY - minY);
        const size = Math.min(sourceWidth, sourceHeight, Math.max(32, Math.ceil(handSpan * 1.7)));
        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;
        const left = Math.max(0, Math.min(sourceWidth - size, Math.round(centerX - size / 2)));
        const top = Math.max(0, Math.min(sourceHeight - size, Math.round(centerY - size / 2)));

        if (!handPredictionCanvas) handPredictionCanvas = document.createElement("canvas");
        handPredictionCanvas.width = size;
        handPredictionCanvas.height = size;
        const ctx = handPredictionCanvas.getContext("2d");
        if (!ctx) {
            handPredictionReady = false;
            return false;
        }
        ctx.drawImage(cameraPreview, left, top, size, size, 0, 0, size, size);
        handPredictionReady = true;
        return true;
    }


    // ==========================================
    // MEDIAPIPE: DRAW HAND
    // ==========================================

    function drawHandTracking(landmarks, handNumber) {

        if (!handCtx || !handOverlayCanvas || !landmarks) {
            return;
        }

        const ctx = handCtx;

        const width = handOverlayCanvas.width;
        const height = handOverlayCanvas.height;

        const points = landmarks.map(function (point) {
            return { x: point.x * width, y: point.y * height };
        });


        // Bounding box

        const xs = points.map(point => point.x);
        const ys = points.map(point => point.y);

        const minX = Math.max(0, Math.min(...xs));
        const maxX = Math.min(width, Math.max(...xs));

        const minY = Math.max(0, Math.min(...ys));
        const maxY = Math.min(height, Math.max(...ys));

        const padding = 16;

        const boxX = Math.max(0, minX - padding);
        const boxY = Math.max(0, minY - padding);

        const boxWidth = Math.min(
            width - boxX,
            maxX - minX + padding * 2
        );

        const boxHeight = Math.min(
            height - boxY,
            maxY - minY + padding * 2
        );


        // Bounding box fill

        ctx.fillStyle = THEME.navyFill;

        ctx.fillRect(
            boxX,
            boxY,
            boxWidth,
            boxHeight
        );


        // Bounding box border

        ctx.strokeStyle = THEME.navy;
        ctx.lineWidth = 2.5;

        ctx.strokeRect(
            boxX,
            boxY,
            boxWidth,
            boxHeight
        );


        // Corner brackets

        const cornerLength = 18;

        ctx.strokeStyle = THEME.white;
        ctx.lineWidth = 4;
        ctx.lineCap = "round";

        // Top left

        ctx.beginPath();
        ctx.moveTo(boxX, boxY + cornerLength);
        ctx.lineTo(boxX, boxY);
        ctx.lineTo(boxX + cornerLength, boxY);
        ctx.stroke();

        // Top right

        ctx.beginPath();
        ctx.moveTo(boxX + boxWidth - cornerLength, boxY);
        ctx.lineTo(boxX + boxWidth, boxY);
        ctx.lineTo(boxX + boxWidth, boxY + cornerLength);
        ctx.stroke();

        // Bottom left

        ctx.beginPath();
        ctx.moveTo(boxX, boxY + boxHeight - cornerLength);
        ctx.lineTo(boxX, boxY + boxHeight);
        ctx.lineTo(boxX + cornerLength, boxY + boxHeight);
        ctx.stroke();

        // Bottom right

        ctx.beginPath();
        ctx.moveTo(boxX + boxWidth - cornerLength, boxY + boxHeight);
        ctx.lineTo(boxX + boxWidth, boxY + boxHeight);
        ctx.lineTo(boxX + boxWidth, boxY + boxHeight - cornerLength);
        ctx.stroke();


        // Hand skeleton connections

        ctx.strokeStyle = THEME.line;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        HAND_CONNECTIONS.forEach(function (connection) {

            const start = points[connection[0]];
            const end = points[connection[1]];

            ctx.beginPath();

            ctx.moveTo(start.x, start.y);
            ctx.lineTo(end.x, end.y);

            ctx.stroke();
        });


        // Landmark dots

        points.forEach(function (point, index) {

            const isFingertip = [
                4, 8, 12, 16, 20
            ].includes(index);

            ctx.beginPath();

            ctx.arc(
                point.x,
                point.y,
                isFingertip ? 6 : 4,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = THEME.royal;
            ctx.fill();

            ctx.strokeStyle = THEME.white;
            ctx.lineWidth = 2;

            ctx.stroke();
        });


        // Hand label

        const label = "HAND " + handNumber;

        ctx.font = "bold 13px Arial";

        const labelWidth = ctx.measureText(label).width + 22;
        const labelHeight = 30;

        const labelX = Math.min(
            Math.max(4, boxX),
            width - labelWidth - 4
        );

        const labelY = Math.max(
            4,
            boxY - labelHeight - 8
        );

        // Draw label background

        ctx.fillStyle = THEME.navy;

        ctx.beginPath();

        if (typeof ctx.roundRect === "function") {

            ctx.roundRect(
                labelX,
                labelY,
                labelWidth,
                labelHeight,
                7
            );

        } else {

            ctx.rect(
                labelX,
                labelY,
                labelWidth,
                labelHeight
            );
        }

        ctx.fill();

        // Keep label text readable when canvas is mirrored

        ctx.save();

        ctx.translate(
            labelX + labelWidth / 2,
            labelY + labelHeight / 2
        );

        ctx.scale(-1, 1);

        ctx.fillStyle = THEME.white;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(label, 0, 0);

        ctx.restore();
    }


    // ==========================================
    // MEDIAPIPE: RESULTS
    // ==========================================

    function handleHandResults(results) {

        if (!handOverlayCanvas || !handCtx || !cameraPreview) return;

        syncHandCanvasSize();
        clearHandOverlay();
        const detectedHands = results.multiHandLandmarks || [];

        if (detectedHands.length === 0) {
            handPredictionReady = false;
            if (liveHandDetected) {
                liveHandDetected = false;
                liveHandVersion += 1;
                addToCombinedSequence({ status: "no_hand" }, true);
                resetRecognition("No hand detected. Show your hand clearly in the camera frame.");
            }
            if (cameraStream) {
                setCameraStatus("🟡 Camera active — show your hand in frame", "#fff5df", "#9a6700");
            }
            return;
        }

        if (!liveHandDetected) liveHandVersion += 1;
        liveHandDetected = true;
        updateHandPredictionCrop(detectedHands);

        detectedHands.forEach(function (landmarks, index) {
            drawHandTracking(landmarks, index + 1);
        });

        if (cameraStream) {
            setCameraStatus("🟢 Hand detected (" + detectedHands.length + ")", "#e8f8ee", "#218838");
        }
    }


    // ==========================================
    // MEDIAPIPE: INITIALIZE
    // ==========================================

    function initializeMediaPipe() {

        if (handsDetector) {
            return true;
        }

        if (typeof window.Hands === "undefined") {

            console.warn(
                "MediaPipe Hands is not loaded. Check the CDN script in studio.html."
            );

            return false;
        }

        try {

            handsDetector = new window.Hands({
                locateFile: function (file) {

                    return (
                        "https://cdn.jsdelivr.net/npm/@mediapipe/hands/" +
                        file
                    );
                }
            });


            handsDetector.setOptions({

                maxNumHands: 2,

                modelComplexity: 1,

                minDetectionConfidence: 0.65,

                minTrackingConfidence: 0.6

            });


            handsDetector.onResults(handleHandResults);

            console.log("MediaPipe Hands initialized successfully.");

            return true;

        } catch (error) {

            console.error(
                "MediaPipe initialization error:",
                error
            );

            handsDetector = null;

            return false;
        }
    }


    // ==========================================
    // MEDIAPIPE: PROCESS CAMERA FRAMES
    // ==========================================

    async function processHandTrackingFrame() {

        if (!cameraStream || !handsDetector) {
            return;
        }

        if (
            !cameraPreview ||
            cameraPreview.readyState < 2 ||
            handTrackingBusy
        ) {

            handAnimationFrame =
                requestAnimationFrame(processHandTrackingFrame);

            return;
        }

        handTrackingBusy = true;

        try {

            await handsDetector.send({
                image: cameraPreview
            });

        } catch (error) {

            console.warn(
                "MediaPipe tracking error:",
                error
            );

        } finally {

            handTrackingBusy = false;
        }

        if (cameraStream) {

            handAnimationFrame =
                requestAnimationFrame(processHandTrackingFrame);
        }
    }


    // ==========================================
    // MEDIAPIPE: START TRACKING
    // ==========================================

    function startHandTracking() {

        if (!initializeMediaPipe()) {
            return;
        }

        if (!handOverlayCanvas) {

            console.warn(
                "handOverlayCanvas was not found in studio.html."
            );

            return;
        }

        syncHandCanvasSize();

        handOverlayCanvas.style.display = "block";

        if (handAnimationFrame) {
            cancelAnimationFrame(handAnimationFrame);
            handAnimationFrame = null;
        }

        handTrackingBusy = false;

        handAnimationFrame =
            requestAnimationFrame(processHandTrackingFrame);
    }


    // ==========================================
    // MEDIAPIPE: STOP TRACKING
    // ==========================================

    function stopHandTracking() {

        if (handAnimationFrame) {

            cancelAnimationFrame(handAnimationFrame);

            handAnimationFrame = null;
        }

        handTrackingBusy = false;

        clearHandOverlay();

        if (handOverlayCanvas) {
            handOverlayCanvas.style.display = "none";
        }
    }


    // ==========================================
    // STOP CAMERA
    // ==========================================

    function stopCamera() {
        cameraRequestId += 1;

        // Stop MediaPipe tracking first

        stopHandTracking();
        liveHandDetected = false;
        handPredictionReady = false;
        liveHandVersion += 1;


        if (cameraTimer) {

            clearInterval(cameraTimer);

            cameraTimer = null;
        }

        cameraBusy = false;


        if (cameraStream) {

            cameraStream.getTracks().forEach(function (track) {
                track.stop();
            });

            cameraStream = null;
        }



        if (cameraPreview) {
            cameraPreview.srcObject = null;
            cameraPreview.style.display = "none";
        }


        setCameraStatus(
            "⚪ Camera is inactive",
            "#f4f0ff",
            "#6c4ab6"
        );


        updateCameraToggle(false);
    }


    // ==========================================
    // CAMERA FRAME CAPTURE
    // ==========================================

    async function sendCameraFrame() {
        if (!cameraPreview || !cameraPreview.videoWidth || !cameraPreview.videoHeight ||
            !liveHandDetected || !handPredictionReady || !handPredictionCanvas || cameraBusy) return;

        const handVersion = liveHandVersion;
        cameraBusy = true;
        try {
            const imageData = handPredictionCanvas.toDataURL("image/jpeg", 0.85);
            const response = await fetch(API_FRAME, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    mode: currentLiveMode(),
                    hand_crop: true,
                    image: imageData
                })
            });
            const data = await readApiResponse(response);
            if (!liveHandDetected || handVersion !== liveHandVersion) return;
            displayPrediction(data);
            addToCombinedSequence(data, true);
        } catch (error) {
            if (liveHandDetected && handVersion === liveHandVersion && resultMessage) {
                console.error("Camera recognition error:", error);
                resultMessage.textContent = "Camera recognition error: " + error.message;
            }
        } finally {
            cameraBusy = false;
        }
    }


    // ==========================================
    // LIVE RECOGNITION TOGGLE
    // ==========================================

    if (startCameraBtn) {
        startCameraBtn.addEventListener("click", async function () {
            if (cameraStream) {
                stopCamera();
                resetRecognition("Camera stopped. Choose an image or start the camera again.");
                return;
            }

            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                const message = "This browser cannot access a camera. Try a current browser on localhost or HTTPS.";
                setCameraStatus("🔴 Camera unavailable", "#fdeaea", "#dc3545");
                if (resultMessage) resultMessage.textContent = message;
                return;
            }

            const requestId = ++cameraRequestId;
            liveHandDetected = false;
            handPredictionReady = false;
            liveHandVersion += 1;
            clearUploadedImage();
            resetRecognition("Starting camera...");
            showProcessing("Starting camera...");
            updateCameraToggle(false, true);
            startCameraBtn.textContent = "Starting camera…";

            try {
                const newStream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: "user" },
                    audio: false
                });
                if (requestId !== cameraRequestId || studioContainer?.classList.contains("speech-mode")) {
                    newStream.getTracks().forEach(track => track.stop());
                    if (requestId === cameraRequestId) stopCamera();
                    return;
                }
                cameraStream = newStream;

                if (cameraPreview) {
                    cameraPreview.srcObject = cameraStream;
                    cameraPreview.style.display = "block";
                    await cameraPreview.play();
                }

                updateCameraToggle(true);
                startHandTracking();
                setCameraStatus("🟢 Camera is active — AI recognition running", "#e8f8ee", "#218838");
                hideProcessing();
                if (resultMessage) resultMessage.textContent = "Camera active. Show your hand clearly in frame for recognition.";
                setFeedback("ready", "🤖", "Waiting for hand sign...");
                cameraTimer = setInterval(sendCameraFrame, 1500);
            } catch (error) {
                console.error("Camera start error:", error);
                stopCamera();
                hideProcessing();

                if (error.name === "NotAllowedError" || error.name === "SecurityError") {
                    setCameraStatus("🔴 Camera permission denied", "#fdeaea", "#dc3545");
                    if (resultMessage) resultMessage.textContent = "Allow camera access for this page, then try again.";
                } else if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
                    setCameraStatus("🔴 No camera found", "#fdeaea", "#dc3545");
                    if (resultMessage) resultMessage.textContent = "No camera was found on this device.";
                } else {
                    setCameraStatus("🔴 Unable to start camera", "#fdeaea", "#dc3545");
                    if (resultMessage) resultMessage.textContent = "Camera could not start. Close other apps using it and try again.";
                }
            }
        });
    }

    // ==========================================
    // CLEAR IMAGE
    // ==========================================

    function clearUploadedImage() {

        if (imageInput) {
            imageInput.value = "";
        }

        if (imagePreview) {

            imagePreview.src = "";

            imagePreview.style.display = "none";
        }

        if (recognizeBtn) {

            recognizeBtn.style.display = "none";

            recognizeBtn.disabled = false;
        }
    }


    // ==========================================
    // IMAGE UPLOAD
    // ==========================================

    if (chooseImageBtn && imageInput) {
        chooseImageBtn.addEventListener("click", () => imageInput.click());
    }

    if (uploadArea && imageInput) {
        ["dragenter", "dragover"].forEach(type => {
            uploadArea.addEventListener(type, event => {
                event.preventDefault();
                uploadArea.classList.add("drag-over");
            });
        });
        ["dragleave", "drop"].forEach(type => {
            uploadArea.addEventListener(type, event => {
                event.preventDefault();
                uploadArea.classList.remove("drag-over");
            });
        });
        uploadArea.addEventListener("drop", event => {
            const file = event.dataTransfer?.files?.[0];
            if (!file) return;
            const transfer = new DataTransfer();
            transfer.items.add(file);
            imageInput.files = transfer.files;
            imageInput.dispatchEvent(new Event("change", { bubbles: true }));
        });
    }

    if (imageInput) {

        imageInput.addEventListener(
            "change",
            function () {

                const file = this.files[0];

                if (!file) return;


                // Validate file type

                if (
                    file.type !== "image/jpeg" &&
                    file.type !== "image/png"
                ) {

                    alert("Please upload a JPG or PNG image.");

                    clearUploadedImage();

                    resetRecognition(
                        "Please choose a JPG or PNG image."
                    );

                    return;
                }


                // Validate file size

                if (file.size > 5 * 1024 * 1024) {

                    alert("Image must be smaller than 5 MB.");

                    clearUploadedImage();

                    resetRecognition(
                        "Image is too large. Maximum size is 5 MB."
                    );

                    return;
                }


                // Stop camera if active

                stopCamera();

                resetRecognition(
                    "Image uploaded. Click Recognize Sign."
                );

                showProcessing("Loading image preview...");


                const reader = new FileReader();


                reader.onload = function (event) {

                    if (imagePreview) {

                        imagePreview.src = event.target.result;

                        imagePreview.style.display = "block";
                    }

                    if (recognizeBtn) {

                        recognizeBtn.style.display = "inline-block";

                        recognizeBtn.disabled = false;
                    }

                    hideProcessing();

                    if (resultMessage) {

                        resultMessage.textContent =
                            "Image ready. Click Recognize Sign to start AI.";
                    }
                };


                reader.onerror = function () {

                    hideProcessing();

                    clearUploadedImage();

                    resetRecognition(
                        "Unable to read image. Try another image."
                    );
                };


                reader.readAsDataURL(file);
            }
        );
    }


    // ==========================================
    // REMOVE IMAGE BUTTON
    function loadSpeechVoices() {
        if (!speechVoice || !("speechSynthesis" in window)) return;
        const previous = speechVoice.value;
        const voices = window.speechSynthesis.getVoices();
        speechVoice.innerHTML = "";
        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "Default voice";
        speechVoice.appendChild(defaultOption);
        voices.forEach((voice, index) => {
            const option = document.createElement("option");
            option.value = String(index);
            option.textContent = `${voice.name} (${voice.lang})`;
            speechVoice.appendChild(option);
        });
        if (previous && Array.from(speechVoice.options).some(option => option.value === previous)) {
            speechVoice.value = previous;
        }
    }

    if ("speechSynthesis" in window) {
        loadSpeechVoices();
        window.speechSynthesis.onvoiceschanged = loadSpeechVoices;
    }

    function applySelectedSpeechVoice(utterance) {
        const voices = window.speechSynthesis.getVoices();
        const selectedVoice = speechVoice?.value ? voices[Number(speechVoice.value)] : null;
        if (selectedVoice) {
            utterance.voice = selectedVoice;
            utterance.lang = selectedVoice.lang;
        }
    }

    if (speechBackBtn) speechBackBtn.addEventListener("click", () => setStudioMode("upload"));

    if (speechPreviewBtn) {
        speechPreviewBtn.addEventListener("click", () => {
            if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
                if (speechStatus) speechStatus.textContent = "Text to speech is not supported by this browser.";
                return;
            }
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance("Hello! This is a preview of the selected voice.");
            applySelectedSpeechVoice(utterance);
            utterance.onstart = () => { if (speechStatus) speechStatus.textContent = "Previewing selected voice…"; };
            utterance.onend = () => { if (speechStatus) speechStatus.textContent = "Voice preview finished."; };
            utterance.onerror = () => { if (speechStatus) speechStatus.textContent = "The browser could not play this voice preview."; };
            window.speechSynthesis.speak(utterance);
        });
    }

    if (speakTextBtn) {
        speakTextBtn.addEventListener("click", () => {
            const text = speechText?.value.trim();
            if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
                if (speechStatus) speechStatus.textContent = "Text to speech is not supported by this browser.";
                return;
            }
            if (!text) {
                if (speechStatus) speechStatus.textContent = "Type something first.";
                speechText?.focus();
                return;
            }
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            applySelectedSpeechVoice(utterance);
            utterance.onstart = () => { if (speechStatus) speechStatus.textContent = "Speaking…"; };
            utterance.onend = () => { if (speechStatus) speechStatus.textContent = "Finished."; };
            utterance.onerror = () => { if (speechStatus) speechStatus.textContent = "The browser could not read the text aloud."; };
            if (speechStatus) speechStatus.textContent = "Speaking…";
            window.speechSynthesis.speak(utterance);
        });
    }

    if (clearSpeechBtn) {
        clearSpeechBtn.addEventListener("click", () => {
            if ("speechSynthesis" in window) window.speechSynthesis.cancel();
            if (speechText) speechText.value = "";
            if (speechStatus) speechStatus.textContent = "Press Speak to listen.";
            speechText?.focus();
        });
    }

    // ==========================================
    // REMOVE IMAGE BUTTON
    // ==========================================

    if (removeImageBtn) {

        removeImageBtn.addEventListener(
            "click",
            function () {

                clearUploadedImage();

                resetRecognition(
                    "Image removed. Upload another image to continue."
                );
            }
        );
    }


    // ==========================================
    // RESET STUDIO BUTTON
    // ==========================================

    function resetStudio() {
        setStudioMode("upload");
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
        clearCombinedSequence();
        clearUploadedImage();
        stopCamera();
        resetRecognition("Studio reset. Upload an image or start the camera.");
    }
    [resetStudioBtn, speechResetBtn].filter(Boolean).forEach(button => {
        button.addEventListener("click", resetStudio);
    });

});


window.addEventListener("beforeunload", () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
});

// ==========================================
// CONFIDENCE METER
// ==========================================

function updateConfidenceMeter(value) {

    const confidenceBar =
        document.getElementById("confidenceBar");

    const confidenceText =
        document.getElementById("confidence");

    if (!confidenceBar) return;

    let percentage = parseFloat(value);

    if (isNaN(percentage)) {
        percentage = 0;
    }

    percentage = Math.max(
        0,
        Math.min(100, percentage)
    );

    confidenceBar.style.width = percentage + "%";

    if (confidenceText) {

        confidenceText.textContent =
            percentage.toFixed(2) + "%";
    }
}

