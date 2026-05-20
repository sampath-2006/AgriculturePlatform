from datetime import datetime, timedelta, timezone
import json
import logging
import threading
from config import settings
from utils.http_client import HTTP_SESSION
from werkzeug.exceptions import BadGateway, ServiceUnavailable

logger = logging.getLogger("fieldscholar.market")

_cache_lock = threading.Lock()
_cache = {
    "rows": [],
    "lastUpdated": "",
    "previousRowsByKey": {},
    "history": [],
    "sourceProvider": "",
}

def slugify(value):
    return "".join(character.lower() if character.isalnum() else "-" for character in value).strip("-")


def normalize_text(value, fallback="Unknown"):
    if value is None:
        return fallback

    text = str(value).strip()
    return text or fallback


def first_present(record, keys, fallback=None):
    for key in keys:
        value = record.get(key)
        if value not in (None, ""):
            return value
    return fallback


def parse_price(value):
    if value in (None, ""):
        return 0

    if isinstance(value, (int, float)):
        return int(round(float(value)))

    cleaned = "".join(character for character in str(value) if character.isdigit() or character in ".-")
    if not cleaned:
        return 0

    return int(round(float(cleaned)))


def normalize_date(value):
    if not value:
        return datetime.now(timezone.utc).date().isoformat()

    text = str(value).strip()

    for fmt in ("%d/%m/%Y", "%Y-%m-%d", "%d-%m-%Y", "%d/%m/%y"):
        try:
            return datetime.strptime(text, fmt).date().isoformat()
        except ValueError:
            continue

    return text


def parse_iso_datetime(value):
    if not value:
        return None

    try:
        return datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except ValueError:
        return None


def get_provider_name():
    return settings.AGMARKNET_PROVIDER


def get_provider_url():
    return settings.MARKET_DATA_API_URL


def get_api_key():
    return settings.AGMARKNET_API_KEY


def load_history_entries():
    if not settings.MARKET_HISTORY_FILE.exists():
        return []

    try:
        with open(settings.MARKET_HISTORY_FILE, "r", encoding="utf-8") as file_obj:
            entries = json.load(file_obj)
            if not isinstance(entries, list):
                return []
            return [
                entry
                for entry in entries
                if entry.get("sourceProvider") in {"agmarknet_ogd", "agmarknet", "data_gov_in"}
            ]
    except Exception:
        return []


def persist_history_entries(entries):
    trimmed_entries = entries[-settings.MAX_HISTORY_POINTS:]
    with open(settings.MARKET_HISTORY_FILE, "w", encoding="utf-8") as file_obj:
        json.dump(trimmed_entries, file_obj, ensure_ascii=False, indent=2)


def build_history_key(row):
    return "|".join([
        row["crop"].lower(),
        row["state"].lower(),
        row["district"].lower(),
        row["market"].lower(),
        row["date"],
        row["updatedAt"],
    ])


def update_history(rows):
    if not rows:
        return

    with _cache_lock:
        current_history = list(_cache.get("history") or load_history_entries())

    existing_keys = {entry["historyKey"] for entry in current_history if entry.get("historyKey")}
    new_entries = []

    for row in rows:
        history_key = build_history_key(row)
        if history_key in existing_keys:
            continue

        new_entries.append({
            "historyKey": history_key,
            "crop": row["crop"],
            "state": row["state"],
            "district": row["district"],
            "market": row["market"],
            "price": row["price"],
            "unit": row["unit"],
            "date": row["date"],
            "updatedAt": row["updatedAt"],
            "sourceProvider": row.get("sourceProvider", ""),
        })
        existing_keys.add(history_key)

    if not new_entries:
        return

    current_history.extend(new_entries)
    current_history.sort(key=lambda item: (item.get("date", ""), item.get("updatedAt", "")))
    trimmed_history = current_history[-settings.MAX_HISTORY_POINTS:]

    with _cache_lock:
        _cache["history"] = trimmed_history

    persist_history_entries(trimmed_history)


def get_history_entries():
    with _cache_lock:
        if _cache.get("history"):
            return [
                entry
                for entry in _cache["history"]
                if entry.get("sourceProvider") in {"agmarknet_ogd", "agmarknet", "data_gov_in"}
            ]

    entries = load_history_entries()
    with _cache_lock:
        _cache["history"] = entries
    return list(entries)


