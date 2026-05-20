from flask import Blueprint, jsonify, request
from services.market_data_service import (
    get_cached_market_payload,
    get_history_backed_payload,
    get_live_market_payload,
    get_market_history_payload,
)

market_bp = Blueprint("market", __name__)


def normalize_value(value):
    return value.strip().lower()


def apply_filters(rows):
    state = normalize_value(request.args.get("state", ""))
    crop = normalize_value(request.args.get("crop", ""))
    market = normalize_value(request.args.get("market", ""))
    date = request.args.get("date", "").strip()

    filtered_rows = rows

    if state:
        filtered_rows = [row for row in filtered_rows if normalize_value(row["state"]) == state]
    if crop:
        filtered_rows = [row for row in filtered_rows if normalize_value(row["crop"]) == crop]
    if market:
        filtered_rows = [
            row for row in filtered_rows
            if market in normalize_value(row["market"]) or market in normalize_value(row["district"])
        ]
    if date:
        filtered_rows = [row for row in filtered_rows if row["date"] == date]

    return filtered_rows


def enrich_payload(payload, stale=False, error_message=""):
    rows = apply_filters(payload["rows"])

    return {
        **payload,
        "rows": rows,
        "stale": stale,
        "error": error_message or None,
        "availableFilters": {
            "states": sorted({row["state"] for row in rows}) if rows else [],
            "crops": sorted({row["crop"] for row in rows}) if rows else [],
        },
    }


@market_bp.route("/prices", methods=["GET"])
def get_market_prices():
    try:
        payload = get_live_market_payload()
        return jsonify(enrich_payload(payload))
    except Exception as exc:
        cached_payload = get_cached_market_payload()
        if cached_payload["rows"]:
            return jsonify(enrich_payload(cached_payload, stale=True, error_message=str(exc)))

        history_payload = get_history_backed_payload()
        if history_payload["rows"]:
            return jsonify(enrich_payload(
                history_payload,
                stale=True,
                error_message="Live market feed is unavailable. Showing the latest bundled market history instead.",
            ))

        return jsonify({
            "error": str(exc),
            "rows": [],
            "lastUpdated": "",
            "refreshIntervalSeconds": 8,
            "transport": {
                "mode": "polling",
                "websocketSupported": False,
                "websocketUrl": None,
            },
            "stale": False,
        }), 503


@market_bp.route("/prices/history", methods=["GET"])
def get_market_price_history():
    try:
        payload = get_market_history_payload(
            crop=request.args.get("crop", ""),
            states=request.args.get("state", ""),
            markets=request.args.get("markets", ""),
            start_date=request.args.get("startDate", ""),
            end_date=request.args.get("endDate", ""),
        )
        return jsonify(payload)
    except Exception as exc:
        return jsonify({
            "error": str(exc),
            "timeSeries": [],
            "marketComparison": [],
            "summary": {
                "averagePrice": 0,
                "highestPrice": 0,
                "lowestPrice": 0,
                "percentChange": 0,
            },
            "insights": {},
            "lastUpdated": "",
            "availableMarkets": [],
            "availableStates": [],
            "availableCrops": [],
        }), 503
