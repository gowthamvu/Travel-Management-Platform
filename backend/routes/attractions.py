"""Attractions and coordinate-based nearby exploration endpoints."""

from flask import Blueprint, request
from services.catalog_service import find_nearby_places, list_attractions
from services.google_places_service import get_live_nearby_places
from utils.responses import error_response, success_response

attractions_bp = Blueprint("attractions", __name__)


@attractions_bp.get("/api/attractions")
def get_attractions():
    items = list_attractions(
        query=request.args.get("q", ""),
        destination_id=request.args.get("destinationId", ""),
        category=request.args.get("category", ""),
    )
    return success_response(items, meta={"count": len(items)})


@attractions_bp.get("/api/nearby")
def get_nearby():
    dest_id = request.args.get("destinationId", "").strip()
    lat_raw = request.args.get("lat")
    lng_raw = request.args.get("lng")
    radius_raw = request.args.get("radiusKm", "50")
    place_type = request.args.get("type", "all").strip().lower()

    lat = None
    lng = None
    try:
        if lat_raw is not None and lat_raw.strip() != "":
            lat = float(lat_raw)
        if lng_raw is not None and lng_raw.strip() != "":
            lng = float(lng_raw)
        radius_km = float(radius_raw)
    except ValueError:
        return error_response("lat, lng, and radiusKm must be numeric.", 400)

    if not dest_id and (lat is None or lng is None):
        return error_response("Provide either destinationId or both lat and lng parameters.", 400)

    result = find_nearby_places(
        lat=lat,
        lng=lng,
        destination_id=dest_id,
        radius_km=max(1.0, min(radius_km, 500.0)),
        place_type=place_type if place_type in {"all", "hotels", "attractions"} else "all",
    )
    if result["origin"] is None:
        return error_response(f"Destination '{dest_id}' not found.", 404)

    return success_response(result)


@attractions_bp.get("/api/live-nearby")
def get_live_nearby():
    dest_id = request.args.get("destinationId", "").strip()
    lat_raw = request.args.get("lat")
    lng_raw = request.args.get("lng")
    radius_raw = request.args.get("radiusKm", "25")
    budget_raw = request.args.get("maxBudget")
    prefer_live = request.args.get("preferLive", "true").lower() != "false"

    lat = None
    lng = None
    max_budget = None
    try:
        if lat_raw is not None and lat_raw.strip() != "":
            lat = float(lat_raw)
        if lng_raw is not None and lng_raw.strip() != "":
            lng = float(lng_raw)
        radius_km = float(radius_raw)
        if budget_raw is not None and budget_raw.strip() != "":
            max_budget = int(float(budget_raw))
    except ValueError:
        return error_response("lat, lng, radiusKm, and maxBudget must be numeric.", 400)

    if not dest_id and (lat is None or lng is None):
        return error_response("Provide either destinationId or both lat and lng parameters.", 400)

    result = get_live_nearby_places(
        destination_id=dest_id,
        lat=lat,
        lng=lng,
        radius_km=max(1.0, min(radius_km, 100.0)),
        max_budget=max_budget,
        prefer_live=prefer_live,
    )
    if result is None:
        return error_response(f"Destination '{dest_id}' not found.", 404)

    return success_response(result)
