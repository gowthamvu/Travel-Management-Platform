"""Statistics and analytics aggregation for the Admin Dashboard."""

from collections import Counter
from typing import Any
from utils.json_store import read_json_file


def compute_statistics() -> dict[str, Any]:
    destinations = read_json_file("destinations.json")
    hotels = read_json_file("hotels.json")
    attractions = read_json_file("attractions.json")
    reviews = read_json_file("reviews.json")

    category_counts = Counter(d.get("category", "Other") for d in destinations)
    state_counts = Counter(d.get("state", "Other") for d in destinations)
    rating_buckets = Counter(int(round(float(r.get("rating", 5)))) for r in reviews)

    avg_dest_rating = (
        round(sum(float(d.get("rating", 0)) for d in destinations) / len(destinations), 2)
        if destinations
        else 0
    )
    avg_hotel_rating = (
        round(sum(float(h.get("rating", 0)) for h in hotels) / len(hotels), 2)
        if hotels
        else 0
    )

    popular_destinations = sorted(
        destinations,
        key=lambda d: (float(d.get("rating", 0)), int(d.get("reviewsCount", 0))),
        reverse=True,
    )[:6]

    return {
        "totals": {
            "destinations": len(destinations),
            "hotels": len(hotels),
            "attractions": len(attractions),
            "reviews": len(reviews),
            "averageDestinationRating": avg_dest_rating,
            "averageHotelRating": avg_hotel_rating,
        },
        "destinationsByCategory": [
            {"category": cat, "count": count} for cat, count in category_counts.items()
        ],
        "destinationsByState": [
            {"state": state, "count": count} for state, count in state_counts.items()
        ],
        "ratingDistribution": [
            {"stars": f"{stars}★", "count": rating_buckets.get(stars, 0)}
            for stars in range(1, 6)
        ],
        "popularDestinations": [
            {
                "id": d["id"],
                "name": d["name"],
                "state": d["state"],
                "rating": d["rating"],
                "reviewsCount": d["reviewsCount"],
            }
            for d in popular_destinations
        ],
        "recentReviews": sorted(
            reviews, key=lambda r: str(r.get("date", "")), reverse=True
        )[:5],
    }
