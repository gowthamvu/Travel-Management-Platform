"""TourMate Flask REST API entry point (JSON-backed, no external database)."""

import os
from dotenv import load_dotenv
from flask import Flask
from flask_cors import CORS

from routes.admin import admin_bp
from routes.attractions import attractions_bp
from routes.chat import chat_bp
from routes.destinations import destinations_bp
from routes.extensions import extensions_bp
from routes.health import health_bp
from routes.hotels import hotels_bp
from routes.planner import planner_bp
from routes.reviews import reviews_bp
from utils.responses import error_response

load_dotenv()


def create_app() -> Flask:
    app = Flask(__name__)

    origins_raw = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174",
    )
    origins = [origin.strip() for origin in origins_raw.split(",") if origin.strip()]
    if os.getenv("FLASK_ENV", "development").lower() == "development":
        CORS(app, resources={r"/api/*": {"origins": "*"}})
    else:
        CORS(app, resources={r"/api/*": {"origins": origins or "*"}})

    app.register_blueprint(health_bp)
    app.register_blueprint(destinations_bp)
    app.register_blueprint(hotels_bp)
    app.register_blueprint(attractions_bp)
    app.register_blueprint(reviews_bp)
    app.register_blueprint(planner_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(chat_bp)
    app.register_blueprint(extensions_bp)

    @app.errorhandler(404)
    def not_found(_err):
        return error_response("Requested API endpoint was not found.", 404)

    @app.errorhandler(405)
    def method_not_allowed(_err):
        return error_response("HTTP method not allowed on this endpoint.", 405)

    @app.errorhandler(500)
    def server_error(_err):
        return error_response("An unexpected server error occurred.", 500)

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    debug_mode = os.getenv("FLASK_ENV", "development").lower() == "development"
    app.run(host="0.0.0.0", port=port, debug=debug_mode)
