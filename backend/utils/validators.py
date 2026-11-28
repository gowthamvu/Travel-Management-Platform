"""Input validation helpers for reviews, admin CRUD, and query params."""

import re
from typing import Any


def slugify_id(value: str) -> str:
    """Generate a URL-safe lowercase ID slug."""
    cleaned = re.sub(r"[^a-z0-9]+", "-", value.strip().lower()).strip("-")
    return cleaned or "item"


def validate_review_payload(payload: dict[str, Any]) -> tuple[bool, list[str]]:
    """Validate incoming review submission fields."""
    errors: list[str] = []
    if not isinstance(payload, dict):
        return False, ["Request body must be a JSON object."]

    target_type = str(payload.get("targetType", "")).strip().lower()
    if target_type not in {"destination", "hotel"}:
        errors.append("targetType must be either 'destination' or 'hotel'.")

    target_id = str(payload.get("targetId", "")).strip()
    if not target_id:
        errors.append("targetId is required.")

    reviewer_name = str(payload.get("reviewerName", "")).strip()
    if len(reviewer_name) < 2 or len(reviewer_name) > 60:
        errors.append("reviewerName must be between 2 and 60 characters.")

    try:
        rating = float(payload.get("rating", 0))
    except (TypeError, ValueError):
        rating = 0
    if rating < 1 or rating > 5:
        errors.append("rating must be a number between 1 and 5.")

    comment = str(payload.get("comment", "")).strip()
    if len(comment) < 10 or len(comment) > 800:
        errors.append("comment must be between 10 and 800 characters.")

    return len(errors) == 0, errors


def validate_destination_payload(payload: dict[str, Any], partial: bool = False) -> tuple[bool, list[str]]:
    """Validate destination creation or update payloads."""
    errors: list[str] = []
    if not isinstance(payload, dict):
        return False, ["Request body must be a JSON object."]

    required = ["name", "city", "state", "category", "description"]
    if not partial:
        for field in required:
            if not str(payload.get(field, "")).strip():
                errors.append(f"{field} is required.")

    for coord in ("lat", "lng"):
        if coord in payload and payload[coord] is not None:
            try:
                val = float(payload[coord])
                if coord == "lat" and not (-90 <= val <= 90):
                    errors.append("lat must be between -90 and 90.")
                if coord == "lng" and not (-180 <= val <= 180):
                    errors.append("lng must be between -180 and 180.")
            except (TypeError, ValueError):
                errors.append(f"{coord} must be a valid number.")

    return len(errors) == 0, errors


def validate_hotel_payload(payload: dict[str, Any], partial: bool = False) -> tuple[bool, list[str]]:
    """Validate hotel creation or update payloads."""
    errors: list[str] = []
    if not isinstance(payload, dict):
        return False, ["Request body must be a JSON object."]

    required = ["name", "destinationId", "location", "pricePerNight"]
    if not partial:
        for field in required:
            val = payload.get(field)
            if val is None or (isinstance(val, str) and not val.strip()):
                errors.append(f"{field} is required.")

    if "pricePerNight" in payload and payload["pricePerNight"] is not None:
        try:
            price = float(payload["pricePerNight"])
            if price <= 0:
                errors.append("pricePerNight must be greater than 0.")
        except (TypeError, ValueError):
            errors.append("pricePerNight must be a valid number.")

    return len(errors) == 0, errors