def build_rows_from_history(entries):
    if not entries:
        return []

    latest_by_market = {}
    for entry in entries:
        market_key = "|".join([
            str(entry.get("crop", "")).lower(),
            str(entry.get("state", "")).lower(),
            str(entry.get("district", "")).lower(),
            str(entry.get("market", "")).lower(),
        ])
        current = latest_by_market.get(market_key)
        candidate_key = (entry.get("date", ""), entry.get("updatedAt", ""))
        current_key = (current.get("date", ""), current.get("updatedAt", "")) if current else ("", "")
        if current is None or candidate_key >= current_key:
            latest_by_market[market_key] = entry

    ordered_entries = sorted(
        latest_by_market.values(),
        key=lambda item: (item.get("date", ""), item.get("updatedAt", ""), item.get("crop", "")),
    )

    rows = []
    for entry in ordered_entries:
        row = {
            "crop": normalize_text(entry.get("crop")),
            "state": normalize_text(entry.get("state")),
            "district": normalize_text(entry.get("district")),
            "market": normalize_text(entry.get("market")),
            "price": parse_price(entry.get("price")),
            "unit": normalize_text(entry.get("unit"), "Rs/qtl"),
            "date": normalize_date(entry.get("date")),
            "updatedAt": entry.get("updatedAt") or datetime.now(timezone.utc).isoformat(),
            "sourceProvider": entry.get("sourceProvider", "agmarknet_ogd"),
        }
        row["id"] = slugify(
            f"{row['crop']}-{row['state']}-{row['district']}-{row['market']}-{row['date']}"
        )
        row["changePercent"] = 0.0
        row["change"] = "+0.0%"
        row["trend"] = "Stable"
        rows.append(row)

    return rows


def get_history_backed_payload():
    entries = get_history_entries()
    rows = build_rows_from_history(entries)
    if not rows:
        return get_cached_market_payload()

    last_updated = max((row["updatedAt"] for row in rows), default="")
    return {
        "rows": rows,
        "lastUpdated": last_updated,
        "refreshIntervalSeconds": 8,
        "transport": {
            "mode": "polling",
            "websocketSupported": False,
            "websocketUrl": None,
        },
        "source": {
            "provider": "history_fallback",
            "apiUrl": str(settings.MARKET_HISTORY_FILE),
        },
    }


def parse_selected_markets(markets):
    if not markets:
        return []

    return [value.strip().lower() for value in str(markets).split(",") if value.strip()]


def filter_history_entries(entries, crop="", states="", markets="", start_date="", end_date=""):
    crop_filter = str(crop).strip().lower()
    state_filter = str(states).strip().lower()
    market_filters = parse_selected_markets(markets)

    filtered = []
    for entry in entries:
        if crop_filter and entry["crop"].strip().lower() != crop_filter:
            continue
        if state_filter and entry["state"].strip().lower() != state_filter:
            continue
        market_label = f"{entry['market']} ({entry['district']})".strip().lower()
        if market_filters and market_label not in market_filters and entry["market"].strip().lower() not in market_filters:
            continue
        if start_date and entry["date"] < start_date:
            continue
        if end_date and entry["date"] > end_date:
            continue
        filtered.append(entry)

    filtered.sort(key=lambda item: (item["date"], item["updatedAt"]))
    return filtered


def build_time_series(entries):
    grouped = {}
    for entry in entries:
        grouped.setdefault(entry["date"], []).append(entry["price"])

    time_series = []
    for date, prices in sorted(grouped.items()):
        average_price = round(sum(prices) / len(prices))
        time_series.append({
            "date": date,
            "price": average_price,
            "sampleCount": len(prices),
        })

    return time_series


def build_market_comparison(entries):
    grouped = {}
    for entry in entries:
        market_key = f"{entry['market']} ({entry['district']})"
        grouped.setdefault(market_key, {
            "market": entry["market"],
            "district": entry["district"],
            "state": entry["state"],
            "prices": [],
            "latestDate": "",
        })
        grouped[market_key]["prices"].append(entry["price"])
        grouped[market_key]["latestDate"] = max(grouped[market_key]["latestDate"], entry["date"])

    comparison = []
    for market_key, item in grouped.items():
        average_price = round(sum(item["prices"]) / len(item["prices"]))
        comparison.append({
            "marketLabel": market_key,
            "market": item["market"],
            "district": item["district"],
            "state": item["state"],
            "averagePrice": average_price,
            "sampleCount": len(item["prices"]),
            "latestDate": item["latestDate"],
        })

    comparison.sort(key=lambda item: item["averagePrice"])
    return comparison


