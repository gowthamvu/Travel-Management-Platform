import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CalendarCheck,
  CheckCircle2,
  Compass,
  Heart,
  MapPin,
  SlidersHorizontal,
  Sparkles,
  Wallet,
} from 'lucide-react';
import SafeImage from '../components/SafeImage';
import { EmptyState, ErrorBanner, LoadingState } from '../components/StateFeedback';
import { tourmateApi } from '../services/api';
import { useApp } from '../context/AppContext';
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

const STYLES = [
  { key: 'balanced', label: 'Balanced Explorer' },
  { key: 'relaxation', label: 'Slow & Scenic Relaxation' },
  { key: 'adventure', label: 'Adventure & Trails' },
  { key: 'culture', label: 'Heritage, Temples & Culture' },
  { key: 'budget', label: 'Smart Budget Backpacker' },
];

export default function RecommendationsPage() {
  const { isWishlisted, toggleWishlist } = useApp();

  const [budget, setBudget] = useState(18000);
  const [category, setCategory] = useState('All');
  const [days, setDays] = useState(3);
  const [style, setStyle] = useState('balanced');
  const [stateFilter, setStateFilter] = useState('All');
  const [travellers, setTravellers] = useState(2);

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRecommendations = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await tourmateApi.getRecommendations({
        budget,
        category,
        days,
        style,
        state: stateFilter,
        travellers,
      });
      setResults(data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchRecommendations();
    }, 200);
    return () => window.clearTimeout(timer);
  }, [budget, category, days, style, stateFilter, travellers]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-coastal-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-coastal-700 dark:bg-sky-950 dark:text-sky-300">
          <Sparkles className="h-3.5 w-3.5" />
          Rule-Based Weighted Scoring
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-forest-900 dark:text-white sm:text-4xl">
          Smart Destination Recommendations
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600 dark:text-slate-300">
          Destinations are scored out of 100 using a transparent rule-based formula: Category
          Match (35 pts), Budget Suitability (30 pts), Travel Style (20 pts), and Duration Fit
          (15 pts).
        </p>
      </div>

      {/* Input Form */}
      <div className="mb-8 grid gap-4 rounded-2xl border border-sand-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <Wallet className="h-3.5 w-3.5" /> Total Budget
            </span>
            <strong className="text-forest-800 dark:text-sky-300">
              ₹{budget.toLocaleString('en-IN')}
            </strong>
          </label>
          <input
            type="range"
            min={6000}
            max={60000}
            step={1000}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="mt-3 w-full accent-forest-700 dark:accent-coastal-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Preferred Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-surface mt-1 w-full px-3 py-2 text-sm"
          >
            {DESTINATION_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Travel Style
          </label>
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            className="input-surface mt-1 w-full px-3 py-2 text-sm"
          >
            {STYLES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Preferred State / Region
          </label>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="input-surface mt-1 w-full px-3 py-2 text-sm"
          >
            {STATES.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All Regions' : st}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Days
            </label>
            <input
              type="number"
              min={1}
              max={10}
              value={days}
              onChange={(e) => setDays(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
              className="input-surface mt-1 w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Travellers
            </label>
            <input
              type="number"
              min={1}
              max={12}
              value={travellers}
              onChange={(e) =>
                setTravellers(Math.max(1, Math.min(12, Number(e.target.value) || 1)))
              }
              className="input-surface mt-1 w-full px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6">
          <ErrorBanner message={error} onRetry={fetchRecommendations} />
        </div>
      )}

      {loading ? (
        <LoadingState message="Calculating weighted destination scores..." />
      ) : results.length === 0 ? (
        <EmptyState
          title="No destinations matched your state filter"
          description="Switch Preferred State back to 'All Regions' to see top-scoring matches across India."
          actionLabel="Show All Regions"
          onAction={() => setStateFilter('All')}
        />
      ) : (
        <div className="space-y-6">
          {results.slice(0, 9).map((item, idx) => {
            const dest = item.destination;
            const saved = isWishlisted('destination', dest.id);
            return (
              <article
                key={dest.id}
                className="overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="grid lg:grid-cols-12">
                  <div className="relative h-60 bg-sand-200 dark:bg-slate-800 lg:col-span-4 lg:h-auto">
                    <SafeImage
                      src={dest.image}
                      alt={dest.name}
                      fallbackTitle={dest.name}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-forest-900/90 px-3 py-1 text-xs font-bold text-white">
                      <Award className="h-3.5 w-3.5 text-amber-400" />#{idx + 1} Match ·{' '}
                      {item.score}/100
                    </span>
                  </div>

                  <div className="flex flex-col justify-between p-6 lg:col-span-8">
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 text-xs font-semibold text-coastal-700 dark:text-sky-400">
                            <MapPin className="h-3.5 w-3.5" />
                            <span>
                              {dest.city}, {dest.state}
                            </span>
                            <span>·</span>
                            <span>{dest.category}</span>
                            <span>·</span>
                            <span>Best: {dest.bestSeason}</span>
                          </div>
                          <h2 className="mt-1 font-display text-2xl font-bold text-forest-900 dark:text-white">
                            {dest.name}
                          </h2>
                        </div>

                        <div className="rounded-2xl bg-forest-50 px-4 py-2 text-right dark:bg-slate-800">
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Est. {days}-day trip ({travellers} pax)
                          </p>
                          <p className="text-lg font-bold text-forest-800 dark:text-sky-300">
                            ₹{item.estimatedBudget.total.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>

                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                        {dest.description}
                      </p>

                      {/* Score Breakdown Pills */}
                      <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          <SlidersHorizontal className="h-3 w-3 text-forest-700 dark:text-sky-400" />
                          Category: {item.scoreBreakdown.category}/35
                        </span>
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          Budget: {item.scoreBreakdown.budget}/30
                        </span>
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          Style: {item.scoreBreakdown.style}/20
                        </span>
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          Duration: {item.scoreBreakdown.duration}/15
                        </span>
                      </div>

                      {/* Reasons */}
                      <div className="mt-4 rounded-2xl bg-forest-50/70 p-3.5 dark:bg-slate-800/70">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-forest-800 dark:text-sky-300">
                          Why Recommended
                        </h3>
                        <ul className="mt-1.5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                          {item.reasons.map((reason) => (
                            <li key={reason} className="flex items-start gap-1.5">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-700 dark:text-sky-400" />
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Popular Attractions */}
                      {item.popularAttractions?.length > 0 && (
                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            Popular Attractions:
                          </span>
                          {item.popularAttractions.map((attr) => (
                            <span
                              key={attr.id}
                              className="rounded-full border border-sand-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            >
                              {attr.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2.5 border-t border-sand-100 pt-4 dark:border-slate-800">
                      <Link to={`/planner?destination=${dest.id}`} className="btn-primary text-xs">
                        <CalendarCheck className="h-4 w-4" />
                        Add to Trip Planner
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleWishlist('destination', dest)}
                        className="btn-secondary text-xs"
                      >
                        <Heart
                          className={`h-4 w-4 ${saved ? 'fill-rose-500 text-rose-500' : ''}`}
                        />
                        {saved ? 'Saved in Wishlist' : 'Save to Wishlist'}
                      </button>
                      <Link to={`/destinations/${dest.id}`} className="btn-secondary text-xs">
                        <Compass className="h-4 w-4" />
                        Full Guide
                      </Link>
                    </div>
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
