"""Catalog querying, filtering, rating recalculation, and nearby search."""

from datetime import date
from typing import Any
from utils.json_store import read_json_file, write_json_file
from utils.validators import slugify_id
from services.geo_service import haversine_km


def list_destinations(
    query: str = "",
    category: str = "",
    state: str = "",
    trending: str = "",
    sort_by: str = "",
) -> list[dict[str, Any]]:
    destinations = read_json_file("destinations.json")
    q = query.strip().lower()
    cat = category.strip().lower()
    st = state.strip().lower()

    results = []
    for item in destinations:
        if q:
            haystack = " ".join(
                [
                    str(item.get("name", "")),
                    str(item.get("city", "")),
                    str(item.get("state", "")),
                    str(item.get("category", "")),
                    str(item.get("description", "")),
                ]
            ).lower()
            if q not in haystack:
                continue
        if cat and cat != "all" and str(item.get("category", "")).lower() != cat:
            continue
        if st and st != "all" and str(item.get("state", "")).lower() != st:
            continue
        if trending.lower() in {"true", "1", "yes"} and not item.get("trending", False):
            continue
        results.append(item)

    if sort_by == "rating":
        results.sort(key=lambda d: float(d.get("rating", 0)), reverse=True)
    elif sort_by == "reviews":
        results.sort(key=lambda d: int(d.get("reviewsCount", 0)), reverse=True)
    elif sort_by == "name":
        results.sort(key=lambda d: str(d.get("name", "")).lower())

    return results


def get_destination_by_id(dest_id: str) -> dict[str, Any] | None:
    destinations = read_json_file("destinations.json")
    return next((d for d in destinations if d.get("id") == dest_id), None)


def list_hotels(
    query: str = "",
    destination_id: str = "",
    min_price: float | None = None,
    max_price: float | None = None,
    min_rating: float | None = None,
    facilities: list[str] | None = None,
    sort_by: str = "",
) -> list[dict[str, Any]]:
    hotels = read_json_file("hotels.json")
    q = query.strip().lower()
    dest = destination_id.strip().lower()
    req_facilities = [f.strip().lower() for f in (facilities or []) if f.strip()]

    results = []
    for hotel in hotels:
        if dest and dest != "all" and str(hotel.get("destinationId", "")).lower() != dest:
            continue
        if q:
            haystack = " ".join(
                [
                    str(hotel.get("name", "")),
                    str(hotel.get("location", "")),
                    str(hotel.get("address", "")),
                    str(hotel.get("description", "")),
                ]
            ).lower()
            if q not in haystack:
                continue
        price = float(hotel.get("pricePerNight", 0))
        if min_price is not None and price < min_price:
            continue
        if max_price is not None and price > max_price:
            continue
        rating = float(hotel.get("rating", 0))
        if min_rating is not None and rating < min_rating:
            continue
        if req_facilities:
            hotel_facs = {str(f).lower() for f in hotel.get("facilities", [])}
            if not all(req in hotel_facs for req in req_facilities):
                continue
        results.append(hotel)

    if sort_by == "price_asc":
        results.sort(key=lambda h: float(h.get("pricePerNight", 0)))
    elif sort_by == "price_desc":
        results.sort(key=lambda h: float(h.get("pricePerNight", 0)), reverse=True)
    elif sort_by == "rating":
        results.sort(key=lambda h: float(h.get("rating", 0)), reverse=True)

    return results


def get_hotel_by_id(hotel_id: str) -> dict[str, Any] | None:
    hotels = read_json_file("hotels.json")
    return next((h for h in hotels if h.get("id") == hotel_id), None)


def list_attractions(
    query: str = "",
    destination_id: str = "",
    category: str = "",
) -> list[dict[str, Any]]:
    attractions = read_json_file("attractions.json")
    q = query.strip().lower()
    dest = destination_id.strip().lower()
    cat = category.strip().lower()

    results = []
    for attr in attractions:
        if dest and dest != "all" and str(attr.get("destinationId", "")).lower() != dest:
            continue
        if cat and cat != "all" and str(attr.get("category", "")).lower() != cat:
            continue
        if q:
            haystack = " ".join(
                [
                    str(attr.get("name", "")),
                    str(attr.get("destinationName", "")),
                    str(attr.get("category", "")),
                    str(attr.get("description", "")),
                ]
            ).lower()
            if q not in haystack:
                continue
        results.append(attr)

    return results


