import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { List, Map as MapIcon, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import HotelCard from '../components/HotelCard';
import BookingModal from '../components/BookingModal';
import InteractiveMap from '../components/InteractiveMap';
import { EmptyState, ErrorBanner, LoadingState } from '../components/StateFeedback';
import { tourmateApi } from '../services/api';
import { useApp } from '../context/AppContext';

const FACILITY_OPTIONS = ['Wi-Fi', 'Parking', 'Restaurant', 'Pool'];

export default function HotelsPage() {
  const [searchParams] = useSearchParams();
  const { enquiries } = useApp();

  const [destinations, setDestinations] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [query, setQuery] = useState('');
  const [destinationId, setDestinationId] = useState(
    searchParams.get('destination') || 'All'
  );
  const [maxPrice, setMaxPrice] = useState(10000);
  const [minRating, setMinRating] = useState(0);
  const [facilities, setFacilities] = useState([]);
  const [sortBy, setSortBy] = useState('rating');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    tourmateApi
      .getDestinations()
      .then(setDestinations)
      .catch(() => {});
  }, []);

  const loadHotels = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await tourmateApi.getHotels({
        q: query,
        destinationId: destinationId === 'All' ? '' : destinationId,
        maxPrice,
        minRating: minRating || undefined,
        facilities: facilities.join(','),
        sort: sortBy,
      });
      setHotels(data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadHotels();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [query, destinationId, maxPrice, minRating, facilities, sortBy]);

  const toggleFacility = (facility) => {
    setFacilities((prev) =>
      prev.includes(facility) ? prev.filter((f) => f !== facility) : [...prev, facility]
    );
  };

  const resetFilters = () => {
    setQuery('');
    setDestinationId('All');
    setMaxPrice(10000);
    setMinRating(0);
    setFacilities([]);
    setSortBy('rating');
  };

  const mapMarkers = useMemo(
    () =>
      hotels.map((h) => ({
        id: h.id,
        type: 'hotel',
        name: h.name,
        subtitle: `₹${h.pricePerNight}/night · ${h.location}`,
        lat: h.lat,
        lng: h.lng,
      })),
    [hotels]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-block rounded-full bg-coastal-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-coastal-700 dark:bg-sky-950 dark:text-sky-300">
            Hotel Recommendations
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-forest-900 dark:text-white sm:text-4xl">
            Curated Stays &amp; Resorts
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            Filter stays by destination, nightly budget, rating, and amenities. Submit a demo
            booking enquiry with zero real payment processing.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-sand-200 bg-white p-1 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold ${
              viewMode === 'grid'
                ? 'bg-forest-700 text-white dark:bg-coastal-600'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <List className="h-4 w-4" />
            Grid View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold ${
              viewMode === 'map'
                ? 'bg-forest-700 text-white dark:bg-coastal-600'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <MapIcon className="h-4 w-4" />
            Map View
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-8 space-y-4 rounded-2xl border border-sand-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search hotel or area..."
              className="input-surface w-full py-2.5 pl-10 pr-3 text-sm"
            />
          </div>

          <select
            value={destinationId}
            onChange={(e) => setDestinationId(e.target.value)}
            aria-label="Filter by destination"
            className="input-surface px-3 py-2.5 text-sm"
          >
            <option value="All">All Destinations</option>
            {destinations.map((dest) => (
              <option key={dest.id} value={dest.id}>
                {dest.name}
              </option>
            ))}
          </select>

          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            aria-label="Minimum hotel rating"
            className="input-surface px-3 py-2.5 text-sm"
          >
            <option value={0}>Any Rating</option>
            <option value={4.5}>4.5★ and above</option>
            <option value={4.7}>4.7★ and above</option>
            <option value={4.8}>4.8★ and above</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort hotels"
            className="input-surface px-3 py-2.5 text-sm"
          >
            <option value="rating">Top Rated First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        <div className="flex flex-col gap-4 border-t border-sand-100 pt-4 dark:border-slate-800 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Facilities:
            </span>
            {FACILITY_OPTIONS.map((fac) => {
              const active = facilities.includes(fac);
              return (
                <button
                  key={fac}
                  type="button"
                  onClick={() => toggleFacility(fac)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-forest-700 text-white dark:bg-coastal-600'
                      : 'bg-sand-100 text-slate-700 hover:bg-sand-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {fac}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Max Budget:{' '}
              <strong className="text-forest-800 dark:text-sky-300">
                ₹{maxPrice.toLocaleString('en-IN')}
              </strong>
            </label>
            <input
              type="range"
              min={2000}
              max={10000}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="accent-forest-700 dark:accent-coastal-500"
            />
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-coastal-700 dark:text-sky-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6">
          <ErrorBanner message={error} onRetry={loadHotels} />
        </div>
      )}

      {loading ? (
        <LoadingState message="Finding stays matching your budget and facilities..." />
      ) : hotels.length === 0 ? (
        <EmptyState
          title="No hotels match these filters"
          description="Try raising your maximum nightly budget or removing a facility filter."
          actionLabel="Reset Hotel Filters"
          onAction={resetFilters}
        />
      ) : viewMode === 'map' ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <InteractiveMap markers={mapMarkers} heightClass="h-[520px]" />
          </div>
          <div className="max-h-[520px] space-y-3 overflow-y-auto pr-1">
            {hotels.map((hotel) => (
              <div
                key={hotel.id}
                className="rounded-2xl border border-sand-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-forest-900 dark:text-white">
                      {hotel.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{hotel.location}</p>
                  </div>
                  <span className="text-sm font-bold text-forest-800 dark:text-sky-300">
                    ₹{hotel.pricePerNight.toLocaleString('en-IN')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedHotel(hotel)}
                  className="btn-primary mt-3 w-full py-1.5 text-xs"
                >
                  Demo Booking Enquiry
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {hotels.map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} onEnquire={setSelectedHotel} />
          ))}
        </div>
      )}

      {/* Demo Booking Enquiries History */}
      {enquiries.length > 0 && (
        <section className="mt-14 rounded-2xl border border-sand-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-forest-900 dark:text-white">
            Your Demo Booking Enquiries ({enquiries.length})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Stored locally in LocalStorage for demonstration (no payment processed).
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {enquiries.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-sand-200 bg-sand-50 p-3.5 dark:border-slate-700 dark:bg-slate-800"
              >
                <h3 className="text-sm font-bold text-forest-900 dark:text-white">
                  {item.hotelName}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Check-in: {item.checkIn} · {item.nights} night(s) · {item.guests} guest(s)
                </p>
                <p className="mt-1 text-xs font-bold text-forest-700 dark:text-sky-300">
                  Est. ₹{Number(item.estimatedTotal).toLocaleString('en-IN')}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <BookingModal hotel={selectedHotel} onClose={() => setSelectedHotel(null)} />
    </div>
  );
}
