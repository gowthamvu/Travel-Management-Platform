"""Health check and weather endpoints."""

from flask import Blueprint, request
from services.catalog_service import get_destination_by_id
from services.weather_service import get_weather_for_destination
from utils.responses import success_response

health_bp = Blueprint("health", __name__)


@health_bp.get("/api/health")
def health_check():
    return success_response(
        {
            "status": "healthy",
            "service": "TourMate Flask API",
            "storageMode": "JSON files (no database)",
        },
        message="TourMate API is running",
    )


@health_bp.get("/api/weather")
def get_weather():
    dest_id = request.args.get("destinationId", "").strip()
    city = request.args.get("city", "").strip()
    destination = get_destination_by_id(dest_id) if dest_id else None
    weather = get_weather_for_destination(destination, city_query=city)
    return success_response(weather)
