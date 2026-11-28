"""Destination discovery, detail, and trending endpoints."""

from flask import Blueprint, request
from services.catalog_service import (
    get_destination_by_id,
    list_attractions,
    list_destinations,
    list_hotels,
    list_reviews,
)
from services.weather_service import get_weather_for_destination
from utils.responses import error_response, success_response

destinations_bp = Blueprint("destinations", __name__)


@destinations_bp.get("/api/destinations")
def get_destinations():
    items = list_destinations(
        query=request.args.get("q", ""),
        category=request.args.get("category", ""),
        state=request.args.get("state", ""),
        trending=request.args.get("trending", ""),
        sort_by=request.args.get("sort", ""),
    )
    return success_response(items, meta={"count": len(items)})


@destinations_bp.get("/api/destinations/<dest_id>")
def get_destination_detail(dest_id: str):
    destination = get_destination_by_id(dest_id)
    if not destination:
        return error_response(f"Destination '{dest_id}' not found.", 404)

    hotels = list_hotels(destination_id=dest_id, sort_by="rating")
    attractions = list_attractions(destination_id=dest_id)
    reviews = list_reviews(target_type="destination", target_id=dest_id)
    weather = get_weather_for_destination(destination)

    return success_response(
        {
            **destination,
            "hotels": hotels,
            "attractions": attractions,
            "reviews": reviews,
            "weather": weather,
        }
    )


@destinations_bp.get("/api/trending")
def get_trending():
    trending_destinations = list_destinations(trending="true", sort_by="rating")
    top_hotels = list_hotels(sort_by="rating")[:4]
    top_attractions = sorted(
        list_attractions(), key=lambda a: float(a.get("rating", 0)), reverse=True
    )[:4]
    return success_response(
        {
            "destinations": trending_destinations,
            "hotels": top_hotels,
            "attractions": top_attractions,
        }
    )
