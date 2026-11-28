"""Smart rule-based TourMate travel assistant powered by live JSON catalog data."""

import re
from typing import Any

from services.catalog_service import (
    list_attractions,
    list_destinations,
    list_hotels,
)
from services.itinerary_service import generate_itinerary
from services.weather_service import get_weather_for_destination


CATEGORY_KEYWORDS = {
    "beach": "Beaches",
    "beaches": "Beaches",
    "coast": "Beaches",
    "sea": "Beaches",
    "mountain": "Mountains",
    "mountains": "Mountains",
    "hill": "Mountains",
    "hills": "Mountains",
    "trek": "Adventure",
    "adventure": "Adventure",
    "rafting": "Adventure",
    "paragliding": "Adventure",
    "temple": "Temples",
    "temples": "Temples",
    "spiritual": "Temples",
    "ghat": "Temples",
    "history": "Historical Places",
    "historical": "Historical Places",
    "palace": "Historical Places",
    "fort": "Historical Places",
    "ruins": "Historical Places",
    "heritage": "Historical Places",
    "wildlife": "Wildlife",
    "safari": "Wildlife",
    "tiger": "Wildlife",
    "rhino": "Wildlife",
    "nature": "Nature",
    "waterfall": "Nature",
    "backwater": "Nature",
    "lake": "Nature",
}

ATTRACTION_TYPES = {
    "waterfall": "Waterfalls",
    "waterfalls": "Waterfalls",
    "falls": "Waterfalls",
    "restaurant": "Restaurants",
    "food": "Restaurants",
    "eat": "Restaurants",
    "cafe": "Restaurants",
    "museum": "Museums",
    "museums": "Museums",
    "park": "Parks",
    "parks": "Parks",
    "garden": "Parks",
    "shop": "Shopping Areas",
    "shopping": "Shopping Areas",
    "market": "Shopping Areas",
    "bazaar": "Shopping Areas",
}


def _find_mentioned_destination(text: str, destinations: list[dict[str, Any]]) -> dict[str, Any] | None:
    lowered = text.lower()
    for dest in destinations:
        tokens = [
            dest.get("id", "").lower(),
            dest.get("city", "").lower(),
            dest.get("name", "").lower().split("(")[0].strip(),
        ]
        if any(tok and tok in lowered for tok in tokens):
            return dest
    for dest in destinations:
        state = dest.get("state", "").lower()
        if state and state in lowered:
            return dest
    return None


def _extract_budget(text: str) -> int | None:
    match = re.search(r"(?:under|below|max|budget|rs\.?|inr|₹)\s*(\d{3,6})", text.lower())
    if match:
        return int(match.group(1))
    return None


def _extract_days(text: str) -> int:
    match = re.search(r"(\d+)\s*(?:day|days|night|nights)", text.lower())
    if match:
        return max(1, min(7, int(match.group(1))))
    return 3


