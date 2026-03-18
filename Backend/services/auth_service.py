from __future__ import annotations

from datetime import datetime, timedelta, timezone
import re
import sqlite3
import threading
import time

import bcrypt
import jwt
from flask import g, jsonify, request
from config import settings
from utils.validation import cleaned_string, validated_email

NAME_SANITIZE_PATTERN = re.compile(r"[^a-zA-Z0-9 .,'-]+")

_rate_limit_lock = threading.Lock()
_rate_limit_store = {}


def init_auth_db():
    with sqlite3.connect(settings.AUTH_DB_PATH) as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        connection.commit()


def get_connection():
    connection = sqlite3.connect(settings.AUTH_DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def sanitize_name(value: str) -> str:
    cleaned = NAME_SANITIZE_PATTERN.sub("", str(value or "")).strip()
    return re.sub(r"\s+", " ", cleaned)


def sanitize_email(value: str) -> str:
    return str(value or "").strip().lower()


def serialize_user(row):
    return {
        "id": row["id"],
        "name": row["name"],
        "email": row["email"],
        "createdAt": row["created_at"],
    }


def get_user_by_email(email: str):
    with get_connection() as connection:
        return connection.execute(
            "SELECT id, name, email, password_hash, created_at FROM users WHERE email = ?",
            (sanitize_email(email),),
        ).fetchone()


def get_user_by_id(user_id: int):
    with get_connection() as connection:
        return connection.execute(
            "SELECT id, name, email, password_hash, created_at FROM users WHERE id = ?",
            (user_id,),
        ).fetchone()


def ensure_jwt_secret():
    jwt_secret = settings.JWT_SECRET
    if not jwt_secret:
        raise RuntimeError("Authentication is not configured. Set JWT_SECRET in the backend environment.")
    return jwt_secret


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))


def create_user(name: str, email: str, password: str):
    cleaned_name = sanitize_name(cleaned_string(name, "Name", min_length=2, max_length=120))
    cleaned_email = validated_email(email)
    if len(password) < 6:
        raise ValueError("Password must be at least 6 characters long.")
    if get_user_by_email(cleaned_email):
        raise ValueError("An account with this email already exists.")

    created_at = datetime.now(timezone.utc).isoformat()
    password_hash = hash_password(password)

    with get_connection() as connection:
        cursor = connection.execute(
            "INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)",
            (cleaned_name, cleaned_email, password_hash, created_at),
        )
        connection.commit()
        user_id = cursor.lastrowid

    return get_user_by_id(user_id)


def authenticate_user(email: str, password: str):
    cleaned_email = sanitize_email(email)
    user = get_user_by_email(cleaned_email)
    if not user or not verify_password(password, user["password_hash"]):
        raise ValueError("Invalid email or password.")
    return user


def create_token(user_row):
    jwt_secret = ensure_jwt_secret()
    expires_at = datetime.now(timezone.utc) + timedelta(hours=settings.JWT_EXPIRY_HOURS)
    payload = {
        "sub": str(user_row["id"]),
        "email": user_row["email"],
        "name": user_row["name"],
        "iat": datetime.now(timezone.utc),
        "exp": expires_at,
    }
    return jwt.encode(payload, jwt_secret, algorithm=settings.JWT_ALGORITHM), expires_at.isoformat()


def decode_token(token: str):
    jwt_secret = ensure_jwt_secret()
    return jwt.decode(token, jwt_secret, algorithms=[settings.JWT_ALGORITHM])


def build_auth_response(user_row):
    token, expires_at = create_token(user_row)
    return {
        "token": token,
        "expiresAt": expires_at,
        "user": serialize_user(user_row),
    }


def _get_rate_limit_key():
    forwarded_for = request.headers.get("X-Forwarded-For", "")
    ip_address = forwarded_for.split(",")[0].strip() if forwarded_for else (request.remote_addr or "unknown")
    route = request.path
    return f"{ip_address}:{route}"


def check_rate_limit():
    now = time.time()
    key = _get_rate_limit_key()
    with _rate_limit_lock:
        attempts = [value for value in _rate_limit_store.get(key, []) if now - value <= settings.RATE_LIMIT_WINDOW_SECONDS]
        if len(attempts) >= settings.RATE_LIMIT_MAX_ATTEMPTS:
            return jsonify({"error": "Too many attempts. Please wait a minute and try again."}), 429
        attempts.append(now)
        _rate_limit_store[key] = attempts
    return None


def authenticate_request():
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return jsonify({"error": "Authentication required."}), 401

    token = auth_header.replace("Bearer ", "", 1).strip()
    if not token:
        return jsonify({"error": "Authentication required."}), 401

    try:
        payload = decode_token(token)
        user = get_user_by_id(int(payload["sub"]))
        if not user:
            return jsonify({"error": "User not found."}), 401
        g.current_user = serialize_user(user)
        return None
    except jwt.ExpiredSignatureError:
        return jsonify({"error": "Session expired. Please log in again."}), 401
    except jwt.InvalidTokenError:
        return jsonify({"error": "Invalid authentication token."}), 401
