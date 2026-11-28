# TourMate – Smart Tourism Discovery and Recommendation Platform

TourMate is a full-stack tourism promotion and discovery web application built with **React (Vite + Tailwind CSS)** on the frontend and **Python Flask** on the backend, using structured JSON files for curated seed data and browser `localStorage` for user-generated persistence (no external database).

## Implemented Modules

1. **Home Page (`/`)**: Hero search across cities/states/categories, popular destinations, trending locations, top-rated hotels, recommended attractions, and featured experiences.
2. **Destination Discovery (`/destinations`, `/destinations/:id`)**: Search, multi-category & state filters, sorting, and rich detail guides.
3. **Hotel Recommendations (`/hotels`)**: Filter by destination, budget slider, rating, and facilities (Wi-Fi, Parking, Restaurant, Pool); sort by price/rating; map view; demo booking enquiry modal (no real payments).
4. **Nearby Tourist Attractions & Interactive Map (`/map`)**: Leaflet + OpenStreetMap with colour-coded destination/hotel/attraction pins, Haversine radius exploration, browser geolocation support, and external OpenStreetMap directions.
5. **Rating & Feedback System**: 1–5 star ratings and validated written reviews persisted to `backend/data/reviews.json` (with automatic average rating recalculation) and LocalStorage feedback history.
6. **Smart Trip Planner & Budget Calculator (`/planner`)**: Rule-based day-wise itinerary generator, customizable stops, LocalStorage itinerary saving, and interactive Recharts expense breakdown.
7. **Weather Information**: Uses OpenWeatherMap when `OPENWEATHER_API_KEY` or `VITE_OPENWEATHER_API_KEY` is provided; otherwise displays clearly labelled **Sample Weather Data**.
8. **Traveller Community (`/community`)**: Travel feed with post creation, photo URLs, destination tags, likes, and comments persisted in LocalStorage.
9. **Wishlist (`/wishlist`)**: Save and remove favourite destinations, hotels, and attractions in LocalStorage.
10. **Demo User Authentication (`/login`)**: Clearly labelled LocalStorage-based demo login/registration (`demo@tourmate.in` / `demo123` or `admin@tourmate.in` / `admin123`).
11. **Protected Demo Admin Dashboard (`/admin`)**: Recharts analytics and JSON catalog CRUD management backed by Flask APIs.
12. **Smart Destination Recommendations (`/recommendations`)**: Transparent rule-based 100-point weighted scoring (`GET /api/recommendations`) with wishlist and trip-planner integration.
13. **Destination Comparison (`/compare`)**: Side-by-side comparison of 2–3 destinations across budget, weather, attractions, hotels, and activities (`GET /api/compare`).
14. **Smart Trip Generator (`/ai-trip-generator`)**: Rule-based Morning/Afternoon/Evening itinerary generator (`POST /api/trip/generate`) with inline editing, export/print, and saving directly into Trip Planner storage.

## Running Locally

### 1. Start the Flask Backend (`http://localhost:5000`)

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Run backend tests:
```powershell
pytest -v
```

### 2. Start the React Frontend (`http://localhost:5173`)

```powershell
cd frontend
npm install
npm run dev
```
