import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookmarkCheck,
  CheckCircle2,
  Download,
  Edit3,
  Hotel,
  Plus,
  Printer,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ErrorBanner, LoadingState } from '../components/StateFeedback';
import { tourmateApi } from '../services/api';
import { useApp } from '../context/AppContext';

const ACTIVITY_OPTIONS = [
  'Waterfalls',
  'Temples',
  'Parks',
  'Museums',
  'Restaurants',
  'Shopping Areas',
];

const STYLES = [
  { key: 'balanced', label: 'Balanced Explorer' },
  { key: 'relaxation', label: 'Slow & Scenic Relaxation' },
  { key: 'adventure', label: 'Adventure & Trails' },
  { key: 'culture', label: 'Heritage, Temples & Culture' },
  { key: 'budget', label: 'Smart Budget Backpacker' },
];

export default function TripGeneratorPage() {
  const navigate = useNavigate();
  const { saveItineraryRecord, showToast } = useApp();

  const [destinations, setDestinations] = useState([]);
  const [startingLocation, setStartingLocation] = useState('Bengaluru');
  const [destinationId, setDestinationId] = useState('coorg');
  const [stateFilter, setStateFilter] = useState('All');
  const [days, setDays] = useState(3);
  const [totalBudget, setTotalBudget] = useState(20000);
  const [travellers, setTravellers] = useState(2);
  const [travelStyle, setTravelStyle] = useState('balanced');
  const [preferredActivities, setPreferredActivities] = useState(['Waterfalls', 'Restaurants']);
  const [variant, setVariant] = useState(0);

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [customStopByDay, setCustomStopByDay] = useState({});
  const [editingKey, setEditingKey] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editNotes, setEditNotes] = useState('');

  useEffect(() => {
    tourmateApi
      .getDestinations({ sort: 'name' })
      .then(setDestinations)
      .catch(() => {});
  }, []);

  const runGenerator = async (nextVariant = variant) => {
    setLoading(true);
    setError('');
    try {
      const data = await tourmateApi.generateSmartTrip({
        startingLocation,
        destinationId: stateFilter !== 'All' && !destinationId ? '' : destinationId,
        state: stateFilter,
        days,
        totalBudget,
        travellers,
        travelStyle,
        preferredActivities,
        variant: nextVariant,
      });
      setPlan(data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runGenerator(0);
  }, []);

  const toggleActivity = (cat) => {
    setPreferredActivities((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const handleGenerateSubmit = (e) => {
    e.preventDefault();
    setVariant(0);
    runGenerator(0);
  };

  const handleRegenerate = () => {
    const nextVar = variant + 1;
    setVariant(nextVar);
    runGenerator(nextVar);
  };

  const handleAddStop = (dayNum) => {
    const title = (customStopByDay[dayNum] || '').trim();
    if (!title || !plan) return;
    setPlan((prev) => ({
      ...prev,
      itinerary: prev.itinerary.map((day) =>
        day.day !== dayNum
          ? day
          : {
              ...day,
              activities: [
                ...day.activities,
                {
                  slot: 'Custom Stop',
                  title,
                  category: 'Custom',
                  notes: 'Added by traveller.',
                  entryFee: 0,
                },
              ],
            }
      ),
    }));
    setCustomStopByDay((prev) => ({ ...prev, [dayNum]: '' }));
  };

  const handleRemoveStop = (dayNum, idx) => {
    setPlan((prev) => ({
      ...prev,
      itinerary: prev.itinerary.map((day) =>
        day.day !== dayNum
          ? day
          : { ...day, activities: day.activities.filter((_, i) => i !== idx) }
      ),
    }));
  };

  const startEdit = (dayNum, idx, act) => {
    setEditingKey(`${dayNum}-${idx}`);
    setEditTitle(act.title);
    setEditNotes(act.notes);
  };

  const saveEdit = (dayNum, idx) => {
    if (!editTitle.trim()) return;
    setPlan((prev) => ({
      ...prev,
      itinerary: prev.itinerary.map((day) =>
        day.day !== dayNum
          ? day
          : {
              ...day,
              activities: day.activities.map((a, i) =>
                i === idx ? { ...a, title: editTitle.trim(), notes: editNotes.trim() } : a
              ),
            }
      ),
    }));
    setEditingKey(null);
  };

  const handleSaveToPlanner = () => {
    if (!plan) return;
    const saved = saveItineraryRecord(plan);
    navigate(`/planner?savedId=${saved.savedId}`);
  };

  const handleExportText = () => {
    if (!plan) return;
    const lines = [
      `TourMate Smart Trip Plan: ${plan.destination.name} (${plan.days} Days)`,
      `From: ${plan.startingLocation} | Travellers: ${plan.travellers} | Style: ${plan.preference.label}`,
      `Suggested Hotel (Estimate): ${plan.recommendedHotel?.name || 'Local Stay'} (₹${plan.recommendedHotel?.pricePerNight || 3500}/night)`,
      `Estimated Cost: Stay ₹${plan.budgetEstimate.accommodation}, Food ₹${plan.budgetEstimate.food}, Transport ₹${plan.budgetEstimate.transportation}, Entry ₹${plan.budgetEstimate.entryFees}, Total ₹${plan.budgetEstimate.total}`,
      '',
      ...plan.itinerary.flatMap((d) => [
        `--- ${d.theme} ---`,
        ...d.activities.map((a) => `  [${a.slot}] ${a.title} (${a.category}) - ${a.notes}`),
        '',
      ]),
      `Note: ${plan.disclaimer}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tourmate-${plan.destination.id}-${plan.days}d-itinerary.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Itinerary exported as text file!');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 print:hidden">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-coastal-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-coastal-700 dark:bg-sky-950 dark:text-sky-300">
          <Sparkles className="h-3.5 w-3.5" />
          Rule-Based Smart Trip Generator
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-forest-900 dark:text-white sm:text-4xl">
          Smart Trip Generator
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600 dark:text-slate-300">
          Generate a complete Morning, Afternoon &amp; Evening itinerary with hotel suggestions and
          estimated expenses using TourMate&apos;s catalog data—then customize, print, export, or
          save directly into your Trip Planner.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleGenerateSubmit}
          className="h-fit space-y-4 rounded-2xl border border-sand-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900 lg:col-span-4 print:hidden"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Starting Location
            </label>
            <input
              type="text"
              value={startingLocation}
              onChange={(e) => setStartingLocation(e.target.value)}
              placeholder="e.g., Bengaluru, Mumbai, Delhi"
              className="input-surface mt-1 w-full px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Preferred Destination
            </label>
            <select
              value={destinationId}
              onChange={(e) => setDestinationId(e.target.value)}
              className="input-surface mt-1 w-full px-3 py-2 text-sm"
            >
              <option value="">Auto-pick from selected state</option>
              {destinations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.state})
                </option>
              ))}
            </select>
          </div>

          {!destinationId && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Preferred State
              </label>
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="input-surface mt-1 w-full px-3 py-2 text-sm"
              >
                <option value="All">Any State</option>
                <option value="Karnataka">Karnataka</option>
                <option value="Kerala">Kerala</option>
                <option value="Rajasthan">Rajasthan</option>
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="Goa">Goa</option>
                <option value="Himachal Pradesh">Himachal Pradesh</option>
                <option value="Uttarakhand">Uttarakhand</option>
              </select>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Days
              </label>
              <input
                type="number"
                min={1}
                max={7}
                value={days}
                onChange={(e) => setDays(Math.max(1, Math.min(7, Number(e.target.value) || 1)))}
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
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Budget (₹)
              </label>
              <input
                type="number"
                min={3000}
                step={500}
                value={totalBudget}
                onChange={(e) => setTotalBudget(Math.max(3000, Number(e.target.value) || 3000))}
                className="input-surface mt-1 w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Travel Style
            </label>
            <select
              value={travelStyle}
              onChange={(e) => setTravelStyle(e.target.value)}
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
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Preferred Activities
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ACTIVITY_OPTIONS.map((act) => {
                const active = preferredActivities.includes(act);
                return (
                  <button
                    key={act}
                    type="button"
                    onClick={() => toggleActivity(act)}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      active
                        ? 'bg-forest-700 text-white dark:bg-coastal-600'
                        : 'bg-sand-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {act}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button type="submit" className="btn-primary flex-1 text-xs">
              <Sparkles className="h-4 w-4" />
              Generate Trip
            </button>
            <button
              type="button"
              onClick={handleRegenerate}
              className="btn-secondary px-3 text-xs"
              title="Regenerate alternative order"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Output */}
        <div className="space-y-6 lg:col-span-8">
          {error && <ErrorBanner message={error} onRetry={() => runGenerator(variant)} />}

          {loading ? (
            <LoadingState message="Generating personalized day-wise itinerary..." />
          ) : (
            plan && (
              <>
                {/* Header Summary & Actions */}
                <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="text-xs font-semibold text-coastal-700 dark:text-sky-400">
                        {plan.startingLocation} → {plan.destination.name} ({plan.destination.state})
                      </span>
                      <h2 className="mt-1 font-display text-2xl font-bold text-forest-900 dark:text-white">
                        {plan.days}-Day {plan.preference.label} Itinerary
                      </h2>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {plan.travellers} traveller(s) · Target Budget ₹
                        {plan.targetBudget.toLocaleString('en-IN')}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 print:hidden">
                      <button type="button" onClick={handleSaveToPlanner} className="btn-primary text-xs">
                        <BookmarkCheck className="h-4 w-4" />
                        Save to Trip Planner
                      </button>
                      <button type="button" onClick={handleExportText} className="btn-secondary px-3 text-xs">
                        <Download className="h-4 w-4" />
                        Export
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="btn-secondary px-3 text-xs"
                      >
                        <Printer className="h-4 w-4" />
                        Print
                      </button>
                    </div>
                  </div>

                  {/* Cost Breakdown Strip */}
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
                    <div className="rounded-xl bg-sand-50 p-3 text-xs dark:bg-slate-800">
                      <span className="text-slate-500 dark:text-slate-400">Stay (Est.)</span>
                      <p className="mt-0.5 text-sm font-bold text-forest-900 dark:text-white">
                        ₹{plan.budgetEstimate.accommodation.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="rounded-xl bg-sand-50 p-3 text-xs dark:bg-slate-800">
                      <span className="text-slate-500 dark:text-slate-400">Food (Est.)</span>
                      <p className="mt-0.5 text-sm font-bold text-forest-900 dark:text-white">
                        ₹{plan.budgetEstimate.food.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="rounded-xl bg-sand-50 p-3 text-xs dark:bg-slate-800">
                      <span className="text-slate-500 dark:text-slate-400">Transport (Est.)</span>
                      <p className="mt-0.5 text-sm font-bold text-forest-900 dark:text-white">
                        ₹{plan.budgetEstimate.transportation.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="rounded-xl bg-sand-50 p-3 text-xs dark:bg-slate-800">
                      <span className="text-slate-500 dark:text-slate-400">Entry Fees</span>
                      <p className="mt-0.5 text-sm font-bold text-forest-900 dark:text-white">
                        ₹{plan.budgetEstimate.entryFees.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div
                      className={`rounded-xl p-3 text-xs ${
                        plan.budgetEstimate.withinBudget
                          ? 'bg-forest-50 text-forest-900 dark:bg-sky-950 dark:text-sky-200'
                          : 'bg-amber-50 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1 font-semibold">
                        {plan.budgetEstimate.withinBudget ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <AlertCircle className="h-3.5 w-3.5" />
                        )}
                        Total Est.
                      </span>
                      <p className="mt-0.5 text-sm font-bold">
                        ₹{plan.budgetEstimate.total.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  {plan.recommendedHotel && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sand-200 bg-sand-50 px-4 py-3 text-xs dark:border-slate-700 dark:bg-slate-800">
                      <div className="flex items-center gap-2">
                        <Hotel className="h-4 w-4 text-coastal-600 dark:text-sky-400" />
                        <span>
                          Suggested Stay (Estimate):{' '}
                          <strong className="text-forest-900 dark:text-white">
                            {plan.recommendedHotel.name}
                          </strong>{' '}
                          — ₹{plan.recommendedHotel.pricePerNight.toLocaleString('en-IN')}/night
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Not a confirmed reservation
                      </span>
                    </div>
                  )}

                  <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
                    {plan.disclaimer}
                  </p>
                </div>

                {/* Day Cards */}
                {plan.itinerary.map((day) => (
                  <div
                    key={day.day}
                    className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="mb-4 flex items-center justify-between border-b border-sand-100 pb-3 dark:border-slate-800">
                      <h3 className="text-base font-bold text-forest-900 dark:text-white">
                        {day.theme}
                      </h3>
                      <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-xs font-semibold text-forest-700 dark:bg-slate-800 dark:text-sky-300">
                        Day {day.day}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {day.activities.map((act, idx) => {
                        const key = `${day.day}-${idx}`;
                        const isEditing = editingKey === key;
                        return (
                          <div
                            key={key}
                            className="rounded-xl bg-sand-50 p-3.5 dark:bg-slate-800/80"
                          >
                            {isEditing ? (
                              <div className="space-y-2">
                                <input
                                  type="text"
                                  value={editTitle}
                                  onChange={(e) => setEditTitle(e.target.value)}
                                  className="input-surface w-full px-3 py-1.5 text-xs"
                                />
                                <textarea
                                  rows={2}
                                  value={editNotes}
                                  onChange={(e) => setEditNotes(e.target.value)}
                                  className="input-surface w-full px-3 py-1.5 text-xs"
                                />
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => saveEdit(day.day, idx)}
                                    className="btn-primary px-3 py-1 text-xs"
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingKey(null)}
                                    className="btn-secondary px-3 py-1 text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-bold text-coastal-700 dark:text-sky-400">
                                      {act.slot}
                                    </span>
                                    <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-200">
                                      {act.category}
                                    </span>
                                  </div>
                                  <h4 className="mt-1 text-sm font-bold text-forest-900 dark:text-white">
                                    {act.title}
                                  </h4>
                                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                                    {act.notes}
                                  </p>
                                </div>

                                <div className="flex shrink-0 gap-1 print:hidden">
                                  <button
                                    type="button"
                                    onClick={() => startEdit(day.day, idx, act)}
                                    aria-label="Edit activity"
                                    className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-forest-700 dark:hover:bg-slate-700"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveStop(day.day, idx)}
                                    aria-label="Remove activity"
                                    className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-rose-600 dark:hover:bg-slate-700"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-4 flex gap-2 print:hidden">
                      <input
                        type="text"
                        value={customStopByDay[day.day] || ''}
                        onChange={(e) =>
                          setCustomStopByDay((prev) => ({ ...prev, [day.day]: e.target.value }))
                        }
                        placeholder={`Add custom activity to Day ${day.day}...`}
                        className="input-surface flex-1 px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddStop(day.day)}
                        className="btn-secondary px-3 py-2 text-xs"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
}
