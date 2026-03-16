from flask import Blueprint, request, jsonify
import joblib
import numpy as np
import os

crop_bp = Blueprint("crop", __name__)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

model = joblib.load(os.path.join(BASE_DIR, "models", "model.pkl"))
scaler = joblib.load(os.path.join(BASE_DIR, "models", "standard_scaler.pkl"))
label_encoder = joblib.load(os.path.join(BASE_DIR, "models", "label_encodel.pkl"))


def safe_divide(numerator, denominator):
    if denominator == 0:
        return 0.0
    return numerator / denominator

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

        n_value = float(data["N"])
        p_value = float(data["P"])
        k_value = float(data["K"])
        temperature = float(data["temperature"])
        humidity = float(data["humidity"])
        ph = float(data["ph"])
        rainfall = float(data["rainfall"])

        if ph < 1 or ph > 14:
            return jsonify({
                "error": "pH must be between 1 and 14."
            }), 400

        features = np.array([[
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

        scaled_features = scaler.transform(features)
        prediction = model.predict(scaled_features)
        crop_name = label_encoder.inverse_transform(prediction)[0]

        return jsonify({"recommended_crop": crop_name})

    except Exception as e:
        return jsonify({"error": str(e)}), 400
