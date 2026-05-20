from datetime import datetime, timezone
from flask import Blueprint, request
from config import settings
from utils.api_response import error_response, success_response
from utils.http_client import HTTP_SESSION
from utils.validation import float_in_range

weather_bp = Blueprint("weather", __name__)


def get_field_alert(current_weather):
    humidity = current_weather["humidity"]
    rainfall = current_weather["rainfall"]
    wind_speed = current_weather["windSpeed"]
    temperature = current_weather["temperature"]

    if humidity >= 85 and rainfall >= 20:
        return {
            "label": "High disease risk",
            "tone": "rose",
            "detail": "High humidity with meaningful rainfall increases fungal and bacterial field pressure.",
        }

    if wind_speed >= 22 or temperature >= 37:
        return {
            "label": "Stress watch",
            "tone": "amber",
            "detail": "Heat or strong wind may stress crops and reduce spray effectiveness.",
        }

    return {
        "label": "Stable field conditions",
        "tone": "emerald",
        "detail": "Conditions are relatively stable for regular scouting and planned field work.",
    }


def get_spray_window(current_weather):
    if current_weather["rainfall"] >= 15 or current_weather["windSpeed"] >= 20:
        return {
            "label": "Avoid spray today",
            "detail": "Rainfall or strong wind may wash off or drift the spray application.",
        }

    if current_weather["humidity"] >= 88:
        return {
            "label": "Short morning window",
            "detail": "High humidity narrows the useful spray window. Prefer early and well-ventilated timing.",
        }

    return {
        "label": "Favorable spray window",
        "detail": "Conditions are suitable for a planned spray operation with routine precautions.",
    }


def get_weather_recommendations(current_weather):
    irrigation_advice = (
        "Delay irrigation and monitor field drainage before the next watering cycle."
        if current_weather["rainfall"] >= 20
        else "Use light and timely irrigation to reduce crop stress during hot periods."
        if current_weather["temperature"] >= 35
        else "Maintain the regular irrigation schedule with soil-moisture checks."
    )

    spray_advice = (
        "Avoid chemical spray applications until wind and rainfall conditions improve."
        if current_weather["windSpeed"] >= 20 or current_weather["rainfall"] >= 15
        else "Plan spray operations in the early morning while temperature and drift risk remain lower."
    )

    crop_care_alert = (
        "Increase leaf scouting frequency because humidity is favorable for foliar disease spread."
        if current_weather["humidity"] >= 85
        else "Continue preventive scouting and maintain balanced crop nutrition."
    )

    return {
        "irrigationAdvice": irrigation_advice,
        "sprayAdvice": spray_advice,
        "cropCareAlert": crop_care_alert,
    }


def fetch_json(url, params):
    response = HTTP_SESSION.get(url, params=params, timeout=settings.REQUEST_TIMEOUT_SECONDS)
    response.raise_for_status()
    return response.json()


def geocode_city(city_name):
    payload = fetch_json(
        settings.OPEN_METEO_GEOCODING_URL,
        {
            "name": city_name,
            "count": 1,
            "language": "en",
            "format": "json",
        },
    )

    results = payload.get("results") or []
    if not results:
        raise ValueError("City not found. Please enter a valid city name.")

    result = results[0]
    return {
        "locationName": result.get("name", city_name),
        "state": result.get("admin1") or result.get("country", "Unknown"),
        "latitude": result["latitude"],
        "longitude": result["longitude"],
    }


def reverse_geocode_coordinates(latitude, longitude):
    """Reverse geocode coordinates to get city and state name."""
    try:
        payload = fetch_json(
            settings.OPEN_METEO_GEOCODING_URL,
            {
                "latitude": latitude,
                "longitude": longitude,
                "language": "en",
            },
        )

        results = payload.get("results") or []
        if results:
            result = results[0]
            location_name = result.get("name", "Unknown Location")
            state = result.get("admin1") or result.get("country", "Unknown")
            return location_name, state
        
        return "Unknown Location", "Unknown"
    except Exception:
        return "Unknown Location", "Unknown"


