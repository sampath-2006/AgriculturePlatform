from __future__ import annotations

from hashlib import sha1
import json
import logging
import math
from pathlib import Path
import threading
from concurrent.futures import ThreadPoolExecutor, as_completed

from config import settings
from services.market_data_service import (
    get_cached_market_payload,
    get_history_backed_payload,
    get_live_market_payload,
)
from utils.http_client import HTTP_SESSION

logger = logging.getLogger("fieldscholar.market_map")

INDIA_DEFAULT_CENTER = {"latitude": 22.5937, "longitude": 78.9629}
GEOCODE_CACHE_FILE = Path(settings.DATA_DIR) / "market_location_cache.json"
NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
MAX_MARKETS_PER_RESPONSE = 80
MAX_NEW_GEOCODES_PER_REQUEST = 6
MAX_GEOCODE_WORKERS = 8
GEOCODE_HEADERS = {
    "User-Agent": "FieldScholar/1.0 (market-map-geocoder)",
}

_geocode_lock = threading.Lock()
_geocode_cache = None


def normalize_text(value, fallback=""):
    if value is None:
        return fallback
    text = str(value).strip()
    return text or fallback


def normalize_filter_value(value):
    return normalize_text(value).lower()


def load_geocode_cache():
    global _geocode_cache
    with _geocode_lock:
        if _geocode_cache is not None:
            return _geocode_cache

        if not GEOCODE_CACHE_FILE.exists():
            _geocode_cache = {}
            return _geocode_cache

        try:
            with open(GEOCODE_CACHE_FILE, "r", encoding="utf-8") as file_obj:
                payload = json.load(file_obj)
                _geocode_cache = payload if isinstance(payload, dict) else {}
        except Exception:
            logger.warning("Unable to read market location cache", exc_info=True)
            _geocode_cache = {}

        return _geocode_cache


def persist_geocode_cache():
    with _geocode_lock:
        cache_payload = dict(_geocode_cache or {})

    GEOCODE_CACHE_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(GEOCODE_CACHE_FILE, "w", encoding="utf-8") as file_obj:
        json.dump(cache_payload, file_obj, ensure_ascii=False, indent=2)


def geocode_location(query):
    response = HTTP_SESSION.get(
        NOMINATIM_URL,
        params={
            "q": query,
            "format": "jsonv2",
            "limit": 1,
            "countrycodes": "in",
        },
        headers=GEOCODE_HEADERS,
        timeout=min(settings.REQUEST_TIMEOUT_SECONDS, 3),
    )
    response.raise_for_status()
    payload = response.json()
    if not payload:
        return None

    result = payload[0]
    return {
        "latitude": float(result["lat"]),
        "longitude": float(result["lon"]),
        "displayName": result.get("display_name", query),
    }


def get_district_cache_key(district, state):
    return f"{normalize_filter_value(district)}|{normalize_filter_value(state)}"


def get_state_cache_key(state):
    return f"__state__|{normalize_filter_value(state)}"


def get_cached_coordinates(district, state):
    cache_payload = load_geocode_cache()
    return cache_payload.get(get_district_cache_key(district, state)) or cache_payload.get(get_state_cache_key(state))


def resolve_state_coordinates(state):
    cache_payload = load_geocode_cache()
    cache_key = get_state_cache_key(state)
    cached = cache_payload.get(cache_key)
    if cached:
        return cached

    try:
        coordinates = geocode_location(f"{state}, India")
        if coordinates:
            with _geocode_lock:
                cache_payload[cache_key] = coordinates
            persist_geocode_cache()
            return coordinates
    except Exception:
        logger.warning("State geocoding failed for %s", state, exc_info=True)

    return None


def resolve_district_coordinates(district, state):
    cache_payload = load_geocode_cache()
    cache_key = get_district_cache_key(district, state)
    cached = cache_payload.get(cache_key)
    if cached:
        return cached

    search_queries = [
        f"{district}, {state}, India",
        f"{state}, India",
    ]

    for query in search_queries:
        try:
            coordinates = geocode_location(query)
            if coordinates:
                with _geocode_lock:
                    cache_payload[cache_key] = coordinates
                    if query == f"{state}, India":
                        cache_payload[get_state_cache_key(state)] = coordinates
                persist_geocode_cache()
                return coordinates
        except Exception:
            logger.warning("Geocoding failed for %s", query, exc_info=True)

    return None


