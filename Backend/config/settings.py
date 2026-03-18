from __future__ import annotations

import os
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
UPLOADS_DIR = BASE_DIR / "uploads"
SOIL_CARD_UPLOAD_DIR = UPLOADS_DIR / "soil_cards"
AUTH_DB_PATH = Path(os.getenv("AUTH_DB_PATH", str(DATA_DIR / "auth.db")))
MARKET_HISTORY_FILE = Path(os.getenv("MARKET_HISTORY_FILE", str(DATA_DIR / "market_price_history.json")))
FEEDBACK_FILE = Path(os.getenv("FEEDBACK_FILE", str(BASE_DIR / "feedback_messages.jsonl")))

APP_ENV = os.getenv("APP_ENV", "development").strip().lower()
DEBUG = APP_ENV != "production"
HOST = os.getenv("HOST", "0.0.0.0")
PORT = int(os.getenv("PORT", "5000"))
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO").upper()
SECRET_KEY = os.getenv("SECRET_KEY", "").strip()
JWT_SECRET = os.getenv("JWT_SECRET", "").strip()
JWT_ALGORITHM = "HS256"
JWT_EXPIRY_HOURS = int(os.getenv("JWT_EXPIRY_HOURS", "24"))
MAX_CONTENT_LENGTH = int(os.getenv("MAX_CONTENT_LENGTH", str(5 * 1024 * 1024)))

REQUEST_TIMEOUT_SECONDS = int(os.getenv("REQUEST_TIMEOUT_SECONDS", "20"))
REQUEST_RETRY_TOTAL = int(os.getenv("REQUEST_RETRY_TOTAL", "2"))
REQUEST_RETRY_BACKOFF = float(os.getenv("REQUEST_RETRY_BACKOFF", "0.5"))

AGMARKNET_PROVIDER = os.getenv("MARKET_DATA_PROVIDER", "agmarknet_ogd").strip().lower()
AGMARKNET_API_KEY = os.getenv("AGMARKNET_API_KEY", "").strip() or os.getenv("DATA_GOV_IN_API_KEY", "").strip()
AGMARKNET_RESOURCE_ID = os.getenv("AGMARKNET_RESOURCE_ID", "").strip()
DEFAULT_AGMARKNET_RESOURCE_URL = "https://api.data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi"
MARKET_DATA_API_URL = os.getenv(
    "MARKET_DATA_API_URL",
    f"https://api.data.gov.in/resource/{AGMARKNET_RESOURCE_ID}" if AGMARKNET_RESOURCE_ID else DEFAULT_AGMARKNET_RESOURCE_URL,
).strip()
MARKET_DATA_LIMIT = int(os.getenv("MARKET_DATA_LIMIT", "200"))
MAX_HISTORY_POINTS = int(os.getenv("MAX_HISTORY_POINTS", "5000"))

OCR_PROVIDER = os.getenv("OCR_PROVIDER", "ocr_space").strip().lower()
OCR_SPACE_API_KEY = os.getenv("OCR_SPACE_API_KEY", "").strip()
OCR_SPACE_API_URL = os.getenv("OCR_SPACE_API_URL", "https://api.ocr.space/parse/image").strip()

OPEN_METEO_GEOCODING_URL = os.getenv("OPEN_METEO_GEOCODING_URL", "https://geocoding-api.open-meteo.com/v1/search").strip()
OPEN_METEO_FORECAST_URL = os.getenv("OPEN_METEO_FORECAST_URL", "https://api.open-meteo.com/v1/forecast").strip()

GDELT_NEWS_API_URL = os.getenv("GDELT_NEWS_API_URL", "https://api.gdeltproject.org/api/v2/doc/doc").strip()
GOOGLE_NEWS_RSS_URL = os.getenv("GOOGLE_NEWS_RSS_URL", "https://news.google.com/rss/search").strip()

RATE_LIMIT_WINDOW_SECONDS = int(os.getenv("RATE_LIMIT_WINDOW_SECONDS", "60"))
RATE_LIMIT_MAX_ATTEMPTS = int(os.getenv("RATE_LIMIT_MAX_ATTEMPTS", "5"))


def ensure_directories():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    SOIL_CARD_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
