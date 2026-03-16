from flask import Flask
from flask_cors import CORS
from routes.crop import crop_bp
from routes.disease import disease_bp
from routes.platform import platform_bp
from routes.weather import weather_bp

app = Flask(__name__)
CORS(app)

app.register_blueprint(crop_bp, url_prefix="/api/crop")
app.register_blueprint(disease_bp, url_prefix="/api/disease")
app.register_blueprint(platform_bp, url_prefix="/api/platform")
app.register_blueprint(weather_bp, url_prefix="/api/weather")

@app.route("/")
def home():
    return {
        "message": "Backend is running",
        "routes": [
            "/api/crop/predict",
            "/api/disease/predict",
            "/api/platform/locations",
            "/api/platform/dashboard",
            "/api/platform/fertilizer-suggestion",
            "/api/platform/yield-management",
            "/api/platform/feedback",
            "/api/weather/",
        ],
    }

if __name__ == "__main__":
    app.run(debug=True)
