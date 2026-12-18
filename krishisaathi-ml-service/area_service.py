import requests
from fastapi import APIRouter, Query
from typing import Optional

router = APIRouter()

# Regional Agricultural & Disease Risk Profiles
REGIONAL_ADVISORY_DB = {
    "Gorakhpur": {
        "state": "Uttar Pradesh",
        "agro_zone": "North Eastern Plain Zone (Purvanchal)",
        "primary_crops": ["Potato", "Tomato", "Paddy", "Wheat"],
        "risk_level": "High",
        "active_alert": "Morning fog & high humidity alert: High risk of Late Blight in Potato & Tomato crops.",
        "preventive_action": "Ensure proper field drainage and apply preventive Mancozeb 75% WP spray."
    },
    "Lucknow": {
        "state": "Uttar Pradesh",
        "agro_zone": "Central Plain Zone (Awadh)",
        "primary_crops": ["Potato", "Tomato", "Capsicum", "Mango"],
        "risk_level": "Moderate",
        "active_alert": "Cool night temperatures favoring Early Blight & Leaf Curl vectors in Solanaceae crops.",
        "preventive_action": "Monitor lower leaves for concentric spots and install yellow sticky traps."
    },
    "Varanasi": {
        "state": "Uttar Pradesh",
        "agro_zone": "Eastern Plain Zone",
        "primary_crops": ["Tomato", "Potato", "Brinjal", "Chilli"],
        "risk_level": "Moderate",
        "active_alert": "Moderate dew accumulation: Watch out for Bacterial Spot and Septoria Leaf Spot.",
        "preventive_action": "Avoid overhead irrigation late in the evening."
    },
    "Nashik": {
        "state": "Maharashtra",
        "agro_zone": "Western Maharashtra Scarcity Zone",
        "primary_crops": ["Tomato", "Onion", "Grapes"],
        "risk_level": "High",
        "active_alert": "Fluctuating day-night temperatures increasing Tomato Early Blight & Spider Mite activity.",
        "preventive_action": "Inspect undersides of leaves and maintain balanced potash nutrition."
    },
    "Pune": {
        "state": "Maharashtra",
        "agro_zone": "Western Maharashtra Plain Zone",
        "primary_crops": ["Capsicum", "Tomato", "Potato"],
        "risk_level": "Low",
        "active_alert": "Favorable dry conditions for Bell Pepper & Tomato cultivation.",
        "preventive_action": "Continue standard drip irrigation and routine foliar checks."
    }
}

DEFAULT_ADVISORY = {
    "state": "India",
    "agro_zone": "General Agricultural Zone",
    "primary_crops": ["Potato", "Tomato", "Bell Pepper"],
    "risk_level": "Low",
    "active_alert": "Standard seasonal monitoring active. Scan leaves regularly for early fungal spots.",
    "preventive_action": "Use disease-free seeds and maintain proper plant spacing for airflow."
}


@router.get("/api/detect-location")
def detect_location_from_coords(
    lat: float = Query(..., description="Latitude"),
    lon: float = Query(..., description="Longitude")
):
    """Reverse geocodes GPS coordinates to District & State using OpenStreetMap (No API key needed)."""
    try:
        url = "https://nominatim.openstreetmap.org/reverse"
        params = {"lat": lat, "lon": lon, "format": "json"}
        headers = {"User-Agent": "KrishiSaathi-AgriApp/1.0"}
        res = requests.get(url, params=params, headers=headers, timeout=5)
        data = res.json()

        address = data.get("address", {})
        district = (
            address.get("state_district")
            or address.get("city")
            or address.get("town")
            or address.get("county")
            or "Gorakhpur"
        )
        # Clean common suffixes like " District"
        district = district.replace(" District", "").strip()
        state = address.get("state", "Uttar Pradesh")

        return {
            "status": "success",
            "district": district,
            "state": state,
            "display_name": f"{district}, {state}"
        }
    except Exception as e:
        print(f"⚠️ Reverse geocoding failed: {e}")
        return {
            "status": "fallback",
            "district": "Gorakhpur",
            "state": "Uttar Pradesh",
            "display_name": "Gorakhpur, Uttar Pradesh"
        }


@router.get("/api/area-advisory")
def get_area_advisory(district: str = Query("Gorakhpur", description="District Name")):
    """Returns agro-climatic zone, disease outbreak risk, and localized advice for the selected area."""
    matched_key = None
    for key in REGIONAL_ADVISORY_DB:
        if key.lower() in district.lower() or district.lower() in key.lower():
            matched_key = key
            break

    info = REGIONAL_ADVISORY_DB[matched_key] if matched_key else DEFAULT_ADVISORY

    return {
        "status": "success",
        "district": matched_key or district.title(),
        "state": info["state"],
        "agro_zone": info["agro_zone"],
        "primary_crops": info["primary_crops"],
        "risk_level": info["risk_level"],
        "active_alert": info["active_alert"],
        "preventive_action": info["preventive_action"]
    }