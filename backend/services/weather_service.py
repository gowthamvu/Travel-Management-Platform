"""Weather lookup service with explicit sample-data fallback."""

import json
import os
import urllib.parse
import urllib.request
from typing import Any


def get_weather_for_destination(destination: dict[str, Any] | None, city_query: str = "") -> dict[str, Any]:
    """
    Fetch live weather from OpenWeatherMap when OPENWEATHER_API_KEY is set.
    Otherwise return clearly labelled sample weather data.
    """
    api_key = os.getenv("OPENWEATHER_API_KEY", "").strip()
    target_city = (destination or {}).get("city") or city_query or "Bengaluru"
    lat = (destination or {}).get("lat")
    lng = (destination or {}).get("lng")

    if api_key:
        try:
            if lat is not None and lng is not None:
                params = urllib.parse.urlencode(
                    {"lat": lat, "lon": lng, "appid": api_key, "units": "metric"}
                )
            else:
                params = urllib.parse.urlencode(
                    {"q": f"{target_city},IN", "appid": api_key, "units": "metric"}
                )
            url = f"https://api.openweathermap.org/data/2.5/weather?{params}"
            with urllib.request.urlopen(url, timeout=4) as response:
                payload = json.loads(response.read().decode("utf-8"))
                main = payload.get("main", {})
                weather_desc = (payload.get("weather") or [{}])[0].get("description", "Clear").title()
                wind_ms = payload.get("wind", {}).get("speed", 3.0)
                return {
                    "city": payload.get("name", target_city),
                    "tempC": round(float(main.get("temp", 24))),
                    "feelsLikeC": round(float(main.get("feels_like", 24))),
                    "condition": weather_desc,
                    "humidity": int(main.get("humidity", 60)),
                    "windKmh": round(float(wind_ms) * 3.6),
                    "seasonalNote": "Live atmospheric reading retrieved via OpenWeatherMap API.",
                    "isSample": False,
                    "sourceLabel": "Live Weather (OpenWeatherMap)",
                }
        except Exception:
            pass

    sample = (destination or {}).get("sampleWeather") or {
        "tempC": 24,
        "feelsLikeC": 25,
        "condition": "Pleasant & Partly Cloudy",
        "humidity": 62,
        "windKmh": 12,
        "seasonalNote": "Representative seasonal climate profile for trip planning.",
    }
    return {
        "city": target_city,
        "tempC": sample.get("tempC", 24),
        "feelsLikeC": sample.get("feelsLikeC", sample.get("tempC", 24)),
        "condition": sample.get("condition", "Pleasant"),
        "humidity": sample.get("humidity", 60),
        "windKmh": sample.get("windKmh", 12),
        "seasonalNote": sample.get("seasonalNote", "Sample seasonal climate overview."),
        "isSample": True,
        "sourceLabel": "Sample Weather Data (No Live API Key Configured)",
    }
