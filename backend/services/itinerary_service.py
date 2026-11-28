"""Rule-based smart itinerary generator and budget estimator."""

from typing import Any
from services.catalog_service import (
    get_destination_by_id,
    list_attractions,
    list_destinations,
    list_hotels,
)


PREFERENCE_GUIDANCE = {
    "balanced": {
        "label": "Balanced Explorer",
        "pace": "2–3 curated stops per day with relaxed dining",
        "foodPerDay": 950,
        "transportPerDay": 1100,
    },
    "relaxation": {
        "label": "Slow & Scenic Relaxation",
        "pace": "Unrushed mornings, nature viewpoints, and resort leisure",
        "foodPerDay": 1200,
        "transportPerDay": 900,
    },
    "adventure": {
        "label": "Adventure & Trails",
        "pace": "Early starts for waterfalls, treks, and outdoor activities",
        "foodPerDay": 900,
        "transportPerDay": 1400,
    },
    "culture": {
        "label": "Heritage, Temples & Culture",
        "pace": "Historic monuments, local bazaars, and authentic regional dining",
        "foodPerDay": 850,
        "transportPerDay": 1000,
    },
    "budget": {
        "label": "Smart Budget Backpacker",
        "pace": "Public transit, free viewpoints, and local eateries",
        "foodPerDay": 600,
        "transportPerDay": 550,
    },
}


