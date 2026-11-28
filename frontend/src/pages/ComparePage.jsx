import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  CloudSun,
  GitCompare,
  Heart,
  Hotel,
  MapPin,
  Sparkles,
  Star,
} from 'lucide-react';
import SafeImage from '../components/SafeImage';
import { ErrorBanner, LoadingState } from '../components/StateFeedback';
import { tourmateApi } from '../services/api';
import { useApp } from '../context/AppContext';

export default function ComparePage() {
  const { isWishlisted, toggleWishlist } = useApp();

  const [allDestinations, setAllDestinations] = useState([]);
  const [selectedIds, setSelectedIds] = useState(['coorg', 'hampi', 'udaipur']);
  const [compared, setCompared] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    tourmateApi
      .getDestinations({ sort: 'name' })
      .then(setAllDestinations)
      .catch(() => {});
  }, []);

  const loadComparison = async (ids) => {
    const valid = ids.filter(Boolean);
    if (valid.length < 2) return;
    setLoading(true);
    setError('');
    try {
      const data = await tourmateApi.compareDestinations(valid, { days: 3, travellers: 2 });
      setCompared(data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComparison(selectedIds);
  }, [selectedIds]);

  const handleSlotChange = (index, value) => {
    setSelectedIds((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-coastal-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-coastal-700 dark:bg-sky-950 dark:text-sky-300">
          <GitCompare className="h-3.5 w-3.5" />
          Side-by-Side Comparison
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-forest-900 dark:text-white sm:text-4xl">
          Compare Destinations
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Select two or three destinations to compare budgets, best seasons, attractions, hotels,
          highlights, and weather side by side.
        </p>
      </div>

      {/* Selector Bar */}
      <div className="mb-8 grid gap-4 rounded-2xl border border-sand-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900 md:grid-cols-3">
        {[0, 1, 2].map((slot) => (
          <div key={slot}>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Destination {slot + 1} {slot === 2 && '(Optional)'}
            </label>
            <select
              value={selectedIds[slot] || ''}
              onChange={(e) => handleSlotChange(slot, e.target.value)}
              className="input-surface mt-1 w-full px-3 py-2.5 text-sm"
            >
              {slot === 2 && <option value="">— Compare 2 Only —</option>}
              {allDestinations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.state})
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-6">
          <ErrorBanner message={error} onRetry={() => loadComparison(selectedIds)} />
        </div>
      )}

      {loading ? (
        <LoadingState message="Building side-by-side destination comparison..." />
      ) : (
        <div
          className={`grid gap-6 ${
            compared.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {compared.map((item) => {
            const saved = isWishlisted('destination', item.id);
            return (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="relative h-48 bg-sand-200 dark:bg-slate-800">
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    fallbackTitle={item.name}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-forest-800 dark:bg-slate-900/90 dark:text-sky-300">
                    {item.category}
                  </span>
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-forest-900/85 px-2.5 py-1 text-xs font-semibold text-white">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {Number(item.rating).toFixed(1)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col space-y-4 p-6">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-coastal-700 dark:text-sky-400">
                      <MapPin className="h-3.5 w-3.5" />
                      {item.city}, {item.state}
                    </div>
                    <h2 className="mt-1 font-display text-xl font-bold text-forest-900 dark:text-white">
                      {item.name}
                    </h2>
                  </div>

                  {/* Key Comparison Rows */}
                  <dl className="space-y-3 border-t border-sand-100 pt-4 text-xs dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-500 dark:text-slate-400">Est. 3-Day Budget (2 pax)</dt>
                      <dd className="text-sm font-bold text-forest-800 dark:text-sky-300">
                        ₹{Number(item.estimatedBudget?.total || 0).toLocaleString('en-IN')}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-500 dark:text-slate-400">Best Visiting Season</dt>
                      <dd className="font-semibold text-forest-900 dark:text-white">
                        {item.bestSeason}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-500 dark:text-slate-400">Nearby Hotels</dt>
                      <dd className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
                        <Hotel className="h-3.5 w-3.5 text-coastal-600 dark:text-sky-400" />
                        {item.hotels.length} (₹{item.hotelPriceRange.min.toLocaleString('en-IN')}–₹
                        {item.hotelPriceRange.max.toLocaleString('en-IN')})
                      </dd>
                    </div>
                  </dl>

                  {/* Weather */}
                  {item.weather && (
                    <div className="rounded-2xl bg-coastal-50 p-3.5 text-xs dark:bg-slate-800">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 font-bold text-forest-900 dark:text-white">
                          <CloudSun className="h-4 w-4 text-coastal-600 dark:text-sky-400" />
                          {item.weather.tempC}°C · {item.weather.condition}
                        </span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-slate-700 dark:text-amber-300">
                          {item.weather.isSample ? 'Sample' : 'Live'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                        Humidity {item.weather.humidity}% · Wind {item.weather.windKmh} km/h
                      </p>
                    </div>
                  )}

                  {/* Attractions */}
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Attractions ({item.attractions.length})
                    </h3>
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                      {item.attractions.slice(0, 4).map((attr) => (
                        <li key={attr.id} className="flex items-center justify-between gap-2">
                          <span className="truncate">• {attr.name}</span>
                          <span className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
                            {attr.category}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Activities / Highlights */}
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Activities &amp; Highlights
                    </h3>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {item.highlights.map((hl) => (
                        <span
                          key={hl}
                          className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-2.5 py-0.5 text-[11px] font-medium text-forest-800 dark:bg-slate-800 dark:text-sky-200"
                        >
                          <Sparkles className="h-3 w-3 text-coastal-600 dark:text-sky-400" />
                          {hl}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-auto flex flex-wrap gap-2 border-t border-sand-100 pt-4 dark:border-slate-800">
                    <Link
                      to={`/planner?destination=${item.id}`}
                      className="btn-primary flex-1 py-2 text-xs"
                    >
                      <CalendarCheck className="h-3.5 w-3.5" />
                      Plan Trip
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleWishlist('destination', item)}
                      className="btn-secondary px-3 py-2 text-xs"
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${saved ? 'fill-rose-500 text-rose-500' : ''}`}
                      />
                      {saved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
