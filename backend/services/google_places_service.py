"""Live nearby discovery via Google Places API (with OpenStreetMap Overpass & catalog fallback)."""

import json
import os
import urllib.parse
import urllib.request
from typing import Any

from services.catalog_service import find_nearby_places, get_destination_by_id
from services.geo_service import haversine_km


PRICE_LEVEL_MAP = {
    0: {"tier": "Budget", "estimatedNightInr": 1600, "rangeLabel": "₹1,200 – ₹2,200 / night"},
    1: {"tier": "Budget", "estimatedNightInr": 2500, "rangeLabel": "₹1,800 – ₹3,200 / night"},
    2: {"tier": "Mid-Range", "estimatedNightInr": 4500, "rangeLabel": "₹3,300 – ₹6,000 / night"},
    3: {"tier": "Upscale", "estimatedNightInr": 7800, "rangeLabel": "₹6,200 – ₹9,800 / night"},
    4: {"tier": "Luxury", "estimatedNightInr": 12500, "rangeLabel": "₹10,000+ / night"},
}


def build_google_search_links(lat: float, lng: float, place_name: str = "") -> dict[str, str]:
    """Generate direct Google Maps search links for nearest places, hotels, and budget stays."""
    label = urllib.parse.quote_plus(place_name.strip()) if place_name else f"{lat},{lng}"
    return {
        "hotels": f"https://www.google.com/maps/search/hotels+near+{label}/@{lat},{lng},13z",
        "budgetHotels": f"https://www.google.com/maps/search/budget+hotels+near+{label}/@{lat},{lng},13z",
        "attractions": f"https://www.google.com/maps/search/tourist+attractions+near+{label}/@{lat},{lng},13z",
        "restaurants": f"https://www.google.com/maps/search/restaurants+near+{label}/@{lat},{lng},13z",
    }


def _fetch_google_places(lat: float, lng: float, radius_m: int, place_type: str, api_key: str) -> list[dict[str, Any]]:
    params = urllib.parse.urlencode(
        {
            "location": f"{lat},{lng}",
            "radius": radius_m,
            "type": place_type,
            "key": api_key,
        }
    )
    url = f"https://maps.googleapis.com/maps/api/place/nearbysearch/json?{params}"
    with urllib.request.urlopen(url, timeout=6) as response:
        payload = json.loads(response.read().decode("utf-8"))
        if payload.get("status") not in {"OK", "ZERO_RESULTS"}:
            raise RuntimeError(payload.get("error_message") or payload.get("status"))
        return payload.get("results", [])


