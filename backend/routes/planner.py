"""Smart itinerary and statistics endpoints."""

from flask import Blueprint, request
from services.itinerary_service import generate_itinerary
from services.stats_service import compute_statistics
from utils.responses import error_response, success_response

planner_bp = Blueprint("planner", __name__)


@planner_bp.get("/api/itinerary")
def get_itinerary():
    destination_id = request.args.get("destinationId", "coorg").strip()
    preference = request.args.get("preference", "balanced").strip()

    try:
        days = int(request.args.get("days", 3))
        travellers = int(request.args.get("travellers", 2))
    except ValueError:
        return error_response("days and travellers must be integers.", 400)

    plan = generate_itinerary(
        destination_id=destination_id,
        days=days,
        preference=preference,
        travellers=travellers,
    )
    if not plan:
        return error_response(f"Destination '{destination_id}' not found.", 404)

    return success_response(plan)


@planner_bp.get("/api/statistics")
def get_statistics():
    return success_response(compute_statistics())
