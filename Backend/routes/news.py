from flask import Blueprint, jsonify, request

from services.news_service import get_news_payload

news_bp = Blueprint("news", __name__)


@news_bp.route("", methods=["GET"])
@news_bp.route("/", methods=["GET"])
def get_news():
    search_term = request.args.get("q", "").strip()
    category = request.args.get("category", "all").strip().lower()
    limit = request.args.get("limit", default=12, type=int)

    try:
        return jsonify(get_news_payload(search_term=search_term, category=category, limit=limit))
    except Exception as exc:
        return jsonify({
            "error": str(exc),
            "articles": [],
            "trendingTopics": [],
            "availableCategories": [],
            "selectedCategory": category or "all",
            "searchTerm": search_term,
            "lastUpdated": "",
        }), 503
