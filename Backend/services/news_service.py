from __future__ import annotations

from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
import hashlib
import html
import logging
import re
from xml.etree import ElementTree
from urllib.parse import quote_plus

from config import settings
from utils.http_client import HTTP_SESSION

CACHE_TTL_SECONDS = 300
DEFAULT_ARTICLE_LIMIT = 12
DEFAULT_CATEGORY = "all"
logger = logging.getLogger("fieldscholar.news")

CATEGORY_LABELS = {
    "all": "All News",
    "crops": "Crops",
    "weather": "Weather",
    "government": "Government Policies",
    "technology": "Technology",
    "markets": "Markets",
}

CATEGORY_QUERIES = {
    "all": "",
    "crops": '(crop OR crops OR paddy OR rice OR wheat OR cotton OR maize OR millet OR horticulture)',
    "weather": '(weather OR rainfall OR monsoon OR drought OR flood OR temperature OR irrigation)',
    "government": '(policy OR policies OR scheme OR subsidy OR ministry OR cabinet OR government)',
    "technology": '(technology OR drone OR ai OR sensor OR digital OR automation OR precision farming)',
    "markets": '(market OR mandi OR prices OR procurement OR export OR import OR commodity)',
}

TRENDING_TOPIC_RULES = {
    "Monsoon": ["monsoon", "rainfall", "drought", "flood", "weather"],
    "Crop Prices": ["market", "prices", "price", "mandi", "procurement"],
    "Farm Policy": ["policy", "scheme", "subsidy", "ministry", "government"],
    "Agri Technology": ["technology", "drone", "ai", "sensor", "automation"],
    "Soil and Inputs": ["soil", "fertilizer", "nutrient", "seed", "inputs"],
    "Crop Health": ["disease", "pest", "plant health", "spray", "fungus"],
}

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
)

_cache = {}


def _build_query(search_term: str, category: str) -> str:
    base_query = '(agriculture OR farming OR farmer OR crop OR crops OR soil OR irrigation OR mandi)'
    category_query = CATEGORY_QUERIES.get(category, "")
    parts = [base_query]

    if category_query:
        parts.append(category_query)
    if search_term:
        parts.append(f'"{search_term}"')

    parts.append("sourcecountry:India")
    return " ".join(parts)


def _build_request_url(query: str, limit: int) -> str:
    params = {
        "query": query,
        "mode": "artlist",
        "format": "json",
        "maxrecords": min(max(limit, 1), 30),
        "sort": "DateDesc",
    }
    return f"{settings.GDELT_NEWS_API_URL}?{'&'.join(f'{key}={quote_plus(str(value))}' for key, value in params.items())}"


def _parse_gdelt_datetime(value: str) -> str:
    if not value:
        return ""

    try:
        dt = datetime.strptime(value, "%Y%m%dT%H%M%SZ").replace(tzinfo=timezone.utc)
        return dt.isoformat()
    except ValueError:
        return ""


def _extract_domain_name(domain: str) -> str:
    if not domain:
        return "News Source"

    cleaned = domain.replace("www.", "").split(".")[0].replace("-", " ").strip()
    return cleaned.title() if cleaned else domain


