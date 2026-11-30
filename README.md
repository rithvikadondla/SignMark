# SignMark

SignMark is a Flask web app for practising and exploring supported American Sign Language (ASL) signs. It includes sign recognition, a visual dictionary, a six-mode quiz with saved progress, account pages, and model insights.

## Features

- **Sign Studio:** Upload a sign image for mixed-category recognition, or use the camera and choose Alphabet, Numbers, or Phrases.
- **Dictionary:** Browse supported signs and their image or video references from `static/signs/`.
- **Quiz:** Practise with six quiz modes and view progress saved for the signed-in user.
- **Accounts:** Register and sign in. User accounts and quiz progress are stored in a local SQLite database.
- **Insights:** View available model evaluation information and generated report charts.
- **Text to speech:** Uses the browser's speech synthesis feature.

## Recognition scope and limitations

The app has separate image models for alphabet signs, numbers, and phrases. The alphabet model includes the letters A-Z and the dataset control classes `del`, `nothing`, and `space`; the number model covers 0-9; and the phrase model has 44 labels.

Live Studio uses MediaPipe in the browser to locate the hand, draw landmarks, and crop the camera image. The cropped image is sent to Flask, where the selected image-classification model predicts the label. MediaPipe does not generate the sign label. Live recognition needs camera permission and access to the MediaPipe files served by jsDelivr. Upload recognition does not use the camera.

These models classify still images. They do not interpret ASL grammar or reliably understand continuous signing and movement. A model's held-out image score is not a guarantee of the same accuracy with a live camera, different signer, background, lighting, or hand position.

The saved test reports record the following image-set results:

| Model task | Held-out images | Accuracy |
| --- | ---: | ---: |
| Alphabet CNN | 14,497 | 98.81% |
| Numbers CNN | 2,000 | 100.00% |
| Phrases MobileNetV2 | 352 | 96.02% |

The phrase test set has only eight images per label, so per-phrase results can vary. These figures come from the project's saved evaluation reports and should be presented as test-set results, not live-camera guarantees.

## Technology

- Python 3.11 and Flask
- SQLite for accounts and quiz progress
- TensorFlow/Keras for image classification
- OpenCV, NumPy, and Pillow for image decoding and preparation
- MediaPipe Hands in the browser for live hand tracking and cropping; MediaPipe Tasks is also used by the landmark preparation tools
- scikit-learn and Matplotlib for model experiments and evaluation
- HTML, CSS, JavaScript, and Jinja templates

## Project structure

```text
SignMark/
├── app.py
├── requirements.txt
├── src/
│   ├── api/                 # Flask page, account, prediction, content, and progress routes
│   ├── app_factory.py       # Application configuration and route registration
│   ├── auth_db.py           # SQLite account and saved-sign/progress storage
│   ├── model_service.py     # Loads image models and predicts labels
│   ├── hand_detection.py    # MediaPipe landmark extraction tools
│   └── ...                  # Dataset, preprocessing, training, and evaluation tools
├── templates/               # HTML/Jinja pages
├── static/                  # CSS, JavaScript, logos, and browser assets
│   └── signs/               # Dictionary images and videos
├── models/                  # Model weights and matching metadata
├── data/                    # Runtime database and optional local datasets
├── reports/                 # Evaluation results and charts
└── tests/                   # API, feature, and real-model checks
```

## Set up and run on Windows

Use Python 3.11. From the project root in PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python app.py
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000), then register or sign in at `/auth`. The server starts with login required. The app initializes `data/signmark.db` automatically.

### Required model files

For prediction, keep each model file and its metadata together in `models/`:

```text
models/
├── alphabet_model.keras
├── alphabet_meta.json
├── numbers_model.keras
├── numbers_meta.json
├── phrases_model.keras
└── phrases_meta.json
```

The app expects the metadata beside the corresponding model. If setting up a fresh clone, make sure all six files are present. `models/hand_landmarker.task` is used by the offline Python landmark tools; browser live tracking loads its MediaPipe assets from jsDelivr.

### Data and GitHub

The web app can run with the trained models, templates, static assets, and metadata above; it does not need the original training dataset. The `data/` folder is created locally for the SQLite database. Do not commit the database, session secret, virtual environment, or large raw/processed training arrays. Keep the small processed JSON metadata files if they are useful for documenting the dataset preparation. Include the dictionary assets that the site uses, after checking their redistribution terms.

Dataset sources used by the project:

- [ASL Alphabet dataset](https://www.kaggle.com/datasets/grassknoted/asl-alphabet/data)
- [Sign Language Digits dataset](https://www.kaggle.com/datasets/ardamavi/sign-language-digits-dataset)
- [Phrase dataset](https://data.mendeley.com/datasets/w7fgy7jvs8/3)

Check each source's current license and terms before redistributing dataset images. The links are provided for attribution and setup; the datasets themselves are not included here.

## Main pages

- `/` — landing page
- `/auth` — sign in and account creation
- `/home` — dashboard
- `/studio` — sign recognition
- `/dictionary` — sign dictionary
- `/quiz` — quiz and saved progress
- `/insights` — model insights
- `/about` — project information

## Request flow

1. The browser sends an uploaded image or camera frame to a Flask API endpoint.
2. For live camera use, browser MediaPipe detects the hand and creates a hand-centered crop.
3. Flask validates and decodes the image. `src/model_service.py` resizes it using the task's training-time method and runs the matching Keras model.
4. Flask returns the label, confidence, status, and alternatives as JSON; Studio displays the response.

Uploads use automatic selection across the three models. Live recognition uses the category selected in Studio. Because the category models are separate, upload-mode mixed recognition may be less certain than a category-specific prediction.

## Run checks

Run the automated tests from the project root:

```powershell
python -m unittest discover -s tests -v
```

A small real-model integration check is also available:

```powershell
python tests/smoke_real_models.py
```

The real-model check uses a handful of sample images to verify wiring. It is not a complete accuracy evaluation. The detailed saved evaluations are in `reports/`.
