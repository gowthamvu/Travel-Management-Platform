import { Link } from 'react-router-dom';
import { Heart, MapPin, Star, TrendingUp } from 'lucide-react';
import SafeImage from './SafeImage';
import { useApp } from '../context/AppContext';

export default function DestinationCard({ destination }) {
  const { isWishlisted, toggleWishlist } = useApp();
  const saved = isWishlisted('destination', destination.id);

  return (
    <article className="card-surface group flex flex-col overflow-hidden">
      <div className="relative h-52 overflow-hidden bg-sand-200 dark:bg-slate-800">
        <SafeImage
          src={destination.image}
          alt={destination.name}
          fallbackTitle={destination.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-forest-800 shadow-sm backdrop-blur-sm dark:bg-slate-900/90 dark:text-sky-300">
            {destination.category}
          </span>
          {destination.trending && (
            <span className="inline-flex items-center gap-1 rounded-full bg-coastal-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              <TrendingUp className="h-3 w-3" />
              Trending
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => toggleWishlist('destination', destination)}
          aria-label={saved ? 'Remove from wishlist' : 'Save destination to wishlist'}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-rose-500 shadow-sm transition-transform hover:scale-110 dark:bg-slate-900/90"
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-rose-500' : 'text-slate-600 dark:text-slate-300'}`} />
        </button>
        <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-forest-900/85 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span>{Number(destination.rating || 0).toFixed(1)}</span>
          <span className="text-slate-300">({destination.reviewsCount || 0})</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-coastal-700 dark:text-sky-400">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span>
            {destination.city}, {destination.state}
          </span>
        </div>

        <h3 className="mt-1.5 text-lg font-bold text-forest-900 group-hover:text-forest-700 dark:text-white dark:group-hover:text-sky-300">
          <Link to={`/destinations/${destination.id}`}>{destination.name}</Link>
        </h3>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {destination.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-sand-100 pt-3.5 dark:border-slate-800">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Best time: <strong className="text-slate-700 dark:text-slate-200">{destination.bestSeason}</strong>
          </span>
          <Link
            to={`/destinations/${destination.id}`}
            className="text-sm font-semibold text-forest-700 transition-colors hover:text-coastal-600 dark:text-sky-400 dark:hover:text-sky-300"
          >
            Explore →
          </Link>
        </div>
      </div>
    </article>
  );
}
