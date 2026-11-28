import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Star, Trash2 } from 'lucide-react';
import SafeImage from '../components/SafeImage';
import { useApp } from '../context/AppContext';

export default function WishlistPage() {
  const { wishlist, removeWishlistItem } = useApp();
  const [filter, setFilter] = useState('all');

  const items = useMemo(() => {
    if (filter === 'all') return wishlist;
    return wishlist.filter((entry) => entry.itemType === filter);
  }, [wishlist, filter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-block rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-rose-700 dark:bg-rose-950 dark:text-rose-300">
            Saved Favourites
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-forest-900 dark:text-white sm:text-4xl">
            Your Travel Wishlist ({wishlist.length})
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            Saved destinations, hotels, and nearby attractions persisted automatically in browser
            LocalStorage.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'destination', label: 'Destinations' },
            { id: 'hotel', label: 'Hotels' },
            { id: 'attraction', label: 'Attractions' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                filter === tab.id
                  ? 'bg-forest-700 text-white dark:bg-coastal-600'
                  : 'border border-sand-200 bg-white text-slate-600 hover:bg-sand-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-sand-300 bg-white p-14 text-center dark:border-slate-700 dark:bg-slate-900">
          <Heart className="mx-auto h-12 w-12 text-rose-300 dark:text-rose-500/60" />
          <h2 className="mt-3 text-xl font-bold text-forest-900 dark:text-white">Your wishlist is empty</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Click the heart icon on any destination, hotel, or attraction card to save it here.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/destinations" className="btn-primary">
              Explore Destinations
            </Link>
            <Link to="/hotels" className="btn-secondary">
              Browse Hotels
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={`${item.itemType}-${item.id}`}
              className="card-surface flex flex-col overflow-hidden"
            >
              <div className="relative h-44 bg-sand-200 dark:bg-slate-800">
                <SafeImage
                  src={item.image}
                  alt={item.name}
                  fallbackTitle={item.name}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold capitalize text-forest-800 shadow-sm dark:bg-slate-900/90 dark:text-sky-300">
                  {item.itemType}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2 text-xs text-coastal-700 dark:text-sky-400">
                  <span className="inline-flex items-center gap-1 truncate font-medium">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {item.subtitle}
                  </span>
                  {item.rating && (
                    <span className="inline-flex items-center gap-1 font-bold text-forest-800 dark:text-sky-300">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {Number(item.rating).toFixed(1)}
                    </span>
                  )}
                </div>

                <h3 className="mt-1.5 text-lg font-bold text-forest-900 dark:text-white">{item.name}</h3>
                {item.pricePerNight && (
                  <p className="mt-1 text-sm font-bold text-forest-700 dark:text-sky-300">
                    ₹{Number(item.pricePerNight).toLocaleString('en-IN')} / night
                  </p>
                )}

                <div className="mt-auto flex items-center justify-between border-t border-sand-100 pt-4 dark:border-slate-800">
                  <Link
                    to={
                      item.itemType === 'destination'
                        ? `/destinations/${item.id}`
                        : item.itemType === 'hotel'
                        ? '/hotels'
                        : '/map'
                    }
                    className="text-xs font-semibold text-coastal-700 hover:text-coastal-600 dark:text-sky-400"
                  >
                    Open Details →
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeWishlistItem(item.itemType, item.id)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
