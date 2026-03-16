from flask import Blueprint, jsonify, request
import json
import os

platform_bp = Blueprint("platform", __name__)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FEEDBACK_FILE = os.path.join(BASE_DIR, "feedback_messages.jsonl")

LOCATION_DATA = {
    "amaravati": {
        "name": "Amaravati",
        "state": "Andhra Pradesh",
        "weather": {"rainfall": 68, "humidity": 77, "temperature": 31, "wind": 15},
        "support_tickets": [
            "Paddy nursery preparation advisory shared for river belt villages",
            "Canal release schedule updated for irrigation planning",
            "Soil salinity monitoring requested in low-lying blocks",
        ],
        "prices": {
            "Tomato": {"market": "Mangalagiri Yard", "state": "Andhra Pradesh", "price": 1540, "change": "+3.4%", "trend": "Urban demand supporting daily movement"},
            "Rice": {"market": "Amaravati APMC", "state": "Andhra Pradesh", "price": 3510, "change": "+2.2%", "trend": "Steady procurement and healthy arrivals"},
            "Cotton": {"market": "Guntur Belt", "state": "Andhra Pradesh", "price": 7060, "change": "+0.7%", "trend": "Stable trade with moderate buyer interest"},
            "Maize": {"market": "Amaravati Rural", "state": "Andhra Pradesh", "price": 2260, "change": "+2.8%", "trend": "Feed demand remains active"},
        },
    },
    "vijayawada": {
        "name": "Vijayawada",
        "state": "Andhra Pradesh",
        "weather": {"rainfall": 74, "humidity": 80, "temperature": 32, "wind": 16},
        "support_tickets": [
            "Market-linked tomato dispatch guidance issued for peri-urban growers",
            "Fertilizer stock check requested for delta villages",
            "Pest alert shared for paddy stem borer observations",
        ],
        "prices": {
            "Tomato": {"market": "Vijayawada Market", "state": "Andhra Pradesh", "price": 1600, "change": "+4.2%", "trend": "Strong city demand and moderate arrivals"},
            "Rice": {"market": "Kankipadu", "state": "Andhra Pradesh", "price": 3550, "change": "+2.6%", "trend": "Mill buying supporting prices"},
            "Cotton": {"market": "Nuzvid Zone", "state": "Andhra Pradesh", "price": 6990, "change": "+0.3%", "trend": "Quiet but steady trade"},
            "Maize": {"market": "Vijayawada Rural", "state": "Andhra Pradesh", "price": 2285, "change": "+3.0%", "trend": "Feed buyers remain active"},
        },
    },
    "visakhapatnam": {
        "name": "Visakhapatnam",
        "state": "Andhra Pradesh",
        "weather": {"rainfall": 91, "humidity": 84, "temperature": 30, "wind": 19},
        "support_tickets": [
            "Cyclonic moisture watch shared for coastal vegetable clusters",
            "Drainage advisory issued for lowland paddy fields",
            "Leaf spot scouting reminder sent to horticulture growers",
        ],
        "prices": {
            "Tomato": {"market": "Anakapalle", "state": "Andhra Pradesh", "price": 1495, "change": "+1.8%", "trend": "Supply stable, demand improving slowly"},
            "Rice": {"market": "Visakhapatnam Yard", "state": "Andhra Pradesh", "price": 3580, "change": "+2.9%", "trend": "Steady with port-side trading interest"},
            "Cotton": {"market": "Vizag Hinterland", "state": "Andhra Pradesh", "price": 6940, "change": "-0.4%", "trend": "Limited movement this week"},
            "Maize": {"market": "Anandapuram", "state": "Andhra Pradesh", "price": 2245, "change": "+2.1%", "trend": "Moderate poultry sector demand"},
        },
    },
    "rajahmundry": {
        "name": "Rajahmundry",
        "state": "Andhra Pradesh",
        "weather": {"rainfall": 83, "humidity": 82, "temperature": 31, "wind": 14},
        "support_tickets": [
            "Godavari delta irrigation schedule updated for field teams",
            "Paddy sheath blight early warning issued",
            "Farmer group requested micronutrient recommendation support",
        ],
        "prices": {
            "Tomato": {"market": "Rajahmundry Rythu Bazar", "state": "Andhra Pradesh", "price": 1510, "change": "+2.7%", "trend": "Local retail movement strengthening"},
            "Rice": {"market": "Rajahmundry Grain Market", "state": "Andhra Pradesh", "price": 3605, "change": "+3.1%", "trend": "Strong procurement and trader activity"},
            "Cotton": {"market": "East Godavari Belt", "state": "Andhra Pradesh", "price": 7015, "change": "+0.8%", "trend": "Mild improvement from local demand"},
            "Maize": {"market": "Kadiam", "state": "Andhra Pradesh", "price": 2225, "change": "+1.7%", "trend": "Steady demand from feed buyers"},
        },
    },
    "kadapa": {
        "name": "Kadapa",
        "state": "Andhra Pradesh",
        "weather": {"rainfall": 44, "humidity": 58, "temperature": 34, "wind": 13},
        "support_tickets": [
            "Water budgeting session requested for dryland farmers",
            "Groundnut nutrient management reminders sent",
            "Heat stress mitigation advisory shared for horticulture blocks",
        ],
        "prices": {
            "Tomato": {"market": "Kadapa Yard", "state": "Andhra Pradesh", "price": 1430, "change": "+1.2%", "trend": "Moderate arrivals keeping prices stable"},
            "Rice": {"market": "Kadapa Grain Point", "state": "Andhra Pradesh", "price": 3440, "change": "+1.5%", "trend": "Steady local demand"},
            "Cotton": {"market": "Rayalaseema Cluster", "state": "Andhra Pradesh", "price": 7090, "change": "+0.5%", "trend": "Stable movement across nearby yards"},
            "Maize": {"market": "Kadapa Rural", "state": "Andhra Pradesh", "price": 2190, "change": "+2.4%", "trend": "Feed demand supporting trade"},
        },
    },
    "tirupati": {
        "name": "Tirupati",
        "state": "Andhra Pradesh",
        "weather": {"rainfall": 57, "humidity": 70, "temperature": 33, "wind": 12},
        "support_tickets": [
            "Vegetable growers requested support for disease scouting",
            "Drip irrigation scheduling reminder sent for orchard blocks",
            "Paddy nursery advisory shared for nearby mandals",
        ],
        "prices": {
            "Tomato": {"market": "Tirupati Market", "state": "Andhra Pradesh", "price": 1575, "change": "+3.8%", "trend": "Temple city demand supporting prices"},
            "Rice": {"market": "Renigunta", "state": "Andhra Pradesh", "price": 3470, "change": "+1.9%", "trend": "Steady arrivals and stable milling demand"},
            "Cotton": {"market": "Chittoor Belt", "state": "Andhra Pradesh", "price": 6975, "change": "-0.2%", "trend": "Quiet trading pattern this week"},
            "Maize": {"market": "Tirupati Rural", "state": "Andhra Pradesh", "price": 2215, "change": "+2.3%", "trend": "Poultry demand keeping market firm"},
        },
    },
    "hyderabad": {
        "name": "Hyderabad",
        "state": "Telangana",
        "weather": {"rainfall": 49, "humidity": 63, "temperature": 33, "wind": 15},
        "support_tickets": [
            "Urban-fringe vegetable market advisory updated",
            "Cotton pest alert bulletin queued for field officers",
            "Fertilizer availability check scheduled for neighboring districts",
        ],
        "prices": {
            "Tomato": {"market": "Bowenpally", "state": "Telangana", "price": 1650, "change": "+4.9%", "trend": "City demand remains strong"},
            "Rice": {"market": "Medchal", "state": "Telangana", "price": 3535, "change": "+2.4%", "trend": "Mill purchases supporting market"},
            "Cotton": {"market": "Hyderabad Trade Yard", "state": "Telangana", "price": 7325, "change": "+1.0%", "trend": "Textile demand remains supportive"},
            "Maize": {"market": "Shamshabad", "state": "Telangana", "price": 2300, "change": "+3.2%", "trend": "Consistent feed demand"},
        },
    },
    "warangal": {
        "name": "Warangal",
        "state": "Telangana",
        "weather": {"rainfall": 58, "humidity": 69, "temperature": 32, "wind": 11},
        "support_tickets": [
            "Whitefly alert issued for cotton belt villages",
            "Farm pond recharge planning camp scheduled Friday",
            "Groundnut nutrient deficiency samples under review",
        ],
        "prices": {
            "Tomato": {"market": "Kazipet", "state": "Telangana", "price": 1490, "change": "+2.5%", "trend": "Moderate arrivals, steady wholesale demand"},
            "Rice": {"market": "Warangal APMC", "state": "Telangana", "price": 3520, "change": "+2.8%", "trend": "Mill demand pushing prices upward"},
            "Cotton": {"market": "Warangal", "state": "Telangana", "price": 7280, "change": "-1.4%", "trend": "Mild correction after last week rise"},
            "Maize": {"market": "Jangaon", "state": "Telangana", "price": 2290, "change": "+3.1%", "trend": "Animal feed buyers remain active"},
        },
    },
    "chennai": {
        "name": "Chennai",
        "state": "Tamil Nadu",
        "weather": {"rainfall": 63, "humidity": 78, "temperature": 34, "wind": 21},
        "support_tickets": [
            "Coastal humidity alert shared for horticulture growers",
            "Urban market-linked dispatch planning requested",
            "Vegetable disease scouting notice issued after recent showers",
        ],
        "prices": {
            "Tomato": {"market": "Koyambedu", "state": "Tamil Nadu", "price": 1710, "change": "+5.3%", "trend": "Wholesale demand is strong"},
            "Rice": {"market": "Chengalpattu", "state": "Tamil Nadu", "price": 3495, "change": "+1.7%", "trend": "Stable rice trade with city pull"},
            "Cotton": {"market": "Northern TN Belt", "state": "Tamil Nadu", "price": 7025, "change": "+0.6%", "trend": "Moderate buyer participation"},
            "Maize": {"market": "Tambaram Trade Point", "state": "Tamil Nadu", "price": 2275, "change": "+2.6%", "trend": "Feed demand remains firm"},
        },
    },
    "vellore": {
        "name": "Vellore",
        "state": "Tamil Nadu",
        "weather": {"rainfall": 52, "humidity": 68, "temperature": 33, "wind": 14},
        "support_tickets": [
            "Groundwater conservation advisory shared for dry blocks",
            "Sugarcane nutrient planning request received",
            "Vegetable growers reminded to monitor leaf curl symptoms",
        ],
        "prices": {
            "Tomato": {"market": "Vellore Market", "state": "Tamil Nadu", "price": 1505, "change": "+2.2%", "trend": "Steady arrivals with moderate retail demand"},
            "Rice": {"market": "Katpadi", "state": "Tamil Nadu", "price": 3455, "change": "+1.3%", "trend": "Stable procurement support"},
            "Cotton": {"market": "Vellore Belt", "state": "Tamil Nadu", "price": 6985, "change": "+0.4%", "trend": "Quiet but stable trading"},
            "Maize": {"market": "Gudiyatham", "state": "Tamil Nadu", "price": 2230, "change": "+2.1%", "trend": "Feed buyers showing regular demand"},
        },
    },
}