def answer_travel_query(message: str) -> dict[str, Any]:
    """Return a structured chatbot response grounded in TourMate's JSON catalog."""
    raw = (message or "").strip()
    lowered = raw.lower()
    destinations = list_destinations(sort_by="rating")

    if not raw or lowered in {"hi", "hello", "hey", "help", "start"}:
        top_names = ", ".join(d["name"] for d in destinations[:4])
        return {
            "reply": (
                f"Namaste! I'm your TourMate Travel Assistant. I currently know {len(destinations)} "
                f"Indian destinations including {top_names}, Alleppey, Udaipur, Rishikesh, and Darjeeling. "
                "Ask me about places, hotels under a budget, weather, nearby waterfalls/temples, or day-wise trip plans!"
            ),
            "links": [
                {"label": f"Browse All {len(destinations)} Destinations", "to": "/destinations"},
                {"label": "Open Trip Planner", "to": "/planner"},
            ],
            "suggestions": [
                "Best beaches in India",
                "Hotels under ₹4000 in Coorg",
                "Plan 3 days in Udaipur",
                "Weather in Darjeeling",
            ],
        }

    mentioned_dest = _find_mentioned_destination(raw, destinations)
    max_budget = _extract_budget(raw)

    # 1. Weather intent (use word boundaries so 'hot' does not match 'hotels')
    if re.search(r"\b(weather|temperature|climate|cold|hot|rain)\b", lowered):
        target = mentioned_dest or destinations[0]
        weather = get_weather_for_destination(target)
        badge = "Sample seasonal data" if weather["isSample"] else "Live weather"
        return {
            "reply": (
                f"{target['name']} ({target['city']}): {weather['tempC']}°C, {weather['condition']} "
                f"(Humidity {weather['humidity']}%, Wind {weather['windKmh']} km/h) [{badge}]. "
                f"{weather['seasonalNote']} Best time to visit: {target['bestSeason']}."
            ),
            "links": [
                {"label": f"Explore {target['city']} Guide", "to": f"/destinations/{target['id']}"},
            ],
            "suggestions": [
                f"Plan 3 days in {target['city']}",
                f"Hotels in {target['city']}",
                "Best mountains to visit",
            ],
        }

    # 2. Itinerary / Trip planning intent
    if any(word in lowered for word in ("itinerary", "plan", "trip", "schedule", "days")):
        target = mentioned_dest or destinations[0]
        days = _extract_days(raw)
        pref = "budget" if max_budget and max_budget < 3500 else "balanced"
        if "adventure" in lowered:
            pref = "adventure"
        elif "relax" in lowered:
            pref = "relaxation"
        elif any(w in lowered for w in ("heritage", "temple", "culture", "history")):
            pref = "culture"

        plan = generate_itinerary(target["id"], days=days, preference=pref, travellers=2)
        if plan:
            day_summary = " | ".join(
                f"Day {d['day']}: {d['activities'][0]['title']}" for d in plan["itinerary"][:3]
            )
            est = plan["budgetEstimate"]
            return {
                "reply": (
                    f"Here is a {days}-day {plan['preference']['label']} plan for {target['name']}: "
                    f"{day_summary}. Estimated total for 2 travellers: ₹{est['total']:,} "
                    f"(₹{est['perPerson']:,}/person)."
                ),
                "links": [
                    {"label": f"Customize {target['city']} Plan", "to": f"/planner?destination={target['id']}"},
                    {"label": "Estimate Budget", "to": f"/planner?destination={target['id']}&tab=budget"},
                ],
                "suggestions": [
                    f"Hotels in {target['city']}",
                    f"Weather in {target['city']}",
                    "Show trending destinations",
                ],
            }

    # 3. Hotel search intent
    if any(word in lowered for word in ("hotel", "hotels", "stay", "resort", "room", "rooms", "pool")):
        want_pool = "pool" in lowered
        hotels = list_hotels(
            destination_id=mentioned_dest["id"] if mentioned_dest else "",
            max_price=max_budget,
            facilities=["Pool"] if want_pool else None,
            sort_by="price_asc" if max_budget else "rating",
        )
        if hotels:
            top = hotels[:3]
            lines = ", ".join(f"{h['name']} (₹{h['pricePerNight']}/night, ★{h['rating']})" for h in top)
            scope = f"in {mentioned_dest['name']}" if mentioned_dest else "across India"
            budget_note = f" under ₹{max_budget}" if max_budget else ""
            return {
                "reply": f"Top hotel matches {scope}{budget_note}: {lines}.",
                "links": [
                    {
                        "label": "Filter All Hotels",
                        "to": f"/hotels{'?destination=' + mentioned_dest['id'] if mentioned_dest else ''}",
                    },
                ],
                "suggestions": [
                    "Hotels with Pool",
                    "Budget hotels under ₹3500",
                    "Plan a trip to Munnar",
                ],
            }
        return {
            "reply": "I couldn't find a hotel matching that exact filter. Try increasing your budget or viewing all curated stays.",
            "links": [{"label": "Browse All Hotels", "to": "/hotels"}],
            "suggestions": ["Hotels in Coorg", "Hotels under ₹5000"],
        }

    # 4. Attraction type intent (waterfalls, restaurants, museums, parks, shopping)
    matched_attr_cat = next(
        (cat for kw, cat in ATTRACTION_TYPES.items() if kw in lowered),
        None,
    )
    if matched_attr_cat:
        attrs = list_attractions(
            destination_id=mentioned_dest["id"] if mentioned_dest else "",
            category=matched_attr_cat,
        )
        if attrs:
            top = attrs[:4]
            summary = ", ".join(f"{a['name']} ({a['destinationName']}, ★{a['rating']})" for a in top)
            return {
                "reply": f"Recommended {matched_attr_cat}: {summary}.",
                "links": [
                    {
                        "label": "View on Interactive Map",
                        "to": f"/map{'?destination=' + mentioned_dest['id'] if mentioned_dest else ''}",
                    },
                ],
                "suggestions": [
                    "Top temples to visit",
                    "Best waterfalls in India",
                    "Trending destinations",
                ],
            }

    # 5. Category intent (Beaches, Mountains, Wildlife, Temples, etc.)
    matched_cat = next(
        (cat for kw, cat in CATEGORY_KEYWORDS.items() if kw in lowered),
        None,
    )
    if matched_cat:
        matches = [d for d in destinations if d.get("category") == matched_cat]
        if matches:
            names = ", ".join(f"{d['name']} ({d['state']})" for d in matches[:4])
            return {
                "reply": f"Top {matched_cat} destinations on TourMate: {names}.",
                "links": [
                    {"label": f"Explore {matches[0]['city']}", "to": f"/destinations/{matches[0]['id']}"},
                    {"label": "View All Destinations", "to": "/destinations"},
                ],
                "suggestions": [
                    f"Plan 3 days in {matches[0]['city']}",
                    f"Hotels in {matches[0]['city']}",
                    "Show trending destinations",
                ],
            }

    # 6. Direct destination match
    if mentioned_dest:
        highlights = ", ".join(mentioned_dest.get("highlights", [])[:3])
        return {
            "reply": (
                f"{mentioned_dest['name']} ({mentioned_dest['state']}) — ★ {mentioned_dest['rating']}. "
                f"{mentioned_dest['description']} Highlights: {highlights}. Best time: {mentioned_dest['bestSeason']}."
            ),
            "links": [
                {"label": f"Open {mentioned_dest['city']} Guide", "to": f"/destinations/{mentioned_dest['id']}"},
                {"label": "View on Map", "to": f"/map?destination={mentioned_dest['id']}"},
            ],
            "suggestions": [
                f"Hotels in {mentioned_dest['city']}",
                f"Weather in {mentioned_dest['city']}",
                f"Plan 3 days in {mentioned_dest['city']}",
            ],
        }

    # 7. Trending / default recommendation
    trending = [d for d in destinations if d.get("trending")][:4]
    trending_list = ", ".join(f"{d['name']} (★{d['rating']})" for d in trending)
    return {
        "reply": (
            f"Trending on TourMate right now: {trending_list}. "
            "You can ask me about any destination (like Alleppey, Udaipur, Rishikesh, Darjeeling, Coorg), "
            "hotel budgets, weather, or day-wise itineraries!"
        ),
        "links": [
            {"label": "Explore Destinations", "to": "/destinations"},
            {"label": "Open Map Explorer", "to": "/map"},
        ],
        "suggestions": [
            "Best beaches",
            "Plan 3 days in Rishikesh",
            "Hotels under ₹5000 in Jaipur",
        ],
    }