def _fetch_overpass_places(lat: float, lng: float, radius_m: int) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Fetch real nearby hotels and tourist sights from OpenStreetMap Overpass API (no key needed)."""
    query = (
        f"[out:json][timeout:6];("
        f'node["tourism"~"hotel|guest_house|resort|hostel"](around:{radius_m},{lat},{lng});'
        f'node["tourism"~"attraction|viewpoint|museum"](around:{radius_m},{lat},{lng});'
        f'node["natural"="waterfall"](around:{radius_m},{lat},{lng});'
        f");out body 30;"
    )
    data = urllib.parse.urlencode({"data": query}).encode("utf-8")
    req = urllib.request.Request(
        "https://overpass-api.de/api/interpreter",
        data=data,
        headers={"User-Agent": "TourMateApp/1.0"},
    )
    with urllib.request.urlopen(req, timeout=6) as response:
        payload = json.loads(response.read().decode("utf-8"))

    hotels = []
    attractions = []
    for elem in payload.get("elements", []):
        tags = elem.get("tags", {})
        name = tags.get("name")
        if not name or "lat" not in elem or "lon" not in elem:
            continue
        p_lat = float(elem["lat"])
        p_lng = float(elem["lon"])
        dist = haversine_km(lat, lng, p_lat, p_lng)
        tourism_tag = tags.get("tourism", "")

        if tourism_tag in {"hotel", "guest_house", "resort", "hostel"}:
            est_price = 2200 if tourism_tag in {"guest_house", "hostel"} else 4600
            hotels.append(
                {
                    "id": f"osm-hotel-{elem['id']}",
                    "name": name,
                    "location": tags.get("addr:city") or tags.get("addr:street") or "OpenStreetMap Stay",
                    "pricePerNight": est_price,
                    "budgetTier": "Budget" if est_price <= 3000 else "Mid-Range",
                    "budgetNote": "Estimated tier from OSM property type (check Google link for live tariffs)",
                    "rating": 4.3,
                    "lat": p_lat,
                    "lng": p_lng,
                    "calculatedDistanceKm": dist,
                    "googleMapsUrl": f"https://www.google.com/maps/search/?api=1&query={p_lat},{p_lng}",
                }
            )
        else:
            cat = "Waterfalls" if tags.get("natural") == "waterfall" else (tourism_tag.title() or "Attraction")
            attractions.append(
                {
                    "id": f"osm-attr-{elem['id']}",
                    "name": name,
                    "category": cat,
                    "description": tags.get("description") or f"Live OpenStreetMap {cat.lower()} point of interest.",
                    "rating": 4.5,
                    "lat": p_lat,
                    "lng": p_lng,
                    "calculatedDistanceKm": dist,
                    "googleMapsUrl": f"https://www.google.com/maps/search/?api=1&query={p_lat},{p_lng}",
                }
            )

    hotels.sort(key=lambda h: h["calculatedDistanceKm"])
    attractions.sort(key=lambda a: a["calculatedDistanceKm"])
    return hotels[:12], attractions[:12]


def get_live_nearby_places(
    destination_id: str = "",
    lat: float | None = None,
    lng: float | None = None,
    radius_km: float = 25.0,
    max_budget: int | None = None,
    prefer_live: bool = True,
) -> dict[str, Any] | None:
    """
    Retrieve nearest hotels (with budget estimates) and attractions.
    Uses Google Places API if GOOGLE_PLACES_API_KEY is configured, otherwise
    attempts OpenStreetMap Overpass API and falls back to TourMate's curated catalog.
    """
    origin_name = "Selected Coordinates"
    if destination_id:
        dest = get_destination_by_id(destination_id)
        if not dest:
            return None
        lat = float(dest["lat"])
        lng = float(dest["lng"])
        origin_name = f"{dest['name']}, {dest['state']}"

    if lat is None or lng is None:
        return None

    radius_m = int(max(1000, min(radius_km, 50.0) * 1000))
    google_links = build_google_search_links(lat, lng, origin_name)
    google_api_key = os.getenv("GOOGLE_PLACES_API_KEY", "").strip()

    # 1. Google Places API when key is configured
    if prefer_live and google_api_key:
        try:
            raw_hotels = _fetch_google_places(lat, lng, radius_m, "lodging", google_api_key)
            raw_attrs = _fetch_google_places(lat, lng, radius_m, "tourist_attraction", google_api_key)

            hotels = []
            for item in raw_hotels:
                loc = item.get("geometry", {}).get("location", {})
                if "lat" not in loc or "lng" not in loc:
                    continue
                p_lat = float(loc["lat"])
                p_lng = float(loc["lng"])
                price_lvl = item.get("price_level", 2)
                tier_info = PRICE_LEVEL_MAP.get(price_lvl, PRICE_LEVEL_MAP[2])
                if max_budget and tier_info["estimatedNightInr"] > max_budget:
                    continue
                hotels.append(
                    {
                        "id": f"gplace-{item.get('place_id')}",
                        "name": item.get("name"),
                        "location": item.get("vicinity", origin_name),
                        "pricePerNight": tier_info["estimatedNightInr"],
                        "budgetTier": tier_info["tier"],
                        "budgetNote": tier_info["rangeLabel"],
                        "rating": float(item.get("rating", 4.2)),
                        "reviewsCount": int(item.get("user_ratings_total", 0)),
                        "lat": p_lat,
                        "lng": p_lng,
                        "calculatedDistanceKm": haversine_km(lat, lng, p_lat, p_lng),
                        "googleMapsUrl": f"https://www.google.com/maps/place/?q=place_id:{item.get('place_id')}",
                    }
                )

            attractions = []
            for item in raw_attrs:
                loc = item.get("geometry", {}).get("location", {})
                if "lat" not in loc or "lng" not in loc:
                    continue
                p_lat = float(loc["lat"])
                p_lng = float(loc["lng"])
                attractions.append(
                    {
                        "id": f"gplace-{item.get('place_id')}",
                        "name": item.get("name"),
                        "category": "Google Place",
                        "description": item.get("vicinity", "Tourist attraction retrieved from Google Places."),
                        "rating": float(item.get("rating", 4.3)),
                        "lat": p_lat,
                        "lng": p_lng,
                        "calculatedDistanceKm": haversine_km(lat, lng, p_lat, p_lng),
                        "googleMapsUrl": f"https://www.google.com/maps/place/?q=place_id:{item.get('place_id')}",
                    }
                )

            hotels.sort(key=lambda h: h["calculatedDistanceKm"])
            attractions.sort(key=lambda a: a["calculatedDistanceKm"])

            return {
                "origin": {"name": origin_name, "lat": lat, "lng": lng, "radiusKm": radius_km},
                "source": "google_places",
                "sourceLabel": "Live Google Places API",
                "googleApiConfigured": True,
                "googleSearchLinks": google_links,
                "hotels": hotels,
                "attractions": attractions,
            }
        except Exception:
            pass

    # 2. Live OpenStreetMap Overpass API fallback (free, no key needed)
    if prefer_live:
        try:
            osm_hotels, osm_attrs = _fetch_overpass_places(lat, lng, min(radius_m, 25000))
            if max_budget:
                osm_hotels = [h for h in osm_hotels if h["pricePerNight"] <= max_budget]
            if osm_hotels or osm_attrs:
                return {
                    "origin": {"name": origin_name, "lat": lat, "lng": lng, "radiusKm": radius_km},
                    "source": "openstreetmap_overpass",
                    "sourceLabel": "Live OpenStreetMap Places (Add GOOGLE_PLACES_API_KEY for Google Places)",
                    "googleApiConfigured": bool(google_api_key),
                    "googleSearchLinks": google_links,
                    "hotels": osm_hotels,
                    "attractions": osm_attrs,
                }
        except Exception:
            pass

    # 3. Curated catalog fallback
    catalog = find_nearby_places(
        lat=lat,
        lng=lng,
        destination_id=destination_id,
        radius_km=max(radius_km, 50.0),
    )
    hotels = []
    for h in catalog["hotels"]:
        price = int(h.get("pricePerNight", 4000))
        if max_budget and price > max_budget:
            continue
        tier = "Budget" if price <= 3000 else "Mid-Range" if price <= 6000 else "Premium"
        hotels.append(
            {
                **h,
                "budgetTier": tier,
                "budgetNote": f"₹{price:,} / night",
                "googleMapsUrl": f"https://www.google.com/maps/search/?api=1&query={urllib.parse.quote_plus(h['name'] + ' ' + h['location'])}",
            }
        )
    attractions = [
        {
            **a,
            "googleMapsUrl": f"https://www.google.com/maps/search/?api=1&query={urllib.parse.quote_plus(a['name'] + ' ' + a.get('destinationName', ''))}",
        }
        for a in catalog["attractions"]
    ]

    return {
        "origin": catalog["origin"],
        "source": "curated_catalog",
        "sourceLabel": "Curated Local Catalog (Add GOOGLE_PLACES_API_KEY in backend/.env for Live Google Places)",
        "googleApiConfigured": bool(google_api_key),
        "googleSearchLinks": google_links,
        "hotels": hotels,
        "attractions": attractions,
    }
