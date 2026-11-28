import { Link } from 'react-router-dom';
import { MapPin, Star, Wifi, Car, Utensils, Waves, Heart, ExternalLink } from 'lucide-react';
import SafeImage from './SafeImage';
import { useApp } from '../context/AppContext';
import { buildGoogleMapsSearchUrl } from './InteractiveMap';

const FACILITY_ICONS = {
  'Wi-Fi': Wifi,
  Parking: Car,
  Restaurant: Utensils,
  Pool: Waves,
};

export default function HotelCard({ hotel, onEnquire }) {
  const { isWishlisted, toggleWishlist } = useApp();
  const saved = isWishlisted('hotel', hotel.id);

  return (
    <article className="card-surface group flex flex-col overflow-hidden">
      <div className="relative h-48 overflow-hidden bg-sand-200 dark:bg-slate-800">
        <SafeImage
          src={hotel.image}
          alt={hotel.name}
          fallbackTitle={hotel.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <button
          type="button"
          onClick={() => toggleWishlist('hotel', hotel)}
          aria-label={saved ? 'Remove hotel from wishlist' : 'Save hotel to wishlist'}
          className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm transition-transform hover:scale-110 dark:bg-slate-900/90"
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-rose-500 text-rose-500' : 'text-slate-600 dark:text-slate-300'}`} />
        </button>
        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-forest-800 shadow-sm dark:bg-slate-900/90 dark:text-sky-300">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {Number(hotel.rating || 0).toFixed(1)}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1 text-xs font-medium text-coastal-700 dark:text-sky-400">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{hotel.location}</span>
        </div>

        <h3 className="mt-1 text-base font-bold text-forest-900 dark:text-white">{hotel.name}</h3>
        {hotel.address && (
          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">{hotel.address}</p>
        )}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {(hotel.facilities || []).slice(0, 4).map((facility) => {
            const Icon = FACILITY_ICONS[facility];
            return (
              <span
                key={facility}
                className="inline-flex items-center gap-1 rounded-lg bg-forest-50 px-2.5 py-1 text-xs font-medium text-forest-800 dark:bg-slate-800 dark:text-slate-200"
              >
                {Icon && <Icon className="h-3 w-3 text-forest-700 dark:text-sky-400" />}
                {facility}
              </span>
            );
          })}
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-sand-100 pt-4 dark:border-slate-800">
          <div>
            <span className="text-lg font-bold text-forest-800 dark:text-sky-300">
              ₹{Number(hotel.pricePerNight || 0).toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400"> / night</span>
          </div>
          <div className="flex items-center gap-1.5">
            <a
              href={
                hotel.googleMapsUrl ||
                buildGoogleMapsSearchUrl(`${hotel.name} ${hotel.location}`, hotel.lat, hotel.lng)
              }
              target="_blank"
              rel="noopener noreferrer"
              title="View live rates & reviews on Google Maps"
              className="inline-flex items-center gap-1 rounded-lg border border-sand-200 px-2 py-1.5 text-[11px] font-semibold text-coastal-700 hover:bg-forest-50 dark:border-slate-700 dark:text-sky-400 dark:hover:bg-slate-800"
            >
              Google
              <ExternalLink className="h-3 w-3" />
            </a>
            {onEnquire ? (
              <button
                type="button"
                onClick={() => onEnquire(hotel)}
                className="rounded-lg bg-forest-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-forest-600 dark:bg-coastal-600 dark:hover:bg-coastal-500"
              >
                Demo Enquiry
              </button>
            ) : (
              <Link
                to="/hotels"
                className="rounded-lg bg-forest-50 px-3 py-1.5 text-xs font-semibold text-forest-700 transition-colors hover:bg-forest-700 hover:text-white dark:bg-slate-800 dark:text-sky-300 dark:hover:bg-coastal-600 dark:hover:text-white"
              >
                View Stays
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