def prime_coordinates(rows):
    states_to_resolve = []
    seen_states = set()
    districts_to_resolve = []
    seen_keys = set()

    for row in rows:
        state = normalize_text(row.get("state"), "India")
        state_key = get_state_cache_key(state)
        if state_key not in seen_states:
            seen_states.add(state_key)
            if not load_geocode_cache().get(state_key):
                states_to_resolve.append(state)

        district = normalize_text(row.get("district"), row.get("market", ""))
        cache_key = get_district_cache_key(district, state)
        if cache_key in seen_keys:
            continue
        seen_keys.add(cache_key)
        if load_geocode_cache().get(cache_key):
            continue
        districts_to_resolve.append((district, state))
        if len(districts_to_resolve) >= MAX_NEW_GEOCODES_PER_REQUEST:
            break

    if states_to_resolve:
        with ThreadPoolExecutor(max_workers=min(MAX_GEOCODE_WORKERS, len(states_to_resolve))) as executor:
            futures = {
                executor.submit(resolve_state_coordinates, state): state
                for state in states_to_resolve
            }
            for future in as_completed(futures):
                state = futures[future]
                try:
                    future.result()
                except Exception:
                    logger.warning("Parallel state geocode failed for %s", state, exc_info=True)

    if not districts_to_resolve:
        return

    with ThreadPoolExecutor(max_workers=min(MAX_GEOCODE_WORKERS, len(districts_to_resolve))) as executor:
        futures = {
            executor.submit(resolve_district_coordinates, district, state): (district, state)
            for district, state in districts_to_resolve
        }
        for future in as_completed(futures):
            district, state = futures[future]
            try:
                future.result()
            except Exception:
                logger.warning("Parallel geocode failed for %s, %s", district, state, exc_info=True)


def get_market_jitter_seed(row):
    return sha1(
        f"{row['market']}|{row['district']}|{row['state']}|{row['crop']}".encode("utf-8")
    ).hexdigest()


def apply_market_jitter(latitude, longitude, row):
    seed = get_market_jitter_seed(row)
    lat_delta = ((int(seed[:6], 16) % 1200) / 10000.0) - 0.06
    lon_delta = ((int(seed[6:12], 16) % 1200) / 10000.0) - 0.06
    return round(latitude + lat_delta, 6), round(longitude + lon_delta, 6)