def find_nearby_places(
    lat: float | None = None,
    lng: float | None = None,
    destination_id: str = "",
    radius_km: float = 50.0,
    place_type: str = "all",
) -> dict[str, Any]:
    """Find hotels and attractions near a destination or coordinate pair."""
    destinations = read_json_file("destinations.json")
    origin_name = "Selected Location"

    if destination_id:
        dest = next((d for d in destinations if d.get("id") == destination_id), None)
        if dest:
            lat = float(dest["lat"])
            lng = float(dest["lng"])
            origin_name = dest["name"]

    if lat is None or lng is None:
        return {"origin": None, "hotels": [], "attractions": [], "destinations": []}

    nearby_hotels = []
    if place_type in {"all", "hotels"}:
        for hotel in read_json_file("hotels.json"):
            dist = haversine_km(lat, lng, hotel["lat"], hotel["lng"])
            if dist <= radius_km or (destination_id and hotel.get("destinationId") == destination_id):
                nearby_hotels.append({**hotel, "calculatedDistanceKm": dist})
        nearby_hotels.sort(key=lambda h: h["calculatedDistanceKm"])

    nearby_attractions = []
    if place_type in {"all", "attractions"}:
        for attr in read_json_file("attractions.json"):
            dist = haversine_km(lat, lng, attr["lat"], attr["lng"])
            if dist <= radius_km or (destination_id and attr.get("destinationId") == destination_id):
                nearby_attractions.append({**attr, "calculatedDistanceKm": dist})
        nearby_attractions.sort(key=lambda a: a["calculatedDistanceKm"])

    nearby_destinations = []
    for dest in destinations:
        dist = haversine_km(lat, lng, dest["lat"], dest["lng"])
        if dist <= max(radius_km, 150.0):
            nearby_destinations.append({**dest, "calculatedDistanceKm": dist})
    nearby_destinations.sort(key=lambda d: d["calculatedDistanceKm"])

    return {
        "origin": {"name": origin_name, "lat": lat, "lng": lng, "radiusKm": radius_km},
        "hotels": nearby_hotels,
        "attractions": nearby_attractions,
        "destinations": nearby_destinations,
    }


def list_reviews(target_type: str = "", target_id: str = "") -> list[dict[str, Any]]:
    reviews = read_json_file("reviews.json")
    t_type = target_type.strip().lower()
    t_id = target_id.strip()

    filtered = []
    for rev in reviews:
        if t_type and str(rev.get("targetType", "")).lower() != t_type:
            continue
        if t_id and rev.get("targetId") != t_id:
            continue
        filtered.append(rev)

    filtered.sort(key=lambda r: str(r.get("date", "")), reverse=True)
    return filtered


def create_review(payload: dict[str, Any]) -> tuple[dict[str, Any] | None, str | None]:
    target_type = str(payload["targetType"]).strip().lower()
    target_id = str(payload["targetId"]).strip()

    filename = "destinations.json" if target_type == "destination" else "hotels.json"
    targets = read_json_file(filename)
    target = next((item for item in targets if item.get("id") == target_id), None)
    if not target:
        return None, f"{target_type.capitalize()} '{target_id}' not found."

    reviews = read_json_file("reviews.json")
    new_review = {
        "id": f"rev-{len(reviews) + 101}-{slugify_id(payload['reviewerName'])[:12]}",
        "targetType": target_type,
        "targetId": target_id,
        "targetName": target.get("name", target_id),
        "reviewerName": str(payload["reviewerName"]).strip(),
        "rating": round(float(payload["rating"]), 1),
        "title": str(payload.get("title", "")).strip() or "Traveler Review",
        "comment": str(payload["comment"]).strip(),
        "date": str(payload.get("date") or date.today().isoformat()),
    }
    reviews.insert(0, new_review)
    write_json_file("reviews.json", reviews)

    matching = [r for r in reviews if r.get("targetType") == target_type and r.get("targetId") == target_id]
    avg_rating = round(sum(float(r["rating"]) for r in matching) / len(matching), 1)
    target["rating"] = avg_rating
    target["reviewsCount"] = len(matching)
    write_json_file(filename, targets)

    return new_review, None
