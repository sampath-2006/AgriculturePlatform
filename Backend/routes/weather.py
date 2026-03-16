from flask import Blueprint, jsonify

weather_bp = Blueprint("weather", __name__)

@weather_bp.route("/", methods=["GET"])
def weather_home():
    return jsonify({"message": "Weather route working"})