def build_history_insights(time_series, market_comparison):
    if not time_series:
        return {
            "bestTimeToSell": "More history is needed before a selling window can be suggested.",
            "trendSignal": "No clear trend yet",
            "actionSuggestion": "Keep refreshing prices so the comparison view can build a stronger history.",
            "highestPriceMarketToday": market_comparison[-1]["marketLabel"] if market_comparison else "",
        }

    prices = [point["price"] for point in time_series]
    start_price = prices[0]
    end_price = prices[-1]
    percent_change = round(((end_price - start_price) / start_price) * 100, 1) if start_price else 0.0

    if percent_change > 2:
        action_suggestion = "Prices are improving. It may be a good time to sell if stocks are ready."
        trend_signal = "Price increasing trend detected"
    elif percent_change < -2:
        action_suggestion = "Prices are softer than the start of the period. Holding may be better if storage is available."
        trend_signal = "Price easing trend detected"
    else:
        action_suggestion = "Prices are relatively steady. Watch nearby markets before deciding."
        trend_signal = "Price movement is stable"

    best_time_to_sell = (
        f"Best recent selling point was around {time_series[prices.index(max(prices))]['date']}."
    )

    return {
        "bestTimeToSell": best_time_to_sell,
        "trendSignal": trend_signal,
        "actionSuggestion": action_suggestion,
        "highestPriceMarketToday": market_comparison[-1]["marketLabel"] if market_comparison else "",
    }


def get_market_history_payload(crop="", states="", markets="", start_date="", end_date=""):
    get_live_market_payload()
    entries = get_history_entries()
    filtered_entries = filter_history_entries(
        entries,
        crop=crop,
        states=states,
        markets=markets,
        start_date=start_date,
        end_date=end_date,
    )
    time_series = build_time_series(filtered_entries)
    market_comparison = build_market_comparison(filtered_entries)

    average_price = round(sum(point["price"] for point in time_series) / len(time_series)) if time_series else 0
    highest_price = max((point["price"] for point in time_series), default=0)
    lowest_price = min((point["price"] for point in time_series), default=0)
    percent_change = (
        round(((time_series[-1]["price"] - time_series[0]["price"]) / time_series[0]["price"]) * 100, 1)
        if len(time_series) > 1 and time_series[0]["price"]
        else 0.0
    )

    return {
        "timeSeries": time_series,
        "marketComparison": market_comparison,
        "summary": {
            "averagePrice": average_price,
            "highestPrice": highest_price,
            "lowestPrice": lowest_price,
            "percentChange": percent_change,
        },
        "insights": build_history_insights(time_series, market_comparison),
        "lastUpdated": _cache.get("lastUpdated") or datetime.now(timezone.utc).isoformat(),
        "availableMarkets": sorted({f"{entry['market']} ({entry['district']})" for entry in entries}),
        "availableStates": sorted({entry["state"] for entry in entries}),
        "availableCrops": sorted({entry["crop"] for entry in entries}),
    }


def build_request_params():
    provider_name = get_provider_name()

    if provider_name in {"agmarknet", "agmarknet_ogd", "data_gov_in"}:
        api_key = get_api_key()
        if not api_key:
            raise ServiceUnavailable(
            "AGMARKNET market feed is not configured. Set AGMARKNET_API_KEY or AGMARKNET_RESOURCE_ID."
        )

        return {
            "api-key": api_key,
            "format": "json",
            "limit": settings.MARKET_DATA_LIMIT,
        }

    return {}


def fetch_provider_payload():
    response = HTTP_SESSION.get(
        get_provider_url(),
        params=build_request_params(),
        timeout=settings.REQUEST_TIMEOUT_SECONDS,
    )

    if response.status_code == 401 or response.status_code == 403:
        raise ServiceUnavailable("Market data provider rejected the configured API credentials.")

    response.raise_for_status()

    try:
        return response.json()
    except ValueError as exc:
        raise BadGateway("Market data provider returned an invalid JSON payload.") from exc


def build_row_key(row):
    return "|".join([
        row["crop"].lower(),
        row["state"].lower(),
        row["district"].lower(),
        row["market"].lower(),
        row["date"],
    ])


