from flask import Blueprint, jsonify, g, request

from services.auth_service import (
    authenticate_user,
    authenticate_request,
    build_auth_response,
    check_rate_limit,
    create_user,
)

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/signup", methods=["POST"])
def signup():
    rate_limit_response = check_rate_limit()
    if rate_limit_response:
        return rate_limit_response

    try:
        data = request.get_json() or {}
        password = str(data.get("password", ""))
        confirm_password = str(data.get("confirmPassword", ""))
        if password != confirm_password:
            return jsonify({"error": "Passwords do not match."}), 400

        user = create_user(
            name=data.get("name", ""),
            email=data.get("email", ""),
            password=password,
        )
        return jsonify(build_auth_response(user)), 201
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    except RuntimeError as exc:
        return jsonify({"error": str(exc)}), 500
    except Exception:
        return jsonify({"error": "Unable to create your account right now."}), 500


@auth_bp.route("/login", methods=["POST"])
def login():
    rate_limit_response = check_rate_limit()
    if rate_limit_response:
        return rate_limit_response

    try:
        data = request.get_json() or {}
        user = authenticate_user(
            email=data.get("email", ""),
            password=str(data.get("password", "")),
        )
        return jsonify(build_auth_response(user))
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 401
    except RuntimeError as exc:
        return jsonify({"error": str(exc)}), 500
    except Exception:
        return jsonify({"error": "Unable to log in right now."}), 500


@auth_bp.route("/me", methods=["GET"])
def me():
    auth_error = authenticate_request()
    if auth_error:
        return auth_error
    return jsonify({"user": g.current_user})
