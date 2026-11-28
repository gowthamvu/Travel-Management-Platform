import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CalendarCheck,
  ExternalLink,
  Heart,
  MapPin,
  Sparkles,
  Star,
} from 'lucide-react';
import SafeImage from '../components/SafeImage';
import WeatherWidget from '../components/WeatherWidget';
import HotelCard from '../components/HotelCard';
import AttractionCard from '../components/AttractionCard';
import InteractiveMap, {
  buildGoogleDirectionsUrl,
  buildGoogleMapsSearchUrl,
} from '../components/InteractiveMap';
import ReviewSection from '../components/ReviewSection';
import BookingModal from '../components/BookingModal';
import { ErrorBanner, LoadingState } from '../components/StateFeedback';
import { tourmateApi } from '../services/api';
import { useApp } from '../context/AppContext';

const ATTRACTION_CATEGORIES = [
  'All',
  'Waterfalls',
  'Temples',
  'Parks',
  'Museums',
  'Restaurants',
  'Shopping Areas',
];

export default function DestinationDetailPage() {
  const { id } = useParams();
  const { isWishlisted, toggleWishlist } = useApp();
  const [detail, setDetail] = useState(null);
  const [attractionCategory, setAttractionCategory] = useState('All');
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await tourmateApi.getDestinationById(id);
      setDetail(data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  const filteredAttractions = useMemo(() => {
    const list = detail?.attractions || [];
    if (attractionCategory === 'All') return list;
    return list.filter((a) => a.category === attractionCategory);
  }, [detail, attractionCategory]);

  const mapMarkers = useMemo(() => {
    if (!detail) return [];
    return [
      {
        id: detail.id,
        type: 'destination',
        name: detail.name,
        subtitle: `${detail.city}, ${detail.state}`,
        lat: detail.lat,
        lng: detail.lng,
      },
      ...(detail.hotels || []).map((h) => ({
        id: h.id,
        type: 'hotel',
        name: h.name,
        subtitle: `₹${h.pricePerNight}/night · ★ ${h.rating}`,
        lat: h.lat,
        lng: h.lng,
      })),
      ...(detail.attractions || []).map((a) => ({
        id: a.id,
        type: 'attraction',
        name: a.name,
        subtitle: `${a.category} · ${a.distanceKm} km`,
        lat: a.lat,
        lng: a.lng,
      })),
    ];
  }, [detail]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <LoadingState message="Loading destination guide, nearby stays, and weather..." />
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <ErrorBanner message={error || 'Destination not found.'} onRetry={loadDetail} />
        <Link to="/destinations" className="btn-secondary mt-6">
          <ArrowLeft className="h-4 w-4" />
          Back to Destinations
        </Link>
      </div>
    );
  }

  const saved = isWishlisted('destination', detail.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/destinations"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-coastal-600 dark:text-sky-400"
      >
        <ArrowLeft className="h-4 w-4" />
        All Destinations
      </Link>

      {/* Hero Overview */}
      <section className="overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="grid lg:grid-cols-5">
          <div className="relative h-72 bg-sand-200 dark:bg-slate-800 lg:col-span-3 lg:h-auto lg:min-h-[380px]">
            <SafeImage
              src={detail.image}
              alt={detail.name}
              fallbackTitle={detail.name}
              className="h-full w-full object-cover"
            />
            <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-forest-800 shadow-sm dark:bg-slate-900/90 dark:text-sky-300">
              {detail.category}
            </span>
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-2">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-coastal-700 dark:text-sky-400">
                  <MapPin className="h-4 w-4" />
                  {detail.city}, {detail.state}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-3 py-1 text-xs font-bold text-forest-800 dark:bg-slate-800 dark:text-sky-300">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {Number(detail.rating || 0).toFixed(1)} ({detail.reviewsCount} reviews)
                </span>
              </div>

              <h1 className="mt-3 font-display text-3xl font-bold text-forest-900 dark:text-white">
                {detail.name}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {detail.description}
              </p>

              <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                <Calendar className="h-4 w-4 text-forest-700 dark:text-sky-400" />
                Best time to visit:{' '}
                <strong className="text-forest-900 dark:text-white">{detail.bestSeason}</strong>
              </div>

              {detail.highlights?.length > 0 && (
                <div className="mt-5">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Top Highlights
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {detail.highlights.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-3 py-1 text-xs font-medium text-forest-800 dark:bg-slate-800 dark:text-sky-200"
                      >
                        <Sparkles className="h-3 w-3 text-coastal-600 dark:text-sky-400" />
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5 border-t border-sand-100 pt-5 dark:border-slate-800">
              <Link to={`/planner?destination=${detail.id}`} className="btn-primary flex-1">
                <CalendarCheck className="h-4 w-4" />
                Plan This Trip
              </Link>
              <button
                type="button"
                onClick={() => toggleWishlist('destination', detail)}
                className="btn-secondary"
              >
                <Heart className={`h-4 w-4 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
                {saved ? 'Saved' : 'Wishlist'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Weather + Map */}
      <section className="mt-10 grid gap-6 lg:grid-cols-3">
        <div className="space-y-4">
          <WeatherWidget weather={detail.weather} />
          <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-forest-900 dark:text-white">
              Coordinates &amp; Quick Stats
            </h3>
            <dl className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex justify-between">
                <dt>Latitude / Longitude</dt>
                <dd className="font-mono font-semibold text-forest-800 dark:text-sky-300">
                  {detail.lat}, {detail.lng}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Nearby Stays</dt>
                <dd className="font-semibold text-forest-800 dark:text-sky-300">
                  {detail.hotels?.length || 0}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Nearby Attractions</dt>
                <dd className="font-semibold text-forest-800 dark:text-sky-300">
                  {detail.attractions?.length || 0}
                </dd>
              </div>
            </dl>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link
                to={`/map?destination=${detail.id}`}
                className="btn-secondary py-2 text-xs"
              >
                Full Map Explorer
              </Link>
              <a
                href={buildGoogleDirectionsUrl(detail.lat, detail.lng)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary py-2 text-xs"
              >
                Google Maps
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <a
                href={buildGoogleMapsSearchUrl(`hotels near ${detail.city}`, detail.lat, detail.lng)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-sand-200 px-2.5 py-1.5 text-[11px] font-semibold text-coastal-700 hover:bg-forest-50 dark:border-slate-700 dark:text-sky-400 dark:hover:bg-slate-800"
              >
                Nearest Google Hotels
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href={buildGoogleMapsSearchUrl(`tourist places near ${detail.city}`, detail.lat, detail.lng)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-sand-200 px-2.5 py-1.5 text-[11px] font-semibold text-coastal-700 hover:bg-forest-50 dark:border-slate-700 dark:text-sky-400 dark:hover:bg-slate-800"
              >
                Nearest Google Places
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <InteractiveMap
            center={[detail.lat, detail.lng]}
            zoom={11}
            markers={mapMarkers}
            heightClass="h-[380px]"
          />
        </div>
      </section>

      {/* Nearby Hotels */}
      <section className="mt-12">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-forest-900 dark:text-white">
              Recommended Hotels near {detail.city}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Compare prices and submit a demo stay enquiry without real payment.
            </p>
          </div>
          <Link
            to={`/hotels?destination=${detail.id}`}
            className="text-sm font-semibold text-coastal-700 dark:text-sky-400"
          >
            Filter all stays →
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(detail.hotels || []).map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} onEnquire={setSelectedHotel} />
          ))}
        </div>
      </section>

      {/* Nearby Attractions */}
      <section className="mt-12">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-forest-900 dark:text-white">
              Nearby Tourist Attractions
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Explore viewpoints, temples, waterfalls, parks, museums, and local eateries.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ATTRACTION_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setAttractionCategory(cat)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  attractionCategory === cat
                    ? 'bg-forest-700 text-white dark:bg-coastal-600'
                    : 'border border-sand-200 bg-white text-slate-600 hover:bg-sand-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredAttractions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-sand-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            No attractions in &ldquo;{attractionCategory}&rdquo; for this destination. Choose
            &ldquo;All&rdquo; to see every nearby highlight.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredAttractions.map((attr) => (
              <AttractionCard key={attr.id} attraction={attr} />
            ))}
          </div>
        )}
      </section>

      {/* Ratings & Reviews */}
      <section className="mt-14 border-t border-sand-200 pt-10 dark:border-slate-800">
        <ReviewSection
          targetType="destination"
          targetId={detail.id}
          targetName={detail.name}
          reviews={detail.reviews || []}
          onReviewSubmitted={loadDetail}
        />
      </section>

      <BookingModal hotel={selectedHotel} onClose={() => setSelectedHotel(null)} />
    </div>
  );
}