def _strip_html(value: str) -> str:
    if not value:
        return ""

    text = re.sub(r"<[^>]+>", " ", value)
    text = html.unescape(text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def _fetch_article_metadata(article_url: str) -> dict:
    try:
        response = HTTP_SESSION.get(
            article_url,
            timeout=8,
            headers={"User-Agent": USER_AGENT},
        )
        response.raise_for_status()
        page = response.text
    except Exception:
        return {}

    metadata = {}
    patterns = {
        "description": [
            r'<meta\s+name="description"\s+content="([^"]+)"',
            r'<meta\s+property="og:description"\s+content="([^"]+)"',
        ],
        "image": [
            r'<meta\s+property="og:image"\s+content="([^"]+)"',
            r'<meta\s+name="twitter:image"\s+content="([^"]+)"',
        ],
        "sourceName": [
            r'<meta\s+property="og:site_name"\s+content="([^"]+)"',
        ],
    }

    for key, regexes in patterns.items():
        for pattern in regexes:
            match = re.search(pattern, page, flags=re.IGNORECASE)
            if match:
                metadata[key] = html.unescape(match.group(1)).strip()
                break

    return metadata


def _infer_category(title: str, description: str) -> str:
    haystack = f"{title} {description}".lower()

    for category, query in CATEGORY_QUERIES.items():
        if category == DEFAULT_CATEGORY or not query:
            continue

        keywords = re.findall(r"[a-z][a-z\- ]+", query.lower())
        if any(keyword.strip() and keyword.strip() in haystack for keyword in keywords):
            return category

    return DEFAULT_CATEGORY


def _build_description(article: dict, metadata: dict) -> str:
    description = metadata.get("description", "").strip()
    if description:
        return description[:240].rstrip(".") + ("..." if len(description) > 240 else "")

    title = article.get("title", "Latest agriculture update")
    source_name = metadata.get("sourceName") or _extract_domain_name(article.get("domain", ""))
    return f"{title} Read the full story from {source_name}."


def _normalize_articles(articles: list[dict]) -> list[dict]:
    normalized = []

    for article in articles:
        link = article.get("url", "").strip()
        if not link:
            continue

        metadata = _fetch_article_metadata(link)
        title = _strip_html(article.get("title", "Latest agriculture update"))
        description = _build_description(article, metadata)
        source_name = metadata.get("sourceName") or _extract_domain_name(article.get("domain", ""))
        image_url = article.get("socialimage") or metadata.get("image") or ""
        published_at = _parse_gdelt_datetime(article.get("seendate", ""))
        category = _infer_category(title, description)

        normalized.append({
            "id": hashlib.sha1(link.encode("utf-8")).hexdigest(),
            "title": title,
            "description": description,
            "image": image_url,
            "sourceName": source_name,
            "publishedAt": published_at,
            "link": link,
            "category": category,
        })

    return normalized


def _build_trending_topics(articles: list[dict]) -> list[dict]:
    topic_scores = []

    for label, keywords in TRENDING_TOPIC_RULES.items():
        score = 0
        for article in articles:
            haystack = f"{article['title']} {article['description']}".lower()
            if any(keyword in haystack for keyword in keywords):
                score += 1
        if score:
            topic_scores.append({"label": label, "count": score})

    topic_scores.sort(key=lambda item: (-item["count"], item["label"]))
    return topic_scores[:6]


def _get_cached_payload(cache_key: str):
    entry = _cache.get(cache_key)
    if not entry:
        return None

    if datetime.now(timezone.utc) - entry["created_at"] > timedelta(seconds=CACHE_TTL_SECONDS):
        return None

    return entry["payload"]


def _store_cache(cache_key: str, payload: dict):
    _cache[cache_key] = {
        "created_at": datetime.now(timezone.utc),
        "payload": payload,
    }


def _build_google_news_rss_url(search_term: str, category: str) -> str:
    query_parts = ["agriculture", "farming", "India"]

    if category and category != DEFAULT_CATEGORY:
        query_parts.append(CATEGORY_LABELS.get(category, category))
    if search_term:
        query_parts.append(search_term)

    query = " ".join(query_parts)
    params = {
        "q": query,
        "hl": "en-IN",
        "gl": "IN",
        "ceid": "IN:en",
    }
    return f"{settings.GOOGLE_NEWS_RSS_URL}?{'&'.join(f'{key}={quote_plus(value)}' for key, value in params.items())}"


def _parse_google_news_rss(search_term: str, category: str, limit: int):
    response = HTTP_SESSION.get(
        _build_google_news_rss_url(search_term, category),
        timeout=settings.REQUEST_TIMEOUT_SECONDS,
        headers={"User-Agent": USER_AGENT},
    )
    response.raise_for_status()

    root = ElementTree.fromstring(response.text)
    items = root.findall(".//item")[:limit]
    articles = []

    for item in items:
        raw_title = _strip_html(item.findtext("title", "Latest agriculture update"))
        source_name = "News Source"
        title = raw_title
        if " - " in raw_title:
            title, source_name = raw_title.rsplit(" - ", 1)

        link = item.findtext("link", "").strip()
        description = _strip_html(item.findtext("description", ""))
        published_at = ""
        pub_date = item.findtext("pubDate", "")
        if pub_date:
            try:
                published_at = parsedate_to_datetime(pub_date).astimezone(timezone.utc).isoformat()
            except Exception:
                published_at = ""

        cleaned_description = description.replace(title, "").replace(source_name, "").strip(" -")
        if not cleaned_description:
            cleaned_description = f"{title} Read the full story from {source_name}."

        articles.append({
            "id": hashlib.sha1(link.encode("utf-8")).hexdigest(),
            "title": title,
            "description": cleaned_description[:240].rstrip(".") + ("..." if len(cleaned_description) > 240 else ""),
            "image": "",
            "sourceName": source_name,
            "publishedAt": published_at,
            "link": link,
            "category": _infer_category(title, cleaned_description),
        })

    return articles


def get_news_payload(search_term: str = "", category: str = DEFAULT_CATEGORY, limit: int = DEFAULT_ARTICLE_LIMIT):
    normalized_category = category if category in CATEGORY_LABELS else DEFAULT_CATEGORY
    normalized_search = search_term.strip()
    cache_key = f"{normalized_category}:{normalized_search.lower()}:{limit}"
    cached_payload = _get_cached_payload(cache_key)
    if cached_payload:
        return cached_payload

    query = _build_query(normalized_search, normalized_category)
    request_url = _build_request_url(query, limit)
    provider = "gdelt"
    provider_url = request_url

    try:
        response = HTTP_SESSION.get(
            request_url,
            timeout=settings.REQUEST_TIMEOUT_SECONDS,
            headers={"User-Agent": USER_AGENT},
        )
        response.raise_for_status()
        payload = response.json()
        articles = _normalize_articles(payload.get("articles", []))
    except Exception:
        logger.warning("Primary news provider failed; falling back to Google News RSS", exc_info=True)
        provider = "google_news_rss"
        provider_url = _build_google_news_rss_url(normalized_search, normalized_category)
        articles = _parse_google_news_rss(normalized_search, normalized_category, limit)

    result = {
        "articles": articles,
        "trendingTopics": _build_trending_topics(articles),
        "availableCategories": [
            {"value": key, "label": label}
            for key, label in CATEGORY_LABELS.items()
        ],
        "selectedCategory": normalized_category,
        "searchTerm": normalized_search,
        "lastUpdated": datetime.now(timezone.utc).isoformat(),
        "source": {
            "provider": provider,
            "url": provider_url,
        },
    }
    _store_cache(cache_key, result)
    return result
