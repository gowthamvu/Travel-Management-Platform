"""Hotel recommendation and detail endpoints."""

from flask import Blueprint, request
from services.catalog_service import get_hotel_by_id, list_hotels, list_reviews
from utils.responses import error_response, success_response

hotels_bp = Blueprint("hotels", __name__)


def _parse_float(value: str | None) -> float | None:
    if value is None or value.strip() == "":
        return None
    return float(value)


@hotels_bp.get("/api/hotels")
def get_hotels():
    try:
        min_price = _parse_float(request.args.get("minPrice"))
        max_price = _parse_float(request.args.get("maxPrice"))
        min_rating = _parse_float(request.args.get("minRating"))
    except ValueError:
        return error_response("minPrice, maxPrice, and minRating must be numeric.", 400)

    facilities_raw = request.args.get("facilities", "")
    facilities = [f.strip() for f in facilities_raw.split(",") if f.strip()]

    items = list_hotels(
        query=request.args.get("q", ""),
        destination_id=request.args.get("destinationId", ""),
        min_price=min_price,
        max_price=max_price,
        min_rating=min_rating,
        facilities=facilities,
        sort_by=request.args.get("sort", ""),
    )
    return success_response(items, meta={"count": len(items)})


@hotels_bp.get("/api/hotels/<hotel_id>")
def get_hotel_detail(hotel_id: str):
    hotel = get_hotel_by_id(hotel_id)
    if not hotel:
        return error_response(f"Hotel '{hotel_id}' not found.", 404)

    reviews = list_reviews(target_type="hotel", target_id=hotel_id)
    return success_response({**hotel, "reviews": reviews})
