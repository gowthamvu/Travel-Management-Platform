"""Standardized JSON response helpers for Flask REST endpoints."""

from flask import jsonify


def success_response(data, message: str = "OK", status_code: int = 200, meta: dict | None = None):
    """Return a consistent success JSON envelope."""
    body = {
        "success": True,
        "message": message,
        "data": data,
    }
    if meta is not None:
        body["meta"] = meta
    return jsonify(body), status_code


def error_response(message: str, status_code: int = 400, details: dict | list | None = None):
    """Return a consistent error JSON envelope."""
    body = {
        "success": False,
        "error": message,
    }
    if details is not None:
        body["details"] = details
    return jsonify(body), status_code
