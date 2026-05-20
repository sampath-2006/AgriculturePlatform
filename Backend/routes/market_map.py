from flask import Blueprint, jsonify, request

from services.market_map_service import get_market_map_payload
from utils.validation import float_in_range

market_map_bp = Blueprint("market_map", __name__)


@market_map_bp.route("/map-prices", methods=["GET"])
@market_map_bp.route("/map-prices/", methods=["GET"])
def get_market_map_prices():
    try:
        crop = request.args.get("crop", "").strip()
        state = request.args.get("state", "").strip()
        lat = request.args.get("lat", "").strip()
        lon = request.args.get("lon", "").strip()
        refresh_live = request.args.get("refresh", "").strip().lower() in {"1", "true", "yes"}

        user_lat = float_in_range(lat, "Latitude", minimum=-90, maximum=90) if lat else None
        user_lon = float_in_range(lon, "Longitude", minimum=-180, maximum=180) if lon else None

        if (user_lat is None) != (user_lon is None):
            return jsonify({"error": "Both lat and lon must be provided together."}), 400

        return jsonify(
            get_market_map_payload(
                crop=crop,
                state=state,
                user_lat=user_lat,
                user_lon=user_lon,
                refresh_live=refresh_live,
            )
        )
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    except Exception as exc:
        return jsonify(
            {
                "error": str(exc),
                "markets": [],
                "insights": {
                    "bestMarket": None,
                    "nearestMarket": None,
                    "nearestBestMarket": None,
                    "highlightMarketId": None,
                    "summary": {
                        "marketCount": 0,
                        "averagePrice": 0,
                        "highestPrice": 0,
                        "lowestPrice": 0,
                    },
                },
                "availableFilters": {
                    "crops": [],
                    "states": [],
                },
                "userLocation": None,
                "mapCenter": {"latitude": 22.5937, "longitude": 78.9629},
                "lastUpdated": "",
                "stale": True,
                "source": {},
            }
        ), 503