def generate_itinerary(
    destination_id: str,
    days: int = 3,
    preference: str = "balanced",
    travellers: int = 2,
) -> dict[str, Any] | None:
    destination = get_destination_by_id(destination_id)
    if not destination:
        return None

    days = max(1, min(int(days), 7))
    travellers = max(1, min(int(travellers), 12))
    pref_key = preference.strip().lower()
    if pref_key not in PREFERENCE_GUIDANCE:
        pref_key = "balanced"
    pref = PREFERENCE_GUIDANCE[pref_key]

    hotels = list_hotels(destination_id=destination_id, sort_by="price_asc" if pref_key == "budget" else "rating")
    selected_hotel = hotels[0] if hotels else None

    attractions = list_attractions(destination_id=destination_id)
    restaurants = [a for a in attractions if a.get("category") == "Restaurants"]
    sights = [a for a in attractions if a.get("category") != "Restaurants"]

    if not sights:
        sights = attractions

    highlights = destination.get("highlights", [])
    day_plans = []
    total_entry_fees = 0

    for day_idx in range(days):
        morning_spot = sights[day_idx % len(sights)] if sights else None
        afternoon_spot = sights[(day_idx + 1) % len(sights)] if len(sights) > 1 else None
        dining_spot = restaurants[day_idx % len(restaurants)] if restaurants else None
        highlight = highlights[day_idx % len(highlights)] if highlights else f"Explore {destination['city']}"

        day_fees = 0
        if morning_spot:
            day_fees += int(morning_spot.get("entryFee", 0))
        if afternoon_spot and afternoon_spot != morning_spot:
            day_fees += int(afternoon_spot.get("entryFee", 0))
        total_entry_fees += day_fees * travellers

        activities = []
        if morning_spot:
            activities.append(
                {
                    "slot": "Morning (08:30 AM)",
                    "title": morning_spot["name"],
                    "category": morning_spot["category"],
                    "notes": morning_spot["description"],
                    "entryFee": morning_spot.get("entryFee", 0),
                }
            )
        else:
            activities.append(
                {
                    "slot": "Morning (08:30 AM)",
                    "title": highlight,
                    "category": destination["category"],
                    "notes": f"Guided discovery walk around {destination['city']}.",
                    "entryFee": 0,
                }
            )

        activities.append(
            {
                "slot": "Lunch (01:00 PM)",
                "title": dining_spot["name"] if dining_spot else f"Local {destination['state']} Cuisine Stop",
                "category": "Restaurants",
                "notes": dining_spot["description"]
                if dining_spot
                else f"Sample regional specialties near {destination['city']} center.",
                "entryFee": 0,
            }
        )

        if afternoon_spot and afternoon_spot != morning_spot:
            activities.append(
                {
                    "slot": "Afternoon (03:30 PM)",
                    "title": afternoon_spot["name"],
                    "category": afternoon_spot["category"],
                    "notes": afternoon_spot["description"],
                    "entryFee": afternoon_spot.get("entryFee", 0),
                }
            )
        else:
            activities.append(
                {
                    "slot": "Evening (05:00 PM)",
                    "title": highlight,
                    "category": "Local Experience",
                    "notes": f"Golden-hour viewpoint stroll & local market visit in {destination['city']}.",
                    "entryFee": 0,
                }
            )

        day_plans.append(
            {
                "day": day_idx + 1,
                "theme": f"Day {day_idx + 1}: {highlight}",
                "activities": activities,
            }
        )

    rooms_needed = max(1, (travellers + 1) // 2)
    nightly_rate = int(selected_hotel["pricePerNight"]) if selected_hotel else 3800
    accommodation_cost = nightly_rate * days * rooms_needed
    food_cost = pref["foodPerDay"] * travellers * days
    transport_cost = pref["transportPerDay"] * days
    total_cost = accommodation_cost + food_cost + transport_cost + total_entry_fees

    return {
        "destination": destination,
        "days": days,
        "travellers": travellers,
        "preference": {"key": pref_key, **pref},
        "recommendedHotel": selected_hotel,
        "itinerary": day_plans,
        "budgetEstimate": {
            "roomsNeeded": rooms_needed,
            "accommodation": accommodation_cost,
            "food": food_cost,
            "transportation": transport_cost,
            "entryFees": total_entry_fees,
            "total": total_cost,
            "perPerson": round(total_cost / travellers),
        },
    }


def generate_smart_trip(
    starting_location: str = "Bengaluru",
    destination_id: str = "",
    state: str = "",
    days: int = 3,
    total_budget: int = 20000,
    travellers: int = 2,
    travel_style: str = "balanced",
    preferred_activities: list[str] | None = None,
    variant: int = 0,
) -> dict[str, Any] | None:
    """
    Rule-based Smart Trip Generator producing Morning/Afternoon/Evening slots,
    hotel suggestions fitting the target budget, and transparent cost estimates.
    """
    days = max(1, min(int(days), 7))
    travellers = max(1, min(int(travellers), 12))
    total_budget = max(2000, int(total_budget))
    pref_key = travel_style.strip().lower()
    if pref_key not in PREFERENCE_GUIDANCE:
        pref_key = "balanced"
    pref = PREFERENCE_GUIDANCE[pref_key]

    destination = get_destination_by_id(destination_id) if destination_id else None
    if not destination and state and state != "All":
        matches = list_destinations(state=state, sort_by="rating")
        if matches:
            destination = matches[variant % len(matches)]
    if not destination:
        all_dests = list_destinations(sort_by="rating")
        destination = all_dests[variant % len(all_dests)] if all_dests else None
    if not destination:
        return None

    dest_id = destination["id"]
    hotels = list_hotels(destination_id=dest_id, sort_by="price_asc")
    rooms_needed = max(1, (travellers + 1) // 2)

    # Pick a hotel that best fits remaining accommodation budget
    food_cost = pref["foodPerDay"] * travellers * days
    transport_cost = pref["transportPerDay"] * days
    remaining_for_stay = max(0, total_budget - food_cost - transport_cost)
    max_nightly = remaining_for_stay / (days * rooms_needed) if days and rooms_needed else 3000

    fitting_hotels = [h for h in hotels if float(h["pricePerNight"]) <= max_nightly]
    if fitting_hotels:
        suggested_hotel = fitting_hotels[-1]  # highest-tier hotel within budget
    elif hotels:
        suggested_hotel = hotels[0]  # lowest-cost option if budget is tight
    else:
        suggested_hotel = None

    attractions = list_attractions(destination_id=dest_id)
    wanted_cats = {c.strip().lower() for c in (preferred_activities or []) if c.strip()}
    prioritized_sights = [
        a for a in attractions if a.get("category") != "Restaurants" and a.get("category", "").lower() in wanted_cats
    ]
    other_sights = [
        a for a in attractions if a.get("category") != "Restaurants" and a not in prioritized_sights
    ]
    ordered_sights = prioritized_sights + other_sights
    restaurants = [a for a in attractions if a.get("category") == "Restaurants"]
    highlights = destination.get("highlights", [])

    day_plans = []
    total_entry_fees = 0

    for day_idx in range(days):
        shift = day_idx + variant
        morning_spot = ordered_sights[shift % len(ordered_sights)] if ordered_sights else None
        afternoon_spot = (
            ordered_sights[(shift + 1) % len(ordered_sights)]
            if len(ordered_sights) > 1
            else None
        )
        dining_spot = restaurants[shift % len(restaurants)] if restaurants else None
        highlight = highlights[shift % len(highlights)] if highlights else destination["city"]

        day_fee = 0
        if morning_spot:
            day_fee += int(morning_spot.get("entryFee", 0))
        if afternoon_spot and afternoon_spot != morning_spot:
            day_fee += int(afternoon_spot.get("entryFee", 0))
        total_entry_fees += day_fee * travellers

        morning_act = (
            {
                "slot": "Morning (08:30 AM)",
                "title": morning_spot["name"],
                "category": morning_spot["category"],
                "notes": morning_spot["description"],
                "entryFee": morning_spot.get("entryFee", 0),
            }
            if morning_spot
            else {
                "slot": "Morning (08:30 AM)",
                "title": f"Explore {highlight}",
                "category": destination["category"],
                "notes": f"Start early from {starting_location or 'your stay'} to enjoy {destination['city']}.",
                "entryFee": 0,
            }
        )

        afternoon_act = (
            {
                "slot": "Afternoon (02:00 PM)",
                "title": afternoon_spot["name"],
                "category": afternoon_spot["category"],
                "notes": afternoon_spot["description"],
                "entryFee": afternoon_spot.get("entryFee", 0),
            }
            if afternoon_spot and afternoon_spot != morning_spot
            else {
                "slot": "Afternoon (02:00 PM)",
                "title": dining_spot["name"] if dining_spot else f"Local {destination['state']} Lunch & Walk",
                "category": "Restaurants",
                "notes": dining_spot["description"] if dining_spot else f"Enjoy regional cuisine in {destination['city']}.",
                "entryFee": 0,
            }
        )

        evening_act = {
            "slot": "Evening (05:30 PM)",
            "title": dining_spot["name"] if (dining_spot and afternoon_act["category"] != "Restaurants") else f"{highlight} Sunset Stroll",
            "category": "Restaurants" if (dining_spot and afternoon_act["category"] != "Restaurants") else "Local Experience",
            "notes": (
                dining_spot["description"]
                if (dining_spot and afternoon_act["category"] != "Restaurants")
                else f"Relaxed evening exploration around {destination['city']} local markets."
            ),
            "entryFee": 0,
        }

        day_plans.append(
            {
                "day": day_idx + 1,
                "theme": f"Day {day_idx + 1}: {highlight}",
                "activities": [morning_act, afternoon_act, evening_act],
            }
        )

    nightly_rate = int(suggested_hotel["pricePerNight"]) if suggested_hotel else 3500
    accommodation_cost = nightly_rate * days * rooms_needed
    estimated_total = accommodation_cost + food_cost + transport_cost + total_entry_fees

    return {
        "startingLocation": starting_location.strip() or "Bengaluru",
        "destination": destination,
        "days": days,
        "travellers": travellers,
        "targetBudget": total_budget,
        "preference": {"key": pref_key, **pref},
        "preferredActivities": list(preferred_activities or []),
        "recommendedHotel": suggested_hotel,
        "suggestedHotels": hotels[:3],
        "recommendedAttractions": ordered_sights[:6],
        "itinerary": day_plans,
        "budgetEstimate": {
            "roomsNeeded": rooms_needed,
            "accommodation": accommodation_cost,
            "food": food_cost,
            "transportation": transport_cost,
            "entryFees": total_entry_fees,
            "total": estimated_total,
            "perPerson": round(estimated_total / travellers),
            "withinBudget": estimated_total <= total_budget,
            "budgetDifference": total_budget - estimated_total,
        },
        "disclaimer": (
            "All costs are estimates calculated from catalog sample tariffs and travel style averages. "
            "No live hotel booking or ticket availability is confirmed."
        ),
    }
