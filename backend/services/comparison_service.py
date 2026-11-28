"""Side-by-side destination comparison service using existing catalog & weather data."""

from typing import Any

from services.catalog_service import get_destination_by_id, list_attractions, list_hotels
from services.itinerary_service import generate_itinerary
from services.weather_service import get_weather_for_destination


def compare_destinations(dest_ids: list[str], days: int = 3, travellers: int = 2) -> list[dict[str, Any]]:
    """Build comparison summaries for 2 or 3 selected destinations."""
    clean_ids = []
    for raw_id in dest_ids:
        cid = str(raw_id).strip()
        if cid and cid not in clean_ids:
            clean_ids.append(cid)

    comparisons: list[dict[str, Any]] = []
    for dest_id in clean_ids[:3]:
        dest = get_destination_by_id(dest_id)
        if not dest:
            continue

        hotels = list_hotels(destination_id=dest_id, sort_by="price_asc")
        attractions = list_attractions(destination_id=dest_id)
        weather = get_weather_for_destination(dest)
        plan = generate_itinerary(dest_id, days=days, preference="balanced", travellers=travellers)

        prices = [int(h["pricePerNight"]) for h in hotels]
        hotel_range = (
            {"min": min(prices), "max": max(prices)} if prices else {"min": 0, "max": 0}
        )

        comparisons.append(
            {
                "id": dest["id"],
                "name": dest["name"],
                "city": dest["city"],
                "state": dest["state"],
                "category": dest["category"],
                "image": dest["image"],
                "rating": dest["rating"],
                "reviewsCount": dest.get("reviewsCount", 0),
                "bestSeason": dest.get("bestSeason", "Oct – Mar"),
                "highlights": dest.get("highlights", []),
                "estimatedBudget": plan["budgetEstimate"] if plan else None,
                "attractions": [
                    {
                        "id": a["id"],
                        "name": a["name"],
                        "category": a["category"],
                        "rating": a["rating"],
                        "entryFee": a.get("entryFee", 0),
                    }
                    for a in attractions
                ],
                "hotels": [
                    {
                        "id": h["id"],
                        "name": h["name"],
                        "pricePerNight": h["pricePerNight"],
                        "rating": h["rating"],
                    }
                    for h in hotels
                ],
                "hotelPriceRange": hotel_range,
                "weather": weather,
            }
        )

    return comparisons
