import { useEffect, useState } from 'react';
import { Filter, RotateCcw, Search } from 'lucide-react';
import DestinationCard from '../components/DestinationCard';
import { EmptyState, ErrorBanner, LoadingState } from '../components/StateFeedback';
import { tourmateApi } from '../services/api';
import { DESTINATION_CATEGORIES } from '../utils/homeData';

const STATES = [
  'All',
  'Karnataka',
  'Kerala',
  'Goa',
  'Tamil Nadu',
  'Rajasthan',
  'Himachal Pradesh',
  'Uttarakhand',
  'Uttar Pradesh',
  'West Bengal',
  'Assam',
  'Puducherry',
];

export default function DestinationsPage() {
  const [destinations, setDestinations] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [stateFilter, setStateFilter] = useState('All');
  const [sortBy, setSortBy] = useState('rating');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDestinations = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await tourmateApi.getDestinations({
        q: query,
        category,
        state: stateFilter,
        sort: sortBy,
      });
      setDestinations(data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadDestinations();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [query, category, stateFilter, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setStateFilter('All');
    setSortBy('rating');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-block rounded-full bg-coastal-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-coastal-700 dark:bg-sky-950 dark:text-sky-300">
          Destination Discovery
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-forest-900 dark:text-white sm:text-4xl">
          Explore Destinations Across India
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
          Filter by landscape category, state, or keyword to find hill stations, beaches,
          backwaters, temples, heritage palaces, and wildlife reserves.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="mb-8 space-y-4 rounded-2xl border border-sand-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Coorg, Udaipur, Alleppey, Rishikesh, Darjeeling..."
              className="input-surface w-full py-2.5 pl-10 pr-4 text-sm"
            />
          </div>

          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            aria-label="Filter by state"
            className="input-surface px-3.5 py-2.5 text-sm"
          >
            {STATES.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All States & UTs' : st}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort destinations"
            className="input-surface px-3.5 py-2.5 text-sm"
          >
            <option value="rating">Highest Rated</option>
            <option value="reviews">Most Reviewed</option>
            <option value="name">Name (A–Z)</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand-100 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Filter className="h-3.5 w-3.5" />
              Categories:
            </span>
            {DESTINATION_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  category === cat
                    ? 'bg-forest-700 text-white dark:bg-coastal-600'
                    : 'bg-sand-100 text-slate-700 hover:bg-sand-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {(query || category !== 'All' || stateFilter !== 'All') && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-coastal-700 hover:text-coastal-600 dark:text-sky-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear All
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-6">
          <ErrorBanner message={error} onRetry={loadDestinations} />
        </div>
      )}

      {loading ? (
        <LoadingState message="Fetching curated destinations from TourMate API..." />
      ) : destinations.length === 0 ? (
        <EmptyState
          title="No destinations matched"
          description="Try broadening your search keywords or resetting the category and state filters."
          actionLabel="Reset Filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      )}
    </div>
  );
}