def fetch_weather(latitude, longitude):
    payload = fetch_json(
        settings.OPEN_METEO_FORECAST_URL,
        {
            "latitude": latitude,
            "longitude": longitude,
            "current": "temperature_2m,relative_humidity_2m,wind_speed_10m",
            "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max",
            "timezone": "auto",
            "forecast_days": 5,
        },
    )

    current = payload.get("current", {})
    daily = payload.get("daily", {})
    dates = daily.get("time", [])
    max_temps = daily.get("temperature_2m_max", [])
    min_temps = daily.get("temperature_2m_min", [])
    rainfalls = daily.get("precipitation_sum", [])
    max_winds = daily.get("wind_speed_10m_max", [])

    current_rainfall = round(float(rainfalls[0]), 1) if rainfalls else 0.0
    current_weather = {
        "temperature": round(float(current.get("temperature_2m", 0))),
        "humidity": round(float(current.get("relative_humidity_2m", 0))),
        "rainfall": current_rainfall,
        "windSpeed": round(float(current.get("wind_speed_10m", 0))),
    }

    forecast = []
    day_labels = ["Today", "Tomorrow", "Day 3", "Day 4", "Day 5"]
    for index, forecast_date in enumerate(dates[:5]):
        high = float(max_temps[index]) if index < len(max_temps) else 0
        low = float(min_temps[index]) if index < len(min_temps) else 0
        avg_temp = round((high + low) / 2) if high or low else current_weather["temperature"]
        forecast.append({
            "day": day_labels[index] if index < len(day_labels) else forecast_date,
            "temperature": avg_temp,
            "humidity": current_weather["humidity"],
            "rainfall": round(float(rainfalls[index]), 1) if index < len(rainfalls) else 0,
            "windSpeed": round(float(max_winds[index])) if index < len(max_winds) else current_weather["windSpeed"],
        })

    return {
        "current": current_weather,
        "forecast": forecast,
    }


def build_weather_response(location_name, state, latitude, longitude, weather_payload):
    current_weather = weather_payload["current"]
    return {
        "locationName": location_name,
        "state": state,
        "latitude": latitude,
        "longitude": longitude,
        "current": current_weather,
        "forecast": weather_payload["forecast"],
        "fieldAlert": get_field_alert(current_weather),
        "sprayWindow": get_spray_window(current_weather),
        "recommendations": get_weather_recommendations(current_weather),
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "source": "open-meteo",
    }


@weather_bp.route("", methods=["GET"])
@weather_bp.route("/", methods=["GET"])
def get_weather():
    city = request.args.get("city", "").strip()
    lat = request.args.get("lat", "").strip()
    lon = request.args.get("lon", "").strip()

    try:
        if city:
            location = geocode_city(city)
            weather_payload = fetch_weather(location["latitude"], location["longitude"])
            return success_response(build_weather_response(
                location["locationName"],
                location["state"],
                location["latitude"],
                location["longitude"],
                weather_payload,
            ), status=200)

        if lat and lon:
            latitude = float_in_range(lat, "Latitude", minimum=-90, maximum=90)
            longitude = float_in_range(lon, "Longitude", minimum=-180, maximum=180)
            weather_payload = fetch_weather(latitude, longitude)
            location_name, state = reverse_geocode_coordinates(latitude, longitude)
            return success_response(build_weather_response(
                location_name,
                state,
                latitude,
                longitude,
                weather_payload,
            ), status=200)

        return success_response({
            "message": "Weather API working",
            "usage": [
                "/api/weather?city=Hyderabad",
                "/api/weather?lat=17.385&lon=78.4867",
            ],
        })
    except ValueError as exc:
        return error_response(str(exc), status=400, code="invalid_weather_request")
    except Exception:
        return error_response(
            "Unable to reach the weather provider right now. Please try again in a moment.",
            status=502,
            code="weather_provider_unavailable",
        )
