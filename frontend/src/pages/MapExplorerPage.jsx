import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Compass,
  ExternalLink,
  Globe,
  LocateFixed,
  Navigation,
  Wallet,
} from 'lucide-react';
import InteractiveMap, {
  buildGoogleDirectionsUrl,
  buildGoogleMapsSearchUrl,
  buildOsmDirectionsUrl,
} from '../components/InteractiveMap';
import { ErrorBanner, LoadingState } from '../components/StateFeedback';
import { useGeolocation } from '../hooks/useGeolocation';
import { tourmateApi } from '../services/api';

const ATTRACTION_FILTERS = [
  'All',
  'Waterfalls',
  'Temples',
  'Parks',
  'Museums',
  'Restaurants',
  'Shopping Areas',
];

export default function MapExplorerPage() {
  const [searchParams] = useSearchParams();
  const { coords, loading: geoLoading, error: geoError, requestLocation, clearCoords } =
    useGeolocation();

  const [destinations, setDestinations] = useState([]);
  const [selectedDestId, setSelectedDestId] = useState(
    searchParams.get('destination') || 'coorg'
  );
  const [radiusKm, setRadiusKm] = useState(40);
  const [maxBudget, setMaxBudget] = useState(10000);
  const [liveMode, setLiveMode] = useState(true);
  const [showHotels, setShowHotels] = useState(true);
  const [showAttractions, setShowAttractions] = useState(true);
  const [attractionCategory, setAttractionCategory] = useState('All');
  const [nearbyData, setNearbyData] = useState(null);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    tourmateApi
      .getDestinations()
      .then(setDestinations)
      .catch(() => {});
  }, []);

  const loadNearby = async () => {
    setLoading(true);
    setError('');
    try {
      const baseParams = coords
        ? { lat: coords.lat, lng: coords.lng, radiusKm: Math.min(radiusKm, 80) }
        : { destinationId: selectedDestId, radiusKm };

      if (liveMode) {
        const data = await tourmateApi.getLiveNearby({
          ...baseParams,
          maxBudget,
          preferLive: true,
        });
        setNearbyData(data);
      } else {
        const data = await tourmateApi.getNearby(baseParams);
        setNearbyData({
          ...data,
          source: 'curated_catalog',
          sourceLabel: 'Curated Local Catalog',
          hotels: (data.hotels || []).filter(
            (h) => Number(h.pricePerNight || 0) <= maxBudget
          ),
        });
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNearby();
  }, [selectedDestId, radiusKm, maxBudget, liveMode, coords]);

  const markers = useMemo(() => {
    if (!nearbyData) return [];
    const list = [];

    (nearbyData.destinations || []).forEach((d) => {
      list.push({
        id: d.id,
        type: 'destination',
        name: d.name,
        subtitle: `${d.city}, ${d.state} · ★ ${d.rating}`,
        description: d.description,
        lat: d.lat,
        lng: d.lng,
        distanceKm: d.calculatedDistanceKm,
      });
    });

    if (showHotels) {
      (nearbyData.hotels || []).forEach((h) => {
        list.push({
          id: h.id,
          type: 'hotel',
          name: h.name,
          subtitle: `${h.budgetNote || `₹${h.pricePerNight}/night`} · ${h.location}`,
          description: h.description || h.budgetNote || 'Nearby stay option',
          lat: h.lat,
          lng: h.lng,
          distanceKm: h.calculatedDistanceKm,
          googleMapsUrl: h.googleMapsUrl,
          budgetTier: h.budgetTier,
        });
      });
    }

    if (showAttractions) {
      (nearbyData.attractions || [])
        .filter((a) => attractionCategory === 'All' || a.category === attractionCategory)
        .forEach((a) => {
          list.push({
            id: a.id,
            type: 'attraction',
            name: a.name,
            subtitle: `${a.category} · ${a.calculatedDistanceKm} km away`,
            description: a.description,
            lat: a.lat,
            lng: a.lng,
            distanceKm: a.calculatedDistanceKm,
            googleMapsUrl: a.googleMapsUrl,
          });
        });
    }

    return list;
  }, [nearbyData, showHotels, showAttractions, attractionCategory]);

  const mapCenter = nearbyData?.origin
    ? [nearbyData.origin.lat, nearbyData.origin.lng]
    : [12.4244, 75.7382];

  const googleLinks = nearbyData?.googleSearchLinks || {
    hotels: buildGoogleMapsSearchUrl(
      `hotels near ${nearbyData?.origin?.name || 'Karnataka'}`,
      mapCenter[0],
      mapCenter[1]
    ),
    budgetHotels: buildGoogleMapsSearchUrl(
      `budget hotels near ${nearbyData?.origin?.name || 'Karnataka'}`,
      mapCenter[0],
      mapCenter[1]
    ),
    attractions: buildGoogleMapsSearchUrl(
      `tourist attractions near ${nearbyData?.origin?.name || 'Karnataka'}`,
      mapCenter[0],
      mapCenter[1]
    ),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-block rounded-full bg-coastal-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-coastal-700 dark:bg-sky-950 dark:text-sky-300">
            Interactive Map &amp; Google Nearby Discovery
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-forest-900 dark:text-white">
            Explore Nearest Places, Hotels &amp; Budgets
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Discover nearest hotels with budget estimates and attractions via Google Places /
            OpenStreetMap, or open live results directly on Google Maps.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={requestLocation}
            disabled={geoLoading}
            className="btn-primary"
          >
            <LocateFixed className="h-4 w-4" />
            {geoLoading ? 'Locating...' : 'Use My Location'}
          </button>
          {coords && (
            <button type="button" onClick={clearCoords} className="btn-secondary">
              Back to Destination View
            </button>
          )}
        </div>
      </div>

      {/* Live Source Banner + Direct Google Maps Actions */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-coastal-200 bg-coastal-50/70 p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <Globe className="h-5 w-5 shrink-0 text-forest-700 dark:text-sky-400" />
          <div className="text-xs">
            <span className="font-bold text-forest-900 dark:text-white">
              Source: {nearbyData?.sourceLabel || 'Loading...'}
            </span>
            <p className="text-slate-600 dark:text-slate-400">
              Toggle between live Google/OSM discovery and curated catalog, or open Google Maps
              directly for real-time room tariffs.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setLiveMode((v) => !v)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
              liveMode
                ? 'bg-forest-700 text-white dark:bg-coastal-600'
                : 'border border-sand-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {liveMode ? 'Live Nearby: ON' : 'Curated Catalog Only'}
          </button>
          <a
            href={googleLinks.hotels}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            Google Hotels
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href={googleLinks.budgetHotels}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            Google Budget Stays
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href={googleLinks.attractions}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            Google Places
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {geoError && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
          {geoError}
        </div>
      )}

      {/* Controls */}
      <div className="mb-6 grid gap-4 rounded-2xl border border-sand-200 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900 md:grid-cols-5">
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Focus Destination
          </label>
          <select
            value={selectedDestId}
            disabled={Boolean(coords)}
            onChange={(e) => {
              setSelectedDestId(e.target.value);
              setSelectedMarker(null);
            }}
            className="input-surface mt-1 w-full px-3 py-2 text-sm disabled:opacity-60"
          >
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.state})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Radius: <strong className="text-forest-800 dark:text-sky-300">{radiusKm} km</strong>
          </label>
          <input
            type="range"
            min={5}
            max={80}
            step={5}
            value={radiusKm}
            onChange={(e) => setRadiusKm(Number(e.target.value))}
            className="mt-3 w-full accent-forest-700 dark:accent-coastal-500"
          />
        </div>

        <div>
          <label className="flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <Wallet className="h-3.5 w-3.5" />
            Max Hotel Budget:{' '}
            <strong className="text-forest-800 dark:text-sky-300">
              ₹{maxBudget.toLocaleString('en-IN')}
            </strong>
          </label>
          <input
            type="range"
            min={1500}
            max={12000}
            step={500}
            value={maxBudget}
            onChange={(e) => setMaxBudget(Number(e.target.value))}
            className="mt-3 w-full accent-forest-700 dark:accent-coastal-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Attraction Type
          </label>
          <select
            value={attractionCategory}
            onChange={(e) => setAttractionCategory(e.target.value)}
            className="input-surface mt-1 w-full px-3 py-2 text-sm"
          >
            {ATTRACTION_FILTERS.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => setShowHotels((v) => !v)}
            className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold ${
              showHotels
                ? 'border-coastal-600 bg-coastal-50 text-coastal-700 dark:bg-sky-950 dark:text-sky-300'
                : 'border-sand-300 text-slate-500 dark:border-slate-700 dark:text-slate-400'
            }`}
          >
            Hotels ({nearbyData?.hotels?.length || 0})
          </button>
          <button
            type="button"
            onClick={() => setShowAttractions((v) => !v)}
            className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold ${
              showAttractions
                ? 'border-amber-600 bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                : 'border-sand-300 text-slate-500 dark:border-slate-700 dark:text-slate-400'
            }`}
          >
            Places ({nearbyData?.attractions?.length || 0})
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6">
          <ErrorBanner message={error} onRetry={loadNearby} />
        </div>
      )}

      {loading ? (
        <LoadingState message="Fetching nearest places, hotels, and budget estimates..." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <InteractiveMap
              center={mapCenter}
              zoom={11}
              markers={markers}
              userCoords={coords}
              selectedMarkerId={selectedMarker?.id}
              onSelectMarker={setSelectedMarker}
              heightClass="h-[540px]"
            />
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
              {selectedMarker ? (
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block rounded-full bg-forest-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-forest-800 dark:bg-slate-800 dark:text-sky-300">
                      {selectedMarker.type}
                    </span>
                    {selectedMarker.budgetTier && (
                      <span className="rounded-full bg-coastal-100 px-2.5 py-0.5 text-[11px] font-bold text-coastal-700 dark:bg-sky-950 dark:text-sky-300">
                        {selectedMarker.budgetTier}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-forest-900 dark:text-white">
                    {selectedMarker.name}
                  </h2>
                  <p className="text-xs font-medium text-coastal-700 dark:text-sky-400">
                    {selectedMarker.subtitle}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {selectedMarker.description}
                  </p>
                  {selectedMarker.distanceKm !== undefined && (
                    <p className="mt-2 text-xs font-semibold text-forest-700 dark:text-sky-300">
                      Distance: {selectedMarker.distanceKm} km from{' '}
                      {coords ? 'your location' : nearbyData?.origin?.name}
                    </p>
                  )}
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <a
                      href={buildOsmDirectionsUrl(
                        selectedMarker.lat,
                        selectedMarker.lng,
                        coords
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary py-2 text-xs"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      OSM Route
                    </a>
                    <a
                      href={
                        selectedMarker.googleMapsUrl ||
                        buildGoogleDirectionsUrl(selectedMarker.lat, selectedMarker.lng, coords)
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary py-2 text-xs"
                    >
                      Google Maps
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ) : (
                <div className="py-4 text-center">
                  <Compass className="mx-auto h-8 w-8 text-coastal-600 dark:text-sky-400" />
                  <h2 className="mt-2 text-sm font-bold text-forest-900 dark:text-white">
                    Select a Pin on the Map
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Tap any marker or choose an item below to inspect budget, distance, and
                    Google/OSM directions.
                  </p>
                </div>
              )}
            </div>

            <div className="max-h-[320px] space-y-2 overflow-y-auto rounded-2xl border border-sand-200 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Places in Radius ({markers.length})
              </h3>
              {markers.map((m) => (
                <button
                  key={`${m.type}-${m.id}`}
                  type="button"
                  onClick={() => setSelectedMarker(m)}
                  className={`w-full rounded-xl border p-3 text-left transition-colors ${
                    selectedMarker?.id === m.id
                      ? 'border-forest-700 bg-forest-50 dark:border-coastal-500 dark:bg-slate-800'
                      : 'border-sand-100 bg-sand-50 hover:bg-sand-100 dark:border-slate-800 dark:bg-slate-800/60 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-forest-900 dark:text-white">
                      {m.name}
                    </span>
                    {m.distanceKm !== undefined && (
                      <span className="text-[11px] font-semibold text-coastal-700 dark:text-sky-400">
                        {m.distanceKm} km
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {m.subtitle}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
