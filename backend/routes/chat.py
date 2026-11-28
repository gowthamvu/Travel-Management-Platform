"""Chatbot assistant endpoint."""

from flask import Blueprint, request
from services.chat_service import answer_travel_query
from utils.responses import error_response, success_response

chat_bp = Blueprint("chat", __name__)


@chat_bp.post("/api/chat")
def chat_reply():
    payload = request.get_json(silent=True) or {}
    message = str(payload.get("message", "")).strip()
    if len(message) > 500:
        return error_response("Message must be 500 characters or fewer.", 400)

    result = answer_travel_query(message)
    return success_response(result)
