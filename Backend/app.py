import logging
import os

from dotenv import load_dotenv
from flask import Flask, request
from flask_cors import CORS
from waitress import serve
from werkzeug.exceptions import HTTPException

from config import settings
from routes.auth import auth_bp
from routes.crop import crop_bp
from routes.disease import disease_bp
from routes.market import market_bp
from routes.market_map import market_map_bp
from routes.news import news_bp
from routes.platform import platform_bp
from routes.weather import weather_bp
from services.auth_service import authenticate_request, init_auth_db
from utils.api_response import error_response, success_response

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))
load_dotenv()

settings.ensure_directories()
logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL, logging.INFO),
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logger = logging.getLogger("fieldscholar.backend")

PUBLIC_API_PREFIXES = (
    "/api/auth/login",
    "/api/auth/signup",
    "/api/health",
    "/api/crop/",
    "/api/disease/",
    "/api/market/",
    "/api/news",
    "/api/platform/",
    "/api/weather",
)


def is_public_api_path(path):
    return path == "/" or path.startswith(PUBLIC_API_PREFIXES)


def create_app():
    app = Flask(__name__)
    CORS(app)
    app.config["MAX_CONTENT_LENGTH"] = settings.MAX_CONTENT_LENGTH

    init_auth_db()

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(crop_bp, url_prefix="/api/crop")
    app.register_blueprint(disease_bp, url_prefix="/api/disease")
    app.register_blueprint(market_bp, url_prefix="/api/market")
    app.register_blueprint(market_map_bp, url_prefix="/api/market")
    app.register_blueprint(news_bp, url_prefix="/api/news")
    app.register_blueprint(platform_bp, url_prefix="/api/platform")
    app.register_blueprint(weather_bp, url_prefix="/api/weather")

    @app.errorhandler(413)
    def file_too_large(_error):
        return error_response(
            "Uploaded file is too large. Please keep files under 5 MB.",
            status=413,
            code="file_too_large",
        )

    @app.before_request
    def protect_api_routes():
        if request.method == "OPTIONS":
            return None
        if is_public_api_path(request.path):
            return None
        if request.path.startswith("/api/"):
            return authenticate_request()
        return None

    @app.errorhandler(HTTPException)
    def handle_http_exception(error):
        return error_response(
            error.description,
            status=error.code or 500,
            code=error.name.lower().replace(" ", "_"),
        )

    @app.errorhandler(Exception)
    def handle_unexpected_exception(error):
        logger.exception("Unhandled backend exception: %s", error)
        return error_response(
            "An unexpected server error occurred.",
            status=500,
            code="internal_server_error",
        )

    @app.route("/")
    def home():
        return success_response(
            {
                "message": "Backend is running",
                "routes": [
                    "/api/auth/signup",
                    "/api/auth/login",
                    "/api/auth/me",
                    "/api/crop/predict",
                    "/api/disease/predict",
                    "/api/market/prices",
                    "/api/market/map-prices",
                    "/api/news",
                    "/api/platform/locations",
                    "/api/platform/dashboard",
                    "/api/platform/fertilizer-suggestion",
                    "/api/platform/yield-management",
                    "/api/platform/feedback",
                    "/api/weather/",
                ],
            }
        )

    @app.route("/api/health", methods=["GET"])
    def health_check():
        return success_response(
            {
                "status": "ok",
                "environment": settings.APP_ENV,
                "database": {
                    "engine": "sqlite",
                    "path": str(settings.AUTH_DB_PATH),
                },
            }
        )

    return app


app = create_app()


if __name__ == "__main__":
    if settings.APP_ENV == "production":
        logger.info("Starting production server with waitress on %s:%s", settings.HOST, settings.PORT)
        serve(app, host=settings.HOST, port=settings.PORT)
    else:
        logger.info("Starting development server on %s:%s", settings.HOST, settings.PORT)
        app.run(
            host=settings.HOST,
            port=settings.PORT,
            debug=settings.DEBUG,
            use_reloader=False,
        )
