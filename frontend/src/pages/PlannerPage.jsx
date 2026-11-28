import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookmarkCheck,
  CalendarCheck,
  Hotel,
  Plus,
  Sparkles,
  Trash2,
  Utensils,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ErrorBanner, LoadingState } from '../components/StateFeedback';
import { tourmateApi } from '../services/api';
import { useApp } from '../context/AppContext';

const PREFERENCES = [
  { key: 'balanced', label: 'Balanced Explorer' },
  { key: 'relaxation', label: 'Slow & Scenic Relaxation' },
  { key: 'adventure', label: 'Adventure & Trails' },
  { key: 'culture', label: 'Heritage, Temples & Culture' },
  { key: 'budget', label: 'Smart Budget Backpacker' },
];

const CHART_COLORS = ['#1D4ED8', '#0284C7', '#0EA5E9', '#38BDF8'];

export default function PlannerPage() {
  const [searchParams] = useSearchParams();
  const { savedItineraries, saveItineraryRecord, deleteItineraryRecord } = useApp();

  const [destinations, setDestinations] = useState([]);
  const [destinationId, setDestinationId] = useState(
    searchParams.get('destination') || 'coorg'
  );
  const [days, setDays] = useState(3);
  const [travellers, setTravellers] = useState(2);
  const [preference, setPreference] = useState('balanced');
  const [activeTab, setActiveTab] = useState(
    searchParams.get('tab') === 'budget' ? 'budget' : 'itinerary'
  );

  const [plan, setPlan] = useState(null);
  const [customNoteByDay, setCustomNoteByDay] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [hotelPerNight, setHotelPerNight] = useState(4500);
  const [foodPerPersonDay, setFoodPerPersonDay] = useState(950);
  const [transportPerDay, setTransportPerDay] = useState(1100);
  const [entryFeeTotal, setEntryFeeTotal] = useState(300);
  const skipNextAutoGenerateRef = useRef(false);

  const loadSavedPlan = (item) => {
    if (!item) return;
    skipNextAutoGenerateRef.current = true;
    const savedDays = Math.max(1, Number(item.days || 3));
    const savedTravellers = Math.max(1, Number(item.travellers || 2));
    const savedRooms = Math.max(1, Math.ceil(savedTravellers / 2));

    if (item.destination?.id) setDestinationId(item.destination.id);
    setDays(savedDays);
    setTravellers(savedTravellers);
    if (item.preference?.key) setPreference(item.preference.key);

    const est = item.budgetEstimate || {};
    if (est.accommodation) {
      setHotelPerNight(Math.round(est.accommodation / (savedDays * savedRooms)));
    } else if (item.recommendedHotel?.pricePerNight) {
      setHotelPerNight(item.recommendedHotel.pricePerNight);
    }
    if (est.food) {
      setFoodPerPersonDay(Math.round(est.food / (savedTravellers * savedDays)));
    }
    if (est.transportation) {
      setTransportPerDay(Math.round(est.transportation / savedDays));
    }
    if (est.entryFees !== undefined) {
      setEntryFeeTotal(est.entryFees);
    }
    setPlan(item);
    setLoading(false);
  };

  useEffect(() => {
    tourmateApi
      .getDestinations()
      .then(setDestinations)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const requestedSavedId = searchParams.get('savedId');
    if (requestedSavedId) {
      const match = savedItineraries.find((s) => s.savedId === requestedSavedId);
      if (match) {
        loadSavedPlan(match);
      }
    }
  }, [searchParams, savedItineraries]);

  const generatePlan = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await tourmateApi.getItinerary({
        destinationId,
        days,
        preference,
        travellers,
      });
      setPlan(data);
      if (data.recommendedHotel?.pricePerNight) {
        setHotelPerNight(data.recommendedHotel.pricePerNight);
      }
      if (data.preference?.foodPerDay) {
        setFoodPerPersonDay(data.preference.foodPerDay);
      }
      if (data.preference?.transportPerDay) {
        setTransportPerDay(data.preference.transportPerDay);
      }
      setEntryFeeTotal(data.budgetEstimate?.entryFees ?? 200);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (skipNextAutoGenerateRef.current) {
      skipNextAutoGenerateRef.current = false;
      return;
    }
    generatePlan();
  }, [destinationId, days, preference, travellers]);

  const roomsNeeded = Math.max(1, Math.ceil(travellers / 2));

  const budgetBreakdown = useMemo(() => {
    const accommodation = Number(hotelPerNight) * Number(days) * roomsNeeded;
    const food = Number(foodPerPersonDay) * Number(travellers) * Number(days);
    const transportation = Number(transportPerDay) * Number(days);
    const entryFees = Number(entryFeeTotal);
    const total = accommodation + food + transportation + entryFees;
    return {
      accommodation,
      food,
      transportation,
      entryFees,
      total,
      perPerson: Math.round(total / Math.max(1, Number(travellers))),
      chartData: [
        { name: 'Stay', amount: accommodation },
        { name: 'Food', amount: food },
        { name: 'Transport', amount: transportation },
        { name: 'Entry Fees', amount: entryFees },
      ],
    };
  }, [hotelPerNight, foodPerPersonDay, transportPerDay, entryFeeTotal, days, travellers, roomsNeeded]);

  const addCustomActivity = (dayNum) => {
    const text = (customNoteByDay[dayNum] || '').trim();
    if (!text || !plan) return;
    setPlan((prev) => ({
      ...prev,
      itinerary: prev.itinerary.map((d) =>
        d.day !== dayNum
          ? d
          : {
              ...d,
              activities: [
                ...d.activities,
                {
                  slot: 'Custom Stop',
                  title: text,
                  category: 'Custom',
                  notes: 'Added by traveller in customized itinerary.',
                  entryFee: 0,
                },
              ],
            }
      ),
    }));
    setCustomNoteByDay((prev) => ({ ...prev, [dayNum]: '' }));
  };

  const removeActivity = (dayNum, idx) => {
    setPlan((prev) => ({
      ...prev,
      itinerary: prev.itinerary.map((d) =>
        d.day !== dayNum
          ? d
          : { ...d, activities: d.activities.filter((_, i) => i !== idx) }
      ),
    }));
  };

  const handleSaveItinerary = () => {
    if (!plan) return;
    saveItineraryRecord({
      ...plan,
      budgetEstimate: {
        roomsNeeded,
        accommodation: budgetBreakdown.accommodation,
        food: budgetBreakdown.food,
        transportation: budgetBreakdown.transportation,
        entryFees: budgetBreakdown.entryFees,
        total: budgetBreakdown.total,
        perPerson: budgetBreakdown.perPerson,
      },
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-block rounded-full bg-coastal-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-coastal-700 dark:bg-sky-950 dark:text-sky-300">
            Modules 7 &amp; 8
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-forest-900 dark:text-white sm:text-4xl">
            Smart Trip Planner &amp; Budget Calculator
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            Generate a tailored day-wise itinerary, customize activities, estimate full trip
            expenses, and save plans locally in your browser.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-sand-200 bg-white p-1 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setActiveTab('itinerary')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold ${
              activeTab === 'itinerary'
                ? 'bg-forest-700 text-white dark:bg-coastal-600'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <CalendarCheck className="h-4 w-4" />
            Day-Wise Itinerary
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('budget')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold ${
              activeTab === 'budget'
                ? 'bg-forest-700 text-white dark:bg-coastal-600'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Wallet className="h-4 w-4" />
            Budget Calculator
          </button>
        </div>
      </div>

      {/* Trip Controls */}
      <div className="mb-8 grid gap-4 rounded-2xl border border-sand-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Destination</label>
          <select
            value={destinationId}
            onChange={(e) => setDestinationId(e.target.value)}
            className="input-surface mt-1 w-full px-3 py-2.5 text-sm"
          >
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.state})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Duration (Days): <strong className="text-forest-800 dark:text-sky-300">{days}</strong>
          </label>
          <input
            type="range"
            min={1}
            max={7}
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="mt-3.5 w-full accent-forest-700 dark:accent-coastal-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Travellers</label>
          <input
            type="number"
            min={1}
            max={12}
            value={travellers}
            onChange={(e) => setTravellers(Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
            className="input-surface mt-1 w-full px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Travel Style</label>
          <select
            value={preference}
            onChange={(e) => setPreference(e.target.value)}
            className="input-surface mt-1 w-full px-3 py-2.5 text-sm"
          >
            {PREFERENCES.map((p) => (
              <option key={p.key} value={p.key}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="mb-6">
          <ErrorBanner message={error} onRetry={generatePlan} />
        </div>
      )}

      {loading ? (
        <LoadingState message="Building your smart itinerary and expense estimate..." />
      ) : activeTab === 'itinerary' && plan ? (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Day-wise Plan */}
          <div className="space-y-5 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <div>
                <h2 className="font-display text-xl font-bold text-forest-900 dark:text-white">
                  {days}-Day {plan.destination.name} Plan
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">{plan.preference.pace}</p>
              </div>
              <button type="button" onClick={handleSaveItinerary} className="btn-primary">
                <BookmarkCheck className="h-4 w-4" />
                Save to LocalStorage
              </button>
            </div>

            {plan.itinerary.map((dayPlan) => (
              <div
                key={dayPlan.day}
                className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-4 flex items-center justify-between border-b border-sand-100 pb-3 dark:border-slate-800">
                  <h3 className="text-base font-bold text-forest-900 dark:text-white">{dayPlan.theme}</h3>
                  <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-xs font-semibold text-forest-700 dark:bg-slate-800 dark:text-sky-300">
                    Day {dayPlan.day}
                  </span>
                </div>

                <div className="space-y-3">
                  {dayPlan.activities.map((act, idx) => (
                    <div
                      key={`${dayPlan.day}-${idx}`}
                      className="flex items-start justify-between gap-3 rounded-xl bg-sand-50 p-3.5 dark:bg-slate-800/80"
                    >
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-coastal-700 dark:text-sky-400">{act.slot}</span>
                          <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-200">
                            {act.category}
                          </span>
                          {act.entryFee > 0 && (
                            <span className="text-[11px] font-semibold text-forest-700 dark:text-sky-300">
                              Entry: ₹{act.entryFee}
                            </span>
                          )}
                        </div>
                        <h4 className="mt-1 text-sm font-bold text-forest-900 dark:text-white">{act.title}</h4>
                        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{act.notes}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeActivity(dayPlan.day, idx)}
                        aria-label="Remove activity"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-rose-600 dark:hover:bg-slate-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Customize Day */}
                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={customNoteByDay[dayPlan.day] || ''}
                    onChange={(e) =>
                      setCustomNoteByDay((prev) => ({ ...prev, [dayPlan.day]: e.target.value }))
                    }
                    placeholder={`Add custom stop or restaurant to Day ${dayPlan.day}...`}
                    className="input-surface flex-1 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => addCustomActivity(dayPlan.day)}
                    className="btn-secondary px-3 py-2 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Stop
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {plan.recommendedHotel && (
              <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-coastal-700 dark:text-sky-400">
                  <Hotel className="h-4 w-4" /> Suggested Stay
                </div>
                <h3 className="mt-2 text-base font-bold text-forest-900 dark:text-white">
                  {plan.recommendedHotel.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{plan.recommendedHotel.location}</p>
                <p className="mt-2 text-sm font-bold text-forest-800 dark:text-sky-300">
                  ₹{plan.recommendedHotel.pricePerNight.toLocaleString('en-IN')} / night
                </p>
                <Link
                  to={`/hotels?destination=${plan.destination.id}`}
                  className="btn-secondary mt-3 w-full py-2 text-xs"
                >
                  Compare Hotels
                </Link>
              </div>
            )}

            <div className="rounded-2xl border border-sand-200 bg-gradient-to-br from-forest-800 to-coastal-700 p-5 text-white shadow-card dark:border-slate-700">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-100">
                  <Sparkles className="h-4 w-4 text-sky-200" />
                  Estimated Trip Total
                </span>
                <span className="text-xs text-sky-100">{travellers} traveller(s)</span>
              </div>
              <p className="mt-2 font-display text-3xl font-bold">
                ₹{budgetBreakdown.total.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-sky-100">
                Approx. ₹{budgetBreakdown.perPerson.toLocaleString('en-IN')} per person
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('budget')}
                className="mt-4 w-full rounded-xl bg-white px-4 py-2 text-xs font-bold text-forest-900 hover:bg-sky-50"
              >
                Open Detailed Budget Calculator
              </button>
            </div>

            <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-bold text-forest-900 dark:text-white">
                Saved Itineraries ({savedItineraries.length})
              </h3>
              {savedItineraries.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Click &ldquo;Save to LocalStorage&rdquo; to bookmark customized plans here.
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {savedItineraries.map((item) => (
                    <div
                      key={item.savedId}
                      className="flex items-center justify-between gap-2 rounded-xl bg-sand-50 p-3 dark:bg-slate-800"
                    >
                      <button
                        type="button"
                        onClick={() => loadSavedPlan(item)}
                        className="text-left"
                      >
                        <p className="text-xs font-bold text-forest-900 dark:text-white">
                          {item.days}D {item.destination?.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {item.travellers} pax · ₹
                          {Number(item.budgetEstimate?.total || 0).toLocaleString('en-IN')}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteItineraryRecord(item.savedId)}
                        aria-label="Delete saved itinerary"
                        className="p-1 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Detailed Budget Calculator Tab */
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-xl font-bold text-forest-900 dark:text-white">
              Adjust Expense Assumptions
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Auto-seeded from {plan?.destination?.name || 'selected destination'} rates for{' '}
              {days} day(s), {travellers} traveller(s), and {roomsNeeded} room(s).
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Hotel Rate (per room / night)</span>
                  <span className="text-forest-800 dark:text-sky-300">₹{hotelPerNight.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={1500}
                  max={15000}
                  step={250}
                  value={hotelPerNight}
                  onChange={(e) => setHotelPerNight(Number(e.target.value))}
                  className="mt-2 w-full accent-forest-700 dark:accent-coastal-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <Utensils className="h-3.5 w-3.5" /> Food (per person / day)
                  </span>
                  <span className="text-forest-800 dark:text-sky-300">₹{foodPerPersonDay.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={400}
                  max={3000}
                  step={50}
                  value={foodPerPersonDay}
                  onChange={(e) => setFoodPerPersonDay(Number(e.target.value))}
                  className="mt-2 w-full accent-forest-700 dark:accent-coastal-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Local Transportation (per day)</span>
                  <span className="text-forest-800 dark:text-sky-300">₹{transportPerDay.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={300}
                  max={4000}
                  step={100}
                  value={transportPerDay}
                  onChange={(e) => setTransportPerDay(Number(e.target.value))}
                  className="mt-2 w-full accent-forest-700 dark:accent-coastal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Attraction Entry &amp; Activity Fees (Total ₹)
                </label>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={entryFeeTotal}
                  onChange={(e) => setEntryFeeTotal(Math.max(0, Number(e.target.value) || 0))}
                  className="input-surface mt-1 w-full px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold text-forest-900 dark:text-white">
                  Expense Breakdown
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Total for {travellers} traveller(s) over {days} day(s)
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-forest-800 dark:text-sky-300">
                  ₹{budgetBreakdown.total.toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  ₹{budgetBreakdown.perPerson.toLocaleString('en-IN')} / person
                </p>
              </div>
            </div>

            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetBreakdown.chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" strokeOpacity={0.25} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip formatter={(val) => `₹${Number(val).toLocaleString('en-IN')}`} />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                    {budgetBreakdown.chartData.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-sand-100 pt-4 text-xs dark:border-slate-800">
              <div className="rounded-xl bg-sand-50 p-3 dark:bg-slate-800">
                <dt className="text-slate-500 dark:text-slate-400">Accommodation ({roomsNeeded} room)</dt>
                <dd className="mt-0.5 text-sm font-bold text-forest-900 dark:text-white">
                  ₹{budgetBreakdown.accommodation.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="rounded-xl bg-sand-50 p-3 dark:bg-slate-800">
                <dt className="text-slate-500 dark:text-slate-400">Food &amp; Dining</dt>
                <dd className="mt-0.5 text-sm font-bold text-forest-900 dark:text-white">
                  ₹{budgetBreakdown.food.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="rounded-xl bg-sand-50 p-3 dark:bg-slate-800">
                <dt className="text-slate-500 dark:text-slate-400">Local Transportation</dt>
                <dd className="mt-0.5 text-sm font-bold text-forest-900 dark:text-white">
                  ₹{budgetBreakdown.transportation.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="rounded-xl bg-sand-50 p-3 dark:bg-slate-800">
                <dt className="text-slate-500 dark:text-slate-400">Attractions &amp; Entry</dt>
                <dd className="mt-0.5 text-sm font-bold text-forest-900 dark:text-white">
                  ₹{budgetBreakdown.entryFees.toLocaleString('en-IN')}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
