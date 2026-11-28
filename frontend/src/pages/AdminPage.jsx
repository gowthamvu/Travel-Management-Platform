import { useEffect, useState } from 'react';
import {
  Building2,
  Compass,
  Lock,
  MapPin,
  PlusCircle,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ErrorBanner, LoadingState } from '../components/StateFeedback';
import { tourmateApi } from '../services/api';
import { useApp } from '../context/AppContext';

const PIE_COLORS = ['#1D4ED8', '#0284C7', '#0EA5E9', '#38BDF8', '#6366F1', '#1E3A8A', '#0369A1'];

export default function AdminPage() {
  const { user, loginDemo, wishlist, communityPosts, enquiries, showToast } = useApp();

  const [stats, setStats] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [destForm, setDestForm] = useState({
    name: '',
    city: '',
    state: 'Karnataka',
    category: 'Nature',
    description: '',
    bestSeason: 'Oct – Mar',
  });

  const [hotelForm, setHotelForm] = useState({
    name: '',
    destinationId: 'coorg',
    location: '',
    pricePerNight: 4200,
    facilities: 'Wi-Fi, Parking, Restaurant',
  });

  const isAdmin = user?.role === 'admin';

  const loadAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, destRes, hotelRes] = await Promise.all([
        tourmateApi.getStatistics(),
        tourmateApi.getDestinations(),
        tourmateApi.getHotels(),
      ]);
      setStats(statsRes);
      setDestinations(destRes);
      setHotels(hotelRes);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    } else {
      setLoading(false);
    }
  }, [isAdmin]);

  const handleAddDestination = async (e) => {
    e.preventDefault();
    try {
      await tourmateApi.adminCreateDestination(destForm);
      showToast(`Added ${destForm.name} to backend JSON catalog!`);
      setDestForm({
        name: '',
        city: '',
        state: 'Karnataka',
        category: 'Nature',
        description: '',
        bestSeason: 'Oct – Mar',
      });
      loadAdminData();
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not add destination.', 'info');
    }
  };

  const handleDeleteDestination = async (id) => {
    try {
      await tourmateApi.adminDeleteDestination(id);
      showToast(`Removed destination '${id}'.`, 'info');
      loadAdminData();
    } catch (err) {
      showToast(err.response?.data?.error || 'Delete failed.', 'info');
    }
  };

  const handleAddHotel = async (e) => {
    e.preventDefault();
    try {
      await tourmateApi.adminCreateHotel({
        ...hotelForm,
        pricePerNight: Number(hotelForm.pricePerNight),
        facilities: hotelForm.facilities
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      showToast(`Added ${hotelForm.name} to backend JSON catalog!`);
      setHotelForm({
        name: '',
        destinationId: 'coorg',
        location: '',
        pricePerNight: 4200,
        facilities: 'Wi-Fi, Parking, Restaurant',
      });
      loadAdminData();
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not add hotel.', 'info');
    }
  };

  const handleDeleteHotel = async (id) => {
    try {
      await tourmateApi.adminDeleteHotel(id);
      showToast(`Removed hotel '${id}'.`, 'info');
      loadAdminData();
    } catch (err) {
      showToast(err.response?.data?.error || 'Delete failed.', 'info');
    }
  };

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-sand-200 bg-white p-8 text-center shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-coastal-100 text-coastal-700 dark:bg-sky-950 dark:text-sky-300">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-forest-900 dark:text-white">
            Protected Demo Admin Interface
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Sign in with the demo administrator account (<code>admin@tourmate.in</code> /{' '}
            <code>admin123</code>) to view platform analytics and manage JSON catalog records.
          </p>
          <button
            type="button"
            onClick={() => loginDemo('admin@tourmate.in', 'admin123')}
            className="btn-primary mt-6 w-full"
          >
            <ShieldCheck className="h-4 w-4" />
            Unlock Demo Admin Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <LoadingState message="Loading analytics and catalog statistics..." />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-coastal-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-coastal-700 dark:bg-sky-950 dark:text-sky-300">
            <ShieldCheck className="h-3.5 w-3.5" /> Protected Demo Admin
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-forest-900 dark:text-white">
            TourMate Analytics &amp; JSON Catalog Manager
          </h1>
        </div>
      </div>

      {error && (
        <div className="mb-6">
          <ErrorBanner message={error} onRetry={loadAdminData} />
        </div>
      )}

      {stats && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <MapPin className="h-5 w-5 text-forest-700 dark:text-sky-400" />
              <p className="mt-2 text-3xl font-bold text-forest-900 dark:text-white">
                {stats.totals.destinations}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Destinations in JSON</p>
            </div>
            <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <Building2 className="h-5 w-5 text-coastal-600 dark:text-sky-400" />
              <p className="mt-2 text-3xl font-bold text-forest-900 dark:text-white">{stats.totals.hotels}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hotels (Avg ★ {stats.totals.averageHotelRating})
              </p>
            </div>
            <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <Star className="h-5 w-5 text-amber-500" />
              <p className="mt-2 text-3xl font-bold text-forest-900 dark:text-white">{stats.totals.reviews}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Reviews (Dest Avg ★ {stats.totals.averageDestinationRating})
              </p>
            </div>
            <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <Compass className="h-5 w-5 text-coastal-500" />
              <p className="mt-2 text-3xl font-bold text-forest-900 dark:text-white">
                {wishlist.length + communityPosts.length + enquiries.length}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Local User Activity (Wishlist / Posts / Enquiries)
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-forest-900 dark:text-white">
                Destinations by Category
              </h2>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.destinationsByCategory}
                      dataKey="count"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      outerRadius={88}
                      label={(entry) => `${entry.category} (${entry.count})`}
                    >
                      {stats.destinationsByCategory.map((entry, idx) => (
                        <Cell key={entry.category} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-forest-900 dark:text-white">
                Rating Distribution (Reviews)
              </h2>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.ratingDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" strokeOpacity={0.25} />
                    <XAxis dataKey="stars" tick={{ fontSize: 12, fill: '#64748B' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#1D4ED8" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}

      {/* JSON Catalog Management */}
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-forest-900 dark:text-white">Manage Destinations JSON</h2>
          <form onSubmit={handleAddDestination} className="mt-4 grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Destination Name"
              value={destForm.name}
              onChange={(e) => setDestForm((p) => ({ ...p, name: e.target.value }))}
              className="input-surface px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="City"
              value={destForm.city}
              onChange={(e) => setDestForm((p) => ({ ...p, city: e.target.value }))}
              className="input-surface px-3 py-2 text-xs"
            />
            <select
              value={destForm.state}
              onChange={(e) => setDestForm((p) => ({ ...p, state: e.target.value }))}
              className="input-surface px-3 py-2 text-xs"
            >
              <option>Karnataka</option>
              <option>Kerala</option>
              <option>Goa</option>
              <option>Tamil Nadu</option>
              <option>Rajasthan</option>
              <option>Himachal Pradesh</option>
              <option>Uttarakhand</option>
              <option>Uttar Pradesh</option>
              <option>West Bengal</option>
              <option>Assam</option>
              <option>Puducherry</option>
            </select>
            <select
              value={destForm.category}
              onChange={(e) => setDestForm((p) => ({ ...p, category: e.target.value }))}
              className="input-surface px-3 py-2 text-xs"
            >
              <option>Nature</option>
              <option>Beaches</option>
              <option>Mountains</option>
              <option>Historical Places</option>
              <option>Temples</option>
              <option>Adventure</option>
              <option>Wildlife</option>
            </select>
            <input
              type="text"
              required
              placeholder="Short description"
              value={destForm.description}
              onChange={(e) => setDestForm((p) => ({ ...p, description: e.target.value }))}
              className="input-surface px-3 py-2 text-xs sm:col-span-2"
            />
            <button type="submit" className="btn-primary sm:col-span-2 py-2 text-xs">
              <PlusCircle className="h-4 w-4" />
              Add Destination to JSON
            </button>
          </form>

          <div className="mt-5 max-h-64 space-y-2 overflow-y-auto">
            {destinations.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between rounded-xl bg-sand-50 px-3.5 py-2 text-xs dark:bg-slate-800"
              >
                <div>
                  <strong className="text-forest-900 dark:text-white">{d.name}</strong>{' '}
                  <span className="text-slate-500 dark:text-slate-400">
                    ({d.state} · {d.category})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteDestination(d.id)}
                  aria-label={`Delete ${d.name}`}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-forest-900 dark:text-white">Manage Hotels JSON</h2>
          <form onSubmit={handleAddHotel} className="mt-4 grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Hotel Name"
              value={hotelForm.name}
              onChange={(e) => setHotelForm((p) => ({ ...p, name: e.target.value }))}
              className="input-surface px-3 py-2 text-xs"
            />
            <select
              value={hotelForm.destinationId}
              onChange={(e) => setHotelForm((p) => ({ ...p, destinationId: e.target.value }))}
              className="input-surface px-3 py-2 text-xs"
            >
              {destinations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Location (e.g., Madikeri, Coorg)"
              value={hotelForm.location}
              onChange={(e) => setHotelForm((p) => ({ ...p, location: e.target.value }))}
              className="input-surface px-3 py-2 text-xs"
            />
            <input
              type="number"
              required
              min={500}
              placeholder="Price per night (₹)"
              value={hotelForm.pricePerNight}
              onChange={(e) => setHotelForm((p) => ({ ...p, pricePerNight: e.target.value }))}
              className="input-surface px-3 py-2 text-xs"
            />
            <button type="submit" className="btn-primary sm:col-span-2 py-2 text-xs">
              <PlusCircle className="h-4 w-4" />
              Add Hotel to JSON
            </button>
          </form>

          <div className="mt-5 max-h-64 space-y-2 overflow-y-auto">
            {hotels.map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between rounded-xl bg-sand-50 px-3.5 py-2 text-xs dark:bg-slate-800"
              >
                <div>
                  <strong className="text-forest-900 dark:text-white">{h.name}</strong>{' '}
                  <span className="text-slate-500 dark:text-slate-400">
                    (₹{h.pricePerNight}/night)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteHotel(h.id)}
                  aria-label={`Delete ${h.name}`}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