def compute_change(current_price, previous_price):
    if not previous_price:
        return 0.0, "Stable"

    change_percent = round(((current_price - previous_price) / previous_price) * 100, 1)

    if change_percent > 0.5:
        return change_percent, "Rising"
    if change_percent < -0.5:
        return change_percent, "Falling"
    return change_percent, "Stable"


def normalize_provider_record(record, previous_rows_by_key, fetched_at):
    provider_name = get_provider_name()
    crop = normalize_text(first_present(record, ["commodity", "Commodity", "commodity_name", "crop", "Crop"]))
    state = normalize_text(first_present(record, ["state", "State"]))
    district = normalize_text(first_present(record, ["district", "District"]))
    market = normalize_text(first_present(record, ["market", "Market", "market_name", "market", "mandi"]))
    date = normalize_date(first_present(record, ["arrival_date", "Arrival_Date", "reported_date", "date", "Date"]))
    price = parse_price(first_present(record, ["modal_price", "Modal_Price", "modalprice", "price", "Price"]))
    unit = normalize_text(first_present(record, ["unit", "Unit"], "Rs/qtl"), "Rs/qtl")

    row = {
        "crop": crop,
        "state": state,
        "district": district,
        "market": market,
        "price": price,
        "unit": unit,
        "date": date,
        "updatedAt": fetched_at,
        "sourceProvider": "agmarknet_ogd" if provider_name in {"agmarknet", "agmarknet_ogd", "data_gov_in"} else provider_name,
    }

    row_key = build_row_key(row)
    previous_row = previous_rows_by_key.get(row_key)
    previous_price = previous_row["price"] if previous_row else 0
    change_percent, trend = compute_change(price, previous_price)

    row["id"] = slugify(f"{crop}-{state}-{district}-{market}-{date}")
    row["changePercent"] = change_percent
    row["change"] = f"{change_percent:+.1f}%"
    row["trend"] = trend

    return row


def normalize_provider_payload(payload):
    records = payload.get("records") or payload.get("data") or payload.get("rows") or []
    fetched_at = datetime.now(timezone.utc).isoformat()

    with _cache_lock:
        previous_rows_by_key = dict(_cache["previousRowsByKey"])

    rows = [
        normalize_provider_record(record, previous_rows_by_key, fetched_at)
        for record in records
    ]
    rows = [row for row in rows if row["price"] > 0 and row["crop"] != "Unknown"]

    rows_by_key = {build_row_key(row): row for row in rows}

    with _cache_lock:
        _cache["rows"] = rows
        _cache["lastUpdated"] = fetched_at
        _cache["previousRowsByKey"] = rows_by_key
        _cache["sourceProvider"] = "agmarknet_ogd" if get_provider_name() in {"agmarknet", "agmarknet_ogd", "data_gov_in"} else get_provider_name()

    update_history(rows)

    return {
        "rows": rows,
        "lastUpdated": fetched_at,
        "refreshIntervalSeconds": 8,
        "transport": {
            "mode": "polling",
            "websocketSupported": False,
            "websocketUrl": None,
        },
        "source": {
            "provider": "agmarknet_ogd" if get_provider_name() in {"agmarknet", "agmarknet_ogd", "data_gov_in"} else get_provider_name(),
            "apiUrl": get_provider_url(),
        },
    }


def get_cached_market_payload():
    with _cache_lock:
        rows = list(_cache["rows"])
        last_updated = _cache["lastUpdated"]
        source_provider = _cache.get("sourceProvider") or get_provider_name()

    return {
        "rows": rows,
        "lastUpdated": last_updated,
        "refreshIntervalSeconds": 8,
        "transport": {
            "mode": "polling",
            "websocketSupported": False,
            "websocketUrl": None,
        },
        "source": {
            "provider": "agmarknet_ogd" if source_provider in {"agmarknet", "agmarknet_ogd", "data_gov_in"} else source_provider,
            "apiUrl": get_provider_url(),
        },
    }


def get_live_market_payload():
    try:
        payload = fetch_provider_payload()
        normalized_payload = normalize_provider_payload(payload)
        if not normalized_payload["rows"]:
            raise ServiceUnavailable("AGMARKNET did not return any market rows for the current request.")
        return normalized_payload
    except Exception:
        logger.exception("Market provider request failed")
        raise
