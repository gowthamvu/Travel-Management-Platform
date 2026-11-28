"""Protected demo admin CRUD endpoints for managing JSON sample catalog data."""

from flask import Blueprint, request
from utils.json_store import read_json_file, write_json_file
from utils.responses import error_response, success_response
from utils.validators import (
    slugify_id,
    validate_destination_payload,
    validate_hotel_payload,
)

admin_bp = Blueprint("admin", __name__)
DEMO_ADMIN_TOKEN = "tourmate-demo-admin"


def _require_demo_admin():
    token = request.headers.get("X-Admin-Demo-Auth", "").strip()
    if token != DEMO_ADMIN_TOKEN:
        return error_response(
            "Unauthorized: Demo Admin credentials required (X-Admin-Demo-Auth header).",
            401,
        )
    return None


@admin_bp.post("/api/admin/destinations")
def add_destination():
    auth_err = _require_demo_admin()
    if auth_err:
        return auth_err

    payload = request.get_json(silent=True)
    is_valid, errors = validate_destination_payload(payload)
    if not is_valid:
        return error_response("Destination validation failed.", 400, details=errors)

    destinations = read_json_file("destinations.json")
    new_id = slugify_id(payload.get("id") or payload["name"])
    if any(d.get("id") == new_id for d in destinations):
        return error_response(f"Destination with ID '{new_id}' already exists.", 409)

    record = {
        "id": new_id,
        "name": str(payload["name"]).strip(),
        "city": str(payload["city"]).strip(),
        "state": str(payload["state"]).strip(),
        "category": str(payload["category"]).strip(),
        "description": str(payload["description"]).strip(),
        "image": str(payload.get("image") or "").strip(),
        "lat": float(payload.get("lat") or 12.9716),
        "lng": float(payload.get("lng") or 77.5946),
        "rating": float(payload.get("rating") or 4.5),
        "reviewsCount": int(payload.get("reviewsCount") or 0),
        "bestSeason": str(payload.get("bestSeason") or "Oct – Mar").strip(),
        "trending": bool(payload.get("trending", False)),
        "highlights": payload.get("highlights") or ["Scenic Viewpoints", "Local Cuisine"],
        "nearbyAttractions": payload.get("nearbyAttractions") or [],
        "nearbyHotels": payload.get("nearbyHotels") or [],
        "sampleWeather": {
            "tempC": 24,
            "feelsLikeC": 25,
            "condition": "Pleasant",
            "humidity": 60,
            "windKmh": 12,
            "seasonalNote": "Sample weather profile for newly added destination.",
        },
    }
    destinations.append(record)
    write_json_file("destinations.json", destinations)
    return success_response(record, message="Destination added to JSON catalog.", status_code=201)


@admin_bp.put("/api/admin/destinations/<dest_id>")
def update_destination(dest_id: str):
    auth_err = _require_demo_admin()
    if auth_err:
        return auth_err

    payload = request.get_json(silent=True)
    is_valid, errors = validate_destination_payload(payload, partial=True)
    if not is_valid:
        return error_response("Destination update failed.", 400, details=errors)

    destinations = read_json_file("destinations.json")
    target = next((d for d in destinations if d.get("id") == dest_id), None)
    if not target:
        return error_response(f"Destination '{dest_id}' not found.", 404)

    for field in ("name", "city", "state", "category", "description", "image", "bestSeason"):
        if field in payload and payload[field] is not None:
            target[field] = str(payload[field]).strip()
    if "trending" in payload:
        target["trending"] = bool(payload["trending"])
    if "lat" in payload and payload["lat"] is not None:
        target["lat"] = float(payload["lat"])
    if "lng" in payload and payload["lng"] is not None:
        target["lng"] = float(payload["lng"])

    write_json_file("destinations.json", destinations)
    return success_response(target, message="Destination updated in JSON catalog.")


@admin_bp.delete("/api/admin/destinations/<dest_id>")
def delete_destination(dest_id: str):
    auth_err = _require_demo_admin()
    if auth_err:
        return auth_err

    destinations = read_json_file("destinations.json")
    filtered = [d for d in destinations if d.get("id") != dest_id]
    if len(filtered) == len(destinations):
        return error_response(f"Destination '{dest_id}' not found.", 404)

    write_json_file("destinations.json", filtered)
    return success_response({"deletedId": dest_id}, message="Destination removed from JSON catalog.")


@admin_bp.post("/api/admin/hotels")
def add_hotel():
    auth_err = _require_demo_admin()
    if auth_err:
        return auth_err

    payload = request.get_json(silent=True)
    is_valid, errors = validate_hotel_payload(payload)
    if not is_valid:
        return error_response("Hotel validation failed.", 400, details=errors)

    hotels = read_json_file("hotels.json")
    new_id = f"hotel-{slugify_id(payload.get('id') or payload['name'])}"
    if any(h.get("id") == new_id for h in hotels):
        return error_response(f"Hotel with ID '{new_id}' already exists.", 409)

    record = {
        "id": new_id,
        "destinationId": str(payload["destinationId"]).strip(),
        "name": str(payload["name"]).strip(),
        "location": str(payload["location"]).strip(),
        "address": str(payload.get("address") or payload["location"]).strip(),
        "pricePerNight": int(float(payload["pricePerNight"])),
        "rating": float(payload.get("rating") or 4.5),
        "reviewsCount": int(payload.get("reviewsCount") or 0),
        "facilities": payload.get("facilities") or ["Wi-Fi", "Parking"],
        "lat": float(payload.get("lat") or 12.4244),
        "lng": float(payload.get("lng") or 75.7382),
        "roomsAvailable": int(payload.get("roomsAvailable") or 6),
        "description": str(payload.get("description") or "Curated stay added via Demo Admin.").strip(),
        "image": str(payload.get("image") or "").strip(),
    }
    hotels.append(record)
    write_json_file("hotels.json", hotels)
    return success_response(record, message="Hotel added to JSON catalog.", status_code=201)


@admin_bp.put("/api/admin/hotels/<hotel_id>")
def update_hotel(hotel_id: str):
    auth_err = _require_demo_admin()
    if auth_err:
        return auth_err

    payload = request.get_json(silent=True)
    is_valid, errors = validate_hotel_payload(payload, partial=True)
    if not is_valid:
        return error_response("Hotel update failed.", 400, details=errors)

    hotels = read_json_file("hotels.json")
    target = next((h for h in hotels if h.get("id") == hotel_id), None)
    if not target:
        return error_response(f"Hotel '{hotel_id}' not found.", 404)

    for field in ("name", "destinationId", "location", "address", "description", "image"):
        if field in payload and payload[field] is not None:
            target[field] = str(payload[field]).strip()
    if "pricePerNight" in payload and payload["pricePerNight"] is not None:
        target["pricePerNight"] = int(float(payload["pricePerNight"]))
    if "facilities" in payload and isinstance(payload["facilities"], list):
        target["facilities"] = payload["facilities"]

    write_json_file("hotels.json", hotels)
    return success_response(target, message="Hotel updated in JSON catalog.")


@admin_bp.delete("/api/admin/hotels/<hotel_id>")
def delete_hotel(hotel_id: str):
    auth_err = _require_demo_admin()
    if auth_err:
        return auth_err

    hotels = read_json_file("hotels.json")
    filtered = [h for h in hotels if h.get("id") != hotel_id]
    if len(filtered) == len(hotels):
        return error_response(f"Hotel '{hotel_id}' not found.", 404)

    write_json_file("hotels.json", filtered)
    return success_response({"deletedId": hotel_id}, message="Hotel removed from JSON catalog.")
