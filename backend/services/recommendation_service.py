"""Rule-based weighted destination recommendation engine (no ML)."""

from typing import Any

from services.catalog_service import list_attractions, list_destinations, list_hotels
from services.itinerary_service import PREFERENCE_GUIDANCE

# Mapping from travel style to categories that best fit that style
STYLE_CATEGORY_AFFINITY = {
    "balanced": {"Nature", "Historical Places", "Beaches", "Mountains"},
    "relaxation": {"Nature", "Beaches", "Mountains"},
    "adventure": {"Adventure", "Mountains", "Wildlife", "Nature"},
    "culture": {"Historical Places", "Temples"},
    "budget": {"Temples", "Historical Places", "Nature", "Beaches"},
}

RELATED_CATEGORIES = {
    "Nature": {"Mountains", "Wildlife"},
    "Mountains": {"Nature", "Adventure"},
    "Beaches": {"Nature"},
    "Historical Places": {"Temples"},
    "Temples": {"Historical Places"},
    "Adventure": {"Mountains", "Nature"},
    "Wildlife": {"Nature"},
}


def recommend_destinations(
    budget: int = 18000,
    category: str = "All",
    days: int = 3,
    style: str = "balanced",
    state: str = "All",
    travellers: int = 2,
) -> list[dict[str, Any]]:
    """
    Score destinations using a transparent 100-point rule-based formula:
    - Category match: 35 points
    - Budget suitability: 30 points
    - Travel style: 20 points
    - Duration suitability: 15 points
    """
    days = max(1, min(int(days), 10))
    travellers = max(1, min(int(travellers), 12))
    budget = max(2000, int(budget))
    style_key = style.strip().lower()
    if style_key not in PREFERENCE_GUIDANCE:
        style_key = "balanced"
    pref = PREFERENCE_GUIDANCE[style_key]

    destinations = list_destinations(state="" if state == "All" else state, sort_by="rating")
    all_hotels = list_hotels()
    all_attractions = list_attractions()

    rooms_needed = max(1, (travellers + 1) // 2)
    scored_results: list[dict[str, Any]] = []

    for dest in destinations:
        dest_id = dest["id"]
        dest_hotels = sorted(
            [h for h in all_hotels if h.get("destinationId") == dest_id],
            key=lambda h: float(h.get("pricePerNight", 4000)),
        )
        dest_attrs = [a for a in all_attractions if a.get("destinationId") == dest_id]

        # Estimate typical stay cost (pick budget hotel when budget style or tight budget)
        if dest_hotels:
            chosen_hotel = dest_hotels[0] if (style_key == "budget" or budget <= 14000) else dest_hotels[len(dest_hotels) // 2]
            nightly_rate = int(chosen_hotel["pricePerNight"])
        else:
            nightly_rate = 3500

        stay_cost = nightly_rate * days * rooms_needed
        food_cost = pref["foodPerDay"] * travellers * days
        transport_cost = pref["transportPerDay"] * days
        entry_cost = sum(int(a.get("entryFee", 0)) for a in dest_attrs[:3]) * travellers
        estimated_total = stay_cost + food_cost + transport_cost + entry_cost

        reasons: list[str] = []

        # 1. Category Match (35 points)
        dest_cat = dest.get("category", "")
        if category == "All" or not category.strip():
            cat_score = 24
            reasons.append(f"Matches open category search ({dest_cat}).")
        elif dest_cat.lower() == category.strip().lower():
            cat_score = 35
            reasons.append(f"Exact category match for {dest_cat}.")
        elif dest_cat in RELATED_CATEGORIES.get(category, set()):
            cat_score = 20
            reasons.append(f"{dest_cat} closely complements your interest in {category}.")
        else:
            cat_score = 6

        # 2. Budget Suitability (30 points)
        ratio = estimated_total / budget
        if ratio <= 0.85:
            budget_score = 30
            reasons.append(
                f"Comfortably fits your ₹{budget:,} budget (est. ₹{estimated_total:,} for {days} days)."
            )
        elif ratio <= 1.05:
            budget_score = 25
            reasons.append(
                f"Aligns well with your ₹{budget:,} budget (est. ₹{estimated_total:,})."
            )
        elif ratio <= 1.25:
            budget_score = 15
            reasons.append(
                f"Slightly above budget at est. ₹{estimated_total:,}; budget homestays can lower cost."
            )
        else:
            budget_score = 5

        # 3. Travel Style (20 points)
        preferred_cats = STYLE_CATEGORY_AFFINITY.get(style_key, set())
        if dest_cat in preferred_cats:
            style_score = 20
            reasons.append(f"Great fit for {pref['label']} travellers.")
        else:
            style_score = 10

        # 4. Duration Suitability (15 points)
        attr_count = len(dest_attrs)
        if days <= 2 and attr_count >= 1:
            duration_score = 15 if attr_count <= 3 else 12
            reasons.append(f"Compact itinerary works well for a {days}-day trip.")
        elif 3 <= days <= 4:
            duration_score = 15 if attr_count >= 2 else 11
            reasons.append(f"Ideal pace for {days} days with {attr_count} curated attractions.")
        else:
            duration_score = 15 if attr_count >= 3 else 9
            if attr_count >= 3:
                reasons.append(f"Rich set of {attr_count} nearby attractions supports a longer {days}-day stay.")

        total_score = cat_score + budget_score + style_score + duration_score

        scored_results.append(
            {
                "destination": dest,
                "score": total_score,
                "scoreBreakdown": {
                    "category": cat_score,
                    "budget": budget_score,
                    "style": style_score,
                    "duration": duration_score,
                },
                "estimatedBudget": {
                    "accommodation": stay_cost,
                    "food": food_cost,
                    "transportation": transport_cost,
                    "entryFees": entry_cost,
                    "total": estimated_total,
                    "perPerson": round(estimated_total / travellers),
                },
                "popularAttractions": [
                    {
                        "id": a["id"],
                        "name": a["name"],
                        "category": a["category"],
                        "rating": a["rating"],
                    }
                    for a in dest_attrs[:3]
                ],
                "reasons": reasons,
            }
        )

    scored_results.sort(
        key=lambda item: (item["score"], float(item["destination"].get("rating", 0))),
        reverse=True,
    )
    return scored_results
