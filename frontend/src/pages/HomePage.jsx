import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Sparkles,
  MapPin,
  TrendingUp,
  CalendarCheck,
  Wallet,
  Map,
  RotateCcw,
  Clock,
} from 'lucide-react';
import SafeImage from '../components/SafeImage';
import SectionHeader from '../components/SectionHeader';
import DestinationCard from '../components/DestinationCard';
import HotelCard from '../components/HotelCard';
import AttractionCard from '../components/AttractionCard';
import { tourmateApi } from '../services/api';
import {
  DESTINATION_CATEGORIES,
  HOME_DESTINATIONS,
  TOP_RATED_HOTELS,
  RECOMMENDED_ATTRACTIONS,
  FEATURED_EXPERIENCES,
} from '../utils/homeData';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1600&q=80';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [destinations, setDestinations] = useState(HOME_DESTINATIONS);
  const [hotels, setHotels] = useState(TOP_RATED_HOTELS);
  const [attractions, setAttractions] = useState(RECOMMENDED_ATTRACTIONS);

  useEffect(() => {
    let active = true;
    Promise.all([tourmateApi.getDestinations(), tourmateApi.getTrending()])
      .then(([destList, trendingData]) => {
        if (!active) return;
        if (Array.isArray(destList) && destList.length > 0) {
          setDestinations(destList);
        }
        if (trendingData?.hotels?.length) {
          setHotels(trendingData.hotels);
        }
        if (trendingData?.attractions?.length) {
          setAttractions(trendingData.attractions);
        }
      })
      .catch(() => {
        // Keep curated fallback cards seamlessly if backend isn't running yet
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredDestinations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return destinations
      .filter((dest) => {
        const matchesCategory =
          selectedCategory === 'All' || dest.category === selectedCategory;
        const matchesQuery =
          !query ||
          dest.name.toLowerCase().includes(query) ||
          dest.city.toLowerCase().includes(query) ||
          dest.state.toLowerCase().includes(query) ||
          dest.category.toLowerCase().includes(query);
        return matchesCategory && matchesQuery;
      })
      .slice(0, 6);
  }, [destinations, searchQuery, selectedCategory]);

  const trendingLocations = useMemo(
    () => destinations.filter((dest) => dest.trending).slice(0, 4),
    [destinations]
  );

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const target = document.getElementById('popular-destinations');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-forest-900 text-white">
        <div className="absolute inset-0">
          <SafeImage
            src={HERO_IMAGE}
            alt="Scenic Indian heritage and landscape"
            fallbackTitle="Explore Incredible Destinations"
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-900/95 via-forest-800/85 to-coastal-700/55" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-sky-100 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-coastal-500" />
              Smart Tourism Discovery &amp; Trip Planning
            </span>

            <h1 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Discover India&apos;s Finest Escapes with Confidence.
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-sky-100/90 sm:text-lg">
              Explore misty coffee hills, heritage palaces, backwaters, coastal retreats,
              top-rated stays, nearby attractions, and day-wise itineraries across 20 Indian
              destinations.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 flex flex-col gap-2 rounded-2xl border border-white/15 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900 sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3 py-2">
                <Search className="h-5 w-5 shrink-0 text-forest-700 dark:text-sky-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search city, state, or destination (e.g., Udaipur, Alleppey, Coorg)..."
                  aria-label="Search destinations by city, state, or location"
                  className="w-full bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none dark:text-slate-100"
                />
              </div>
              <button type="submit" className="btn-primary whitespace-nowrap px-6 py-3">
                Search Destinations
              </button>
            </form>

            {/* Quick Category Pills */}
            <div className="mt-5 flex flex-wrap gap-2">
              {DESTINATION_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? 'bg-coastal-600 text-white shadow-sm'
                        : 'bg-white/15 text-sky-100 hover:bg-white/25'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Quick Action CTAs */}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/planner"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-forest-900 transition-colors hover:bg-sky-50"
              >
                <CalendarCheck className="h-4 w-4 text-forest-700" />
                Plan Smart Itinerary
              </Link>
              <Link
                to="/map"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                <Map className="h-4 w-4 text-sky-200" />
                Explore Interactive Map
              </Link>
              <Link
                to="/planner?tab=budget"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                <Wallet className="h-4 w-4 text-sky-200" />
                Estimate Budget
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section
        id="popular-destinations"
        className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8"
      >
        <SectionHeader
          eyebrow="Curated Collection"
          title="Popular Destinations"
          subtitle="Handpicked destinations across Karnataka, Kerala, Goa, Tamil Nadu, Rajasthan, Himachal, Uttarakhand, and more."
          actionLabel="View all destinations"
          actionTo="/destinations"
        />

        {(searchQuery || selectedCategory !== 'All') && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-200 bg-white px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-900">
            <span className="text-slate-600 dark:text-slate-300">
              Showing{' '}
              <strong className="text-forest-900 dark:text-white">
                {filteredDestinations.length}
              </strong>{' '}
              matching destination(s)
              {searchQuery && (
                <>
                  {' '}
                  for{' '}
                  <strong className="text-forest-800 dark:text-sky-300">
                    &ldquo;{searchQuery}&rdquo;
                  </strong>
                </>
              )}
              {selectedCategory !== 'All' && (
                <>
                  {' '}
                  in{' '}
                  <strong className="text-coastal-700 dark:text-sky-400">
                    {selectedCategory}
                  </strong>
                </>
              )}
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-coastal-700 hover:text-coastal-600 dark:text-sky-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          </div>
        )}

        {filteredDestinations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-sand-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
            <MapPin className="mx-auto h-10 w-10 text-sand-300 dark:text-slate-600" />
            <h3 className="mt-3 text-lg font-bold text-forest-900 dark:text-white">
              No destinations match your search
            </h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Try searching for Coorg, Udaipur, Alleppey, Hampi, Munnar, Goa, or reset your
              category filter.
            </p>
            <button type="button" onClick={resetFilters} className="btn-primary mt-5">
              Show All Destinations
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDestinations.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        )}
      </section>

      {/* Trending Tourist Locations */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-sand-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-coastal-100 text-coastal-700 dark:bg-sky-950 dark:text-sky-300">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-forest-900 dark:text-white">
                  Trending Tourist Locations
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Most searched and highest-rated getaways this season
                </p>
              </div>
            </div>
            <Link
              to="/destinations"
              className="text-sm font-semibold text-coastal-700 hover:text-coastal-600 dark:text-sky-400"
            >
              Explore trending →
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trendingLocations.map((loc, index) => (
              <Link
                key={loc.id}
                to={`/destinations/${loc.id}`}
                className="group flex items-center gap-3.5 rounded-2xl border border-sand-200 bg-sand-50 p-3 transition-all hover:border-forest-600 hover:bg-forest-50/50 dark:border-slate-800 dark:bg-slate-800/70 dark:hover:border-coastal-500"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-forest-700 text-xs font-bold text-white dark:bg-coastal-600">
                  #{index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-bold text-forest-900 group-hover:text-forest-700 dark:text-white dark:group-hover:text-sky-300">
                    {loc.name}
                  </h3>
                  <p className="truncate text-xs text-slate-600 dark:text-slate-400">
                    {loc.state} · ★ {Number(loc.rating || 0).toFixed(1)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Top-Rated Hotels */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Comfortable Stays"
          title="Top-Rated Hotels & Resorts"
          subtitle="Compare nightly rates, verified guest ratings, and essential amenities near top destinations."
          actionLabel="Browse all hotels"
          actionTo="/hotels"
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {hotels.map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} />
          ))}
        </div>
      </section>

      {/* Recommended Attractions */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Nearby Highlights"
          title="Recommended Attractions"
          subtitle="Waterfalls, ancient temples, botanical parks, and heritage markets close to your stay."
          actionLabel="See on interactive map"
          actionTo="/map"
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {attractions.map((attraction) => (
            <AttractionCard key={attraction.id} attraction={attraction} />
          ))}
        </div>
      </section>

      {/* Featured Travel Experiences */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Local Immersion"
          title="Featured Travel Experiences"
          subtitle="Go beyond sightseeing with curated trails, heritage walks, and regional culinary stops."
          actionLabel="Build your itinerary"
          actionTo="/planner"
        />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {FEATURED_EXPERIENCES.map((exp) => (
            <div
              key={exp.id}
              className="flex flex-col justify-between rounded-2xl border border-sand-200 bg-white p-5 shadow-card transition-all hover:border-coastal-500 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <span className="inline-block rounded-full bg-forest-50 px-2.5 py-1 text-xs font-semibold text-forest-700 dark:bg-slate-800 dark:text-sky-300">
                  {exp.tag}
                </span>
                <h3 className="mt-3 text-lg font-bold text-forest-900 dark:text-white">
                  {exp.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-coastal-700 dark:text-sky-400">
                  {exp.region}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {exp.summary}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-sand-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Clock className="h-3.5 w-3.5 text-forest-700 dark:text-sky-400" />
                  {exp.duration}
                </span>
                <Link
                  to="/planner"
                  className="font-semibold text-forest-700 hover:text-coastal-600 dark:text-sky-400"
                >
                  Add to plan →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