def normalize_location(value):
    return value.strip().lower()


def build_location_list():
    return [
        {"name": profile["name"], "state": profile["state"]}
        for profile in LOCATION_DATA.values()
    ]


@platform_bp.route("/locations", methods=["GET"])
def get_locations():
    query = normalize_location(request.args.get("q", ""))
    locations = build_location_list()

    if query:
        locations = [
            location for location in locations
            if query in normalize_location(location["name"]) or query in normalize_location(location["state"])
        ]

    return jsonify({"locations": locations})


@platform_bp.route("/dashboard", methods=["GET"])
def get_dashboard_data():
    location = normalize_location(request.args.get("location", "amaravati"))

    if location not in LOCATION_DATA:
        return jsonify({
            "error": "Location not supported yet.",
            "supported_locations": build_location_list(),
        }), 404

    profile = LOCATION_DATA[location]
    return jsonify({
        "location": profile["name"],
        "state": profile["state"],
        "weather": profile["weather"],
        "support_tickets": profile["support_tickets"],
        "prices": profile["prices"],
    })


@platform_bp.route("/fertilizer-suggestion", methods=["POST"])
def fertilizer_suggestion():
    data = request.get_json() or {}
    crop = data.get("crop", "Crop")
    stage = data.get("stage", "Vegetative")
    nitrogen_status = data.get("nitrogenStatus", "Medium")
    moisture = data.get("moisture", "Adequate")
    location = data.get("location", "your field")

    advice = (
        f"For {crop} in {location} at {stage.lower()} stage with "
        f"{nitrogen_status.lower()} nitrogen and {moisture.lower()} moisture, "
        "prefer split nutrient application, avoid over-application before heavy rain, "
        "and align top dressing with the next irrigation or stable moisture window."
    )

    return jsonify({"suggestion": advice})