def haversine_distance(lat1, lon1, lat2, lon2):
    radius_km = 6371.0
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (
        math.sin(delta_phi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(radius_km * c, 1)


def get_source_market_payload(refresh_live=False):
    if refresh_live:
        try:
            payload = get_live_market_payload()
            payload["stale"] = False
            payload["error"] = None
            return payload
        except Exception as exc:
            logger.warning("Live market payload unavailable for map view", exc_info=True)
            cached_payload = get_cached_market_payload()
            if cached_payload["rows"]:
                cached_payload["stale"] = True
                cached_payload["error"] = str(exc)
                return cached_payload

            history_payload = get_history_backed_payload()
            history_payload["stale"] = True
            history_payload["error"] = "Live market feed unavailable. Using the latest bundled market history."
            return history_payload

    cached_payload = get_cached_market_payload()
    if cached_payload["rows"]:
        cached_payload["stale"] = False
        cached_payload["error"] = None
        return cached_payload

    history_payload = get_history_backed_payload()
    history_payload["stale"] = True
    history_payload["error"] = "Showing the latest available bundled market history."
    return history_payload


def filter_rows(rows, crop="", state=""):
    crop_filter = normalize_filter_value(crop)
    state_filter = normalize_filter_value(state)

    filtered_rows = rows
    if crop_filter:
        filtered_rows = [row for row in filtered_rows if normalize_filter_value(row.get("crop")) == crop_filter]
    if state_filter:
        filtered_rows = [row for row in filtered_rows if normalize_filter_value(row.get("state")) == state_filter]
    return filtered_rows


def deduplicate_market_rows(rows):
    latest_rows = {}
    for row in rows:
        key = "|".join([
            normalize_filter_value(row.get("crop")),
            normalize_filter_value(row.get("state")),
            normalize_filter_value(row.get("district")),
            normalize_filter_value(row.get("market")),
        ])
        current = latest_rows.get(key)
        candidate_key = (normalize_text(row.get("date")), normalize_text(row.get("updatedAt")))
        current_key = (
            normalize_text(current.get("date")),
            normalize_text(current.get("updatedAt")),
        ) if current else ("", "")
        if current is None or candidate_key >= current_key:
            latest_rows[key] = row
    return list(latest_rows.values())


def enrich_rows_with_coordinates(rows, user_lat=None, user_lon=None):
    geocoded_rows = []
    for row in rows:
        district = normalize_text(row.get("district"), row.get("market", ""))
        state = normalize_text(row.get("state"), "India")
        coordinates = get_cached_coordinates(district, state)
        if not coordinates:
            continue

        latitude, longitude = apply_market_jitter(
            coordinates["latitude"],
            coordinates["longitude"],
            row,
        )

        market_row = {
            "id": row["id"],
            "crop": row["crop"],
            "state": row["state"],
            "district": row.get("district", ""),
            "market": row["market"],
            "marketName": row["market"],
            "latitude": latitude,
            "longitude": longitude,
            "price": row["price"],
            "unit": row.get("unit", "Rs/qtl"),
            "changePercent": row.get("changePercent", 0.0),
            "trend": normalize_text(row.get("trend"), "Stable").lower(),
            "lastUpdated": row.get("updatedAt", ""),
            "date": row.get("date", ""),
            "sourceProvider": row.get("sourceProvider", ""),
        }
        if user_lat is not None and user_lon is not None:
            market_row["distanceKm"] = haversine_distance(
                user_lat,
                user_lon,
                market_row["latitude"],
                market_row["longitude"],
            )
        geocoded_rows.append(market_row)

    geocoded_rows.sort(key=lambda item: item["price"], reverse=True)
    return geocoded_rows


def apply_price_band(markets):
    if not markets:
        return markets

    prices = sorted(market["price"] for market in markets)
    low_index = max(0, int(len(prices) * 0.33) - 1)
    high_index = min(len(prices) - 1, int(len(prices) * 0.66))
    low_threshold = prices[low_index]
    high_threshold = prices[high_index]

    for market in markets:
        if market["price"] >= high_threshold:
            market["priceBand"] = "high"
        elif market["price"] <= low_threshold:
            market["priceBand"] = "low"
        else:
            market["priceBand"] = "average"

    return markets


def build_summary(markets):
    if not markets:
        return {
            "marketCount": 0,
            "averagePrice": 0,
            "highestPrice": 0,
            "lowestPrice": 0,
        }

    prices = [market["price"] for market in markets]
    return {
        "marketCount": len(markets),
        "averagePrice": round(sum(prices) / len(prices)),
        "highestPrice": max(prices),
        "lowestPrice": min(prices),
    }


def build_insights(markets, user_lat=None, user_lon=None):
    best_market = markets[0] if markets else None
    nearest_market = None
    nearest_best_market = None

    if markets and user_lat is not None and user_lon is not None:
        nearest_market = min(markets, key=lambda item: item.get("distanceKm", float("inf")))
        top_slice = markets[: min(5, len(markets))]
        nearest_best_market = min(top_slice, key=lambda item: item.get("distanceKm", float("inf")))

    highlight_id = None
    if nearest_best_market:
        highlight_id = nearest_best_market["id"]
    elif best_market:
        highlight_id = best_market["id"]

    if best_market:
        best_market["isBestMarket"] = True
    if nearest_market:
        nearest_market["isNearestMarket"] = True
    if nearest_best_market:
        nearest_best_market["isHighlighted"] = True
    elif best_market:
        best_market["isHighlighted"] = True

    return {
        "bestMarket": best_market,
        "nearestMarket": nearest_market,
        "nearestBestMarket": nearest_best_market,
        "highlightMarketId": highlight_id,
        "summary": build_summary(markets),
    }


def get_market_map_payload(crop="", state="", user_lat=None, user_lon=None, refresh_live=False):
    source_payload = get_source_market_payload(refresh_live=refresh_live)
    filtered_rows = filter_rows(source_payload.get("rows", []), crop=crop, state=state)
    unique_rows = deduplicate_market_rows(filtered_rows)
    unique_rows.sort(key=lambda row: row.get("price", 0), reverse=True)
    unique_rows = unique_rows[:MAX_MARKETS_PER_RESPONSE]
    prime_coordinates(unique_rows)
    markets = enrich_rows_with_coordinates(unique_rows, user_lat=user_lat, user_lon=user_lon)
    markets = apply_price_band(markets)
    insights = build_insights(markets, user_lat=user_lat, user_lon=user_lon)

    return {
        "markets": markets,
        "insights": insights,
        "availableFilters": {
            "crops": sorted({row["crop"] for row in source_payload.get("rows", [])}),
            "states": sorted({row["state"] for row in source_payload.get("rows", [])}),
        },
        "userLocation": (
            {"latitude": user_lat, "longitude": user_lon}
            if user_lat is not None and user_lon is not None
            else None
        ),
        "mapCenter": (
            {
                "latitude": markets[0]["latitude"],
                "longitude": markets[0]["longitude"],
            }
            if markets
            else INDIA_DEFAULT_CENTER
        ),
        "lastUpdated": source_payload.get("lastUpdated", ""),
        "stale": source_payload.get("stale", False),
        "error": source_payload.get("error"),
        "source": source_payload.get("source", {}),
    }
