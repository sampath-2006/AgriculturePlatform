from flask import Blueprint, request, jsonify
import joblib
import numpy as np
import os
import uuid
from werkzeug.utils import secure_filename
from services.soil_card_extraction_service import extract_numeric_value, extract_text_from_file

crop_bp = Blueprint("crop", __name__)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads", "soil_cards")
ALLOWED_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg"}

model = joblib.load(os.path.join(BASE_DIR, "models", "model.pkl"))
scaler = joblib.load(os.path.join(BASE_DIR, "models", "standard_scaler.pkl"))
label_encoder = joblib.load(os.path.join(BASE_DIR, "models", "label_encodel.pkl"))

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

DEFAULT_CLIMATE_VALUES = {
    "temperature": 28.0,
    "humidity": 70.0,
    "rainfall": 120.0,
}


def safe_divide(numerator, denominator):
    if denominator == 0:
        return 0.0
    return numerator / denominator


def build_feature_array(values):
    n_value = float(values["N"])
    p_value = float(values["P"])
    k_value = float(values["K"])
    temperature = float(values["temperature"])
    humidity = float(values["humidity"])
    ph = float(values["ph"])
    rainfall = float(values["rainfall"])

    if ph < 1 or ph > 14:
        raise ValueError("pH must be between 1 and 14.")

    return np.array([[
        n_value,
        p_value,
        k_value,
        temperature,
        humidity,
        ph,
        rainfall,
        safe_divide(n_value, p_value),
        safe_divide(n_value, k_value),
        safe_divide(p_value, k_value),
        n_value + p_value + k_value,
        temperature * humidity,
        temperature * rainfall,
        humidity * rainfall,
    ]])


def predict_recommended_crop(values):
    features = build_feature_array(values)
    scaled_features = scaler.transform(features)
    prediction = model.predict(scaled_features)
    return label_encoder.inverse_transform(prediction)[0]


def extract_soil_card_values(source_text, form_values):
    extracted_values = {}
    missing_fields = []

    for field_name in ["N", "P", "K", "ph", "temperature", "humidity", "rainfall"]:
        value = extract_numeric_value(source_text, field_name)

        if value is None:
            form_value = form_values.get(field_name)
            if form_value not in (None, ""):
                value = float(form_value)

        if value is None and field_name in DEFAULT_CLIMATE_VALUES:
            value = DEFAULT_CLIMATE_VALUES[field_name]

        if value is None:
            missing_fields.append(field_name)
            continue

        extracted_values[field_name] = round(float(value), 2)

    return extracted_values, missing_fields


def build_quality_label(source_text, extracted_values):
    detected_from_document = sum(
        1
        for field_name in extracted_values
        if extract_numeric_value(source_text, field_name) is not None
    )

    if detected_from_document >= 6:
        return "High document match", "0.90"
    if detected_from_document >= 4:
        return "Partial document match", "0.74"
    if detected_from_document >= 1:
        return "Low document match", "0.58"
    return "Fallback values applied", "0.42"


def allowed_file(filename):
    return os.path.splitext(filename.lower())[1] in ALLOWED_EXTENSIONS


def build_upload_path(filename):
    sanitized_name = secure_filename(filename or "")
    if not sanitized_name:
        raise ValueError("Invalid file name. Please upload a valid PDF, JPG, or PNG file.")

    extension = os.path.splitext(sanitized_name.lower())[1]
    if extension not in ALLOWED_EXTENSIONS:
        raise ValueError("Unsupported file type. Please upload a PDF, JPG, or PNG file.")

    unique_name = f"{uuid.uuid4().hex}{extension}"
    return os.path.join(UPLOAD_FOLDER, unique_name), extension

@crop_bp.route("/predict", methods=["POST"])
def predict_crop():
    try:
        data = request.get_json() or {}
        required_fields = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]
        missing_fields = [field for field in required_fields if field not in data]

        if missing_fields:
            return jsonify({
                "error": f"Missing required fields: {', '.join(missing_fields)}"
            }), 400

        crop_name = predict_recommended_crop(data)

        return jsonify({"recommended_crop": crop_name})

    except Exception as e:
        return jsonify({"error": str(e)}), 400


@crop_bp.route("/predict-soil-card", methods=["POST"])
def predict_crop_from_soil_card():
    file_path = ""
    try:
        if "soil_health_card" not in request.files:
            return jsonify({"error": "No Soil Health Card file uploaded."}), 400

        file = request.files["soil_health_card"]
        if file.filename == "":
            return jsonify({"error": "No Soil Health Card file selected."}), 400

        if not allowed_file(file.filename):
            return jsonify({"error": "Unsupported file type. Please upload a PDF, JPG, or PNG file."}), 400

        file_path, extension = build_upload_path(file.filename)
        file.save(file_path)

        extraction_result = extract_text_from_file(file_path, extension)
        source_text = extraction_result.get("text", "")
        extracted_values, missing_fields = extract_soil_card_values(source_text, request.form)

        required_prediction_fields = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]
        unresolved_fields = [
            field_name for field_name in required_prediction_fields
            if field_name not in extracted_values
        ]

        if unresolved_fields:
            return jsonify({
                "error": (
                    "Could not extract all required Soil Health Card values. "
                    "Add the missing values manually or upload a clearer card image or PDF."
                ),
                "missing_fields": unresolved_fields,
                "provider": extraction_result.get("provider"),
            }), 400

        recommended_crop = predict_recommended_crop(extracted_values)
        recommendation_quality, confidence = build_quality_label(source_text, extracted_values)

        return jsonify({
            "recommended_crop": recommended_crop,
            "extracted_values": extracted_values,
            "recommendation_quality": recommendation_quality,
            "confidence": confidence,
            "provider": extraction_result.get("provider"),
            "notes": {
                "missing_fields_filled_from_defaults": [
                    field_name
                    for field_name in DEFAULT_CLIMATE_VALUES
                    if field_name not in missing_fields and extract_numeric_value(source_text, field_name) is None
                ],
            },
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 400
    finally:
        if file_path and os.path.exists(file_path):
            try:
                os.remove(file_path)
            except OSError:
                pass
