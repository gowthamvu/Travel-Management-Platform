import { Compass, ExternalLink, Heart, Star } from 'lucide-react';
import SafeImage from './SafeImage';
import { useApp } from '../context/AppContext';
import { buildOsmDirectionsUrl } from './InteractiveMap';

export default function AttractionCard({ attraction }) {
  const { isWishlisted, toggleWishlist } = useApp();
  const saved = isWishlisted('attraction', attraction.id);
  const dist = attraction.calculatedDistanceKm ?? attraction.distanceKm;

  return (
    <article className="card-surface group flex flex-col overflow-hidden">
      <div className="relative h-44 overflow-hidden bg-sand-200 dark:bg-slate-800">
        <SafeImage
          src={attraction.image}
          alt={attraction.name}
          fallbackTitle={attraction.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-forest-800 shadow-sm dark:bg-slate-900/90 dark:text-sky-300">
          {attraction.category}
        </span>
        <button
          type="button"
          onClick={() => toggleWishlist('attraction', attraction)}
          aria-label={saved ? 'Remove attraction from wishlist' : 'Save attraction to wishlist'}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm transition-transform hover:scale-110 dark:bg-slate-900/90"
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-rose-500 text-rose-500' : 'text-slate-600 dark:text-slate-300'}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1 font-medium text-coastal-700 dark:text-sky-400">
            <Compass className="h-3.5 w-3.5" />
            {attraction.destinationName}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {Number(attraction.rating || 0).toFixed(1)}
          </span>
        </div>

        <h3 className="mt-1.5 text-base font-bold text-forest-900 dark:text-white">{attraction.name}</h3>
        <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {attraction.description}
        </p>

        <div className="mt-3 flex items-center justify-between border-t border-sand-100 pt-2.5 text-xs dark:border-slate-800">
          <span className="font-medium text-forest-700 dark:text-sky-300">
            {dist !== undefined ? `${dist} km away` : 'Nearby'}
          </span>
          {typeof attraction.lat === 'number' && typeof attraction.lng === 'number' && (
            <a
              href={buildOsmDirectionsUrl(attraction.lat, attraction.lng)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-coastal-700 hover:text-coastal-600 dark:text-sky-400 dark:hover:text-sky-300"
            >
              Directions
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
