"""Phase 1 extension endpoints: recommendations, comparison, and smart trip generator."""

from flask import Blueprint, request
from services.comparison_service import compare_destinations
from services.itinerary_service import generate_smart_trip
from services.recommendation_service import recommend_destinations
from utils.responses import error_response, success_response

extensions_bp = Blueprint("extensions", __name__)


@extensions_bp.get("/api/recommendations")
def get_recommendations():
    try:
        budget = int(float(request.args.get("budget", 18000)))
        days = int(request.args.get("days", 3))
        travellers = int(request.args.get("travellers", 2))
    except ValueError:
        return error_response("budget, days, and travellers must be numeric.", 400)

    if budget <= 0 or days <= 0 or travellers <= 0:
        return error_response("budget, days, and travellers must be positive.", 400)

    results = recommend_destinations(
        budget=budget,
        category=request.args.get("category", "All"),
        days=days,
        style=request.args.get("style", "balanced"),
        state=request.args.get("state", "All"),
        travellers=travellers,
    )
    return success_response(
        results,
        meta={
            "count": len(results),
            "algorithm": "rule-based weighted scoring (35 category + 30 budget + 20 style + 15 duration)",
        },
    )


@extensions_bp.get("/api/compare")
def get_comparison():
    raw_ids = request.args.get("ids", "").strip()
    ids = [part.strip() for part in raw_ids.split(",") if part.strip()]
    if len(ids) < 2:
        return error_response("Provide at least 2 destination IDs in the 'ids' query parameter.", 400)

    try:
        days = int(request.args.get("days", 3))
        travellers = int(request.args.get("travellers", 2))
    except ValueError:
        return error_response("days and travellers must be integers.", 400)

    items = compare_destinations(ids, days=days, travellers=travellers)
    if len(items) < 2:
        return error_response("Could not find at least 2 valid destinations to compare.", 404)

    return success_response(items, meta={"count": len(items)})


@extensions_bp.post("/api/trip/generate")
def post_generate_trip():
    payload = request.get_json(silent=True) or {}
    try:
        days = int(payload.get("days", 3))
        total_budget = int(float(payload.get("totalBudget", 20000)))
        travellers = int(payload.get("travellers", 2))
        variant = int(payload.get("variant", 0))
    except (TypeError, ValueError):
        return error_response("days, totalBudget, travellers, and variant must be numeric.", 400)

    if days < 1 or days > 7:
        return error_response("days must be between 1 and 7.", 400)
    if travellers < 1 or travellers > 12:
        return error_response("travellers must be between 1 and 12.", 400)

    activities = payload.get("preferredActivities") or []
    if not isinstance(activities, list):
        activities = []

    plan = generate_smart_trip(
        starting_location=str(payload.get("startingLocation", "Bengaluru")),
        destination_id=str(payload.get("destinationId", "")).strip(),
        state=str(payload.get("state", "")).strip(),
        days=days,
        total_budget=total_budget,
        travellers=travellers,
        travel_style=str(payload.get("travelStyle", "balanced")).strip(),
        preferred_activities=[str(a) for a in activities],
        variant=variant,
    )
    if not plan:
        return error_response("No matching destination found for trip generation.", 404)

    return success_response(plan)
