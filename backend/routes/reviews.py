"""Ratings and feedback review endpoints."""

from flask import Blueprint, request
from services.catalog_service import create_review, list_reviews
from utils.responses import error_response, success_response
from utils.validators import validate_review_payload

reviews_bp = Blueprint("reviews", __name__)


@reviews_bp.get("/api/reviews")
def get_reviews():
    items = list_reviews(
        target_type=request.args.get("targetType", ""),
        target_id=request.args.get("targetId", ""),
    )
    return success_response(items, meta={"count": len(items)})


@reviews_bp.post("/api/reviews")
def post_review():
    payload = request.get_json(silent=True)
    is_valid, errors = validate_review_payload(payload)
    if not is_valid:
        return error_response("Review validation failed.", 400, details=errors)

    review, err = create_review(payload)
    if err:
        return error_response(err, 404)

    return success_response(review, message="Review submitted successfully.", status_code=201)