@platform_bp.route("/yield-management", methods=["POST"])
def yield_management():
    data = request.get_json() or {}

    try:
        area = float(data.get("area", 0))
        last_yield = float(data.get("lastYield", 0))
        target_growth = float(data.get("targetGrowth", 0))
    except ValueError:
        return jsonify({"error": "Area, lastYield, and targetGrowth must be numeric."}), 400

    projected_yield = area * last_yield * (1 + target_growth / 100)
    return jsonify({
        "projectedYield": round(projected_yield, 1),
        "summary": (
            f"With {area} acres, a baseline of {last_yield} qtl/acre, and "
            f"{target_growth}% target growth, the projected seasonal output is "
            f"{round(projected_yield, 1)} quintals."
        ),
    })


@platform_bp.route("/feedback", methods=["POST"])
def submit_feedback():
    data = request.get_json() or {}
    name = data.get("name", "").strip()
    email = data.get("email", "").strip()
    message = data.get("message", "").strip()

    if not name or not email or not message:
        return jsonify({"error": "Name, email, and message are required."}), 400

    with open(FEEDBACK_FILE, "a", encoding="utf-8") as feedback_file:
        feedback_file.write(json.dumps({
            "name": name,
            "email": email,
            "message": message,
        }) + "\n")

    return jsonify({"message": "Feedback submitted successfully."})
