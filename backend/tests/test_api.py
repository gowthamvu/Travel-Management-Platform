"""Automated pytest suite for TourMate Flask REST API endpoints."""

import sys
from pathlib import Path

import pytest

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app import create_app  # noqa: E402
from utils.json_store import read_json_file, write_json_file  # noqa: E402


@pytest.fixture()
def client():
    app = create_app()
    app.config["TESTING"] = True
    with app.test_client() as test_client:
        yield test_client


def test_health_endpoint(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.get_json()
    assert body["success"] is True
    assert body["data"]["status"] == "healthy"


def test_destinations_filter_and_detail(client):
    all_res = client.get("/api/destinations")
    assert all_res.status_code == 200
    assert len(all_res.get_json()["data"]) >= 26

    res = client.get("/api/destinations?state=Karnataka")
    assert res.status_code == 200
    items = res.get_json()["data"]
    assert len(items) >= 10
    assert all(d["state"] == "Karnataka" for d in items)

    detail = client.get("/api/destinations/gokarna")
    assert detail.status_code == 200
    data = detail.get_json()["data"]
    assert data["id"] == "gokarna"
    assert data["weather"]["isSample"] is True
    assert len(data["hotels"]) >= 2
    assert len(data["attractions"]) >= 2


def test_hotels_filter_and_sort(client):
    res = client.get("/api/hotels?facilities=Pool&sort=price_asc")
    assert res.status_code == 200
    hotels = res.get_json()["data"]
    assert len(hotels) >= 1
    assert all("Pool" in h["facilities"] for h in hotels)
    prices = [h["pricePerNight"] for h in hotels]
    assert prices == sorted(prices)


def test_nearby_and_live_nearby_endpoints(client):
    res = client.get("/api/nearby?destinationId=coorg&radiusKm=40")
    assert res.status_code == 200
    data = res.get_json()["data"]
    assert data["origin"]["name"] == "Coorg (Kodagu)"
    assert len(data["attractions"]) >= 1
    assert "calculatedDistanceKm" in data["attractions"][0]

    live = client.get("/api/live-nearby?destinationId=gokarna&maxBudget=3000&preferLive=false")
    assert live.status_code == 200
    live_data = live.get_json()["data"]
    assert live_data["source"] == "curated_catalog"
    assert "googleSearchLinks" in live_data
    assert all(h["pricePerNight"] <= 3000 for h in live_data["hotels"])


def test_itinerary_and_statistics(client):
    itin = client.get("/api/itinerary?destinationId=hampi&days=3&preference=culture&travellers=2")
    assert itin.status_code == 200
    plan = itin.get_json()["data"]
    assert len(plan["itinerary"]) == 3
    assert plan["budgetEstimate"]["total"] > 0

    stats = client.get("/api/statistics")
    assert stats.status_code == 200
    assert stats.get_json()["data"]["totals"]["destinations"] >= 26


def test_chatbot_endpoint(client):
    res = client.post("/api/chat", json={"message": "Hotels under 4000 in Gokarna"})
    assert res.status_code == 200
    data = res.get_json()["data"]
    assert "Kudle Palm Eco Cottages" in data["reply"]
    assert len(data["links"]) >= 1


def test_review_validation_and_persistence(client):
    bad = client.post("/api/reviews", json={"targetType": "destination", "targetId": "coorg"})
    assert bad.status_code == 400

    orig_reviews = read_json_file("reviews.json")
    orig_destinations = read_json_file("destinations.json")
    try:
        good = client.post(
            "/api/reviews",
            json={
                "targetType": "destination",
                "targetId": "coorg",
                "reviewerName": "Test Traveller",
                "rating": 5,
                "title": "Pytest Verified",
                "comment": "Automated test check confirming review creation and rating calculation.",
            },
        )
        assert good.status_code == 201
    finally:
        write_json_file("reviews.json", orig_reviews)
        write_json_file("destinations.json", orig_destinations)


def test_admin_requires_demo_token(client):
    unauth = client.post("/api/admin/destinations", json={})
    assert unauth.status_code == 401


def test_recommendations_endpoint(client):
    res = client.get("/api/recommendations?budget=20000&category=Beaches&days=3&style=balanced&state=Karnataka")
    assert res.status_code == 200
    items = res.get_json()["data"]
    assert len(items) >= 1
    top = items[0]
    assert top["destination"]["state"] == "Karnataka"
    assert top["score"] > 0
    assert set(top["scoreBreakdown"].keys()) == {"category", "budget", "style", "duration"}
    assert len(top["reasons"]) >= 1


def test_compare_endpoint(client):
    bad = client.get("/api/compare?ids=coorg")
    assert bad.status_code == 400

    res = client.get("/api/compare?ids=coorg,hampi,udaipur")
    assert res.status_code == 200
    items = res.get_json()["data"]
    assert len(items) == 3
    assert [i["id"] for i in items] == ["coorg", "hampi", "udaipur"]
    assert all(i["weather"] is not None for i in items)


def test_smart_trip_generator_endpoint(client):
    res = client.post(
        "/api/trip/generate",
        json={
            "startingLocation": "Bengaluru",
            "destinationId": "gokarna",
            "days": 3,
            "totalBudget": 20000,
            "travellers": 2,
            "travelStyle": "balanced",
            "preferredActivities": ["Temples", "Restaurants"],
        },
    )
    assert res.status_code == 200
    plan = res.get_json()["data"]
    assert len(plan["itinerary"]) == 3
    assert len(plan["itinerary"][0]["activities"]) == 3
    assert plan["budgetEstimate"]["total"] > 0
    assert "disclaimer" in plan
