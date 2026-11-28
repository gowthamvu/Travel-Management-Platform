import { Link } from 'react-router-dom';
import { Compass, MapPin } from 'lucide-react';

const FEATURED_STATES = [
  'Karnataka',
  'Kerala',
  'Goa',
  'Tamil Nadu',
  'Rajasthan',
  'Himachal Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-sand-200 bg-forest-900 text-sky-100 dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-coastal-600 text-white">
                <Compass className="h-5 w-5" />
              </div>
              <span className="font-display text-xl font-bold text-white">TourMate</span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
              Smart tourism discovery and trip planning platform for exploring India&apos;s
              heritage palaces, misty hill stations, coastal retreats, nearby attractions,
              and transparent travel budgets.
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-forest-800 px-3 py-1 text-xs text-sky-200 dark:bg-slate-800">
              Powered by Flask JSON APIs &amp; LocalStorage persistence (No Database)
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Explore Modules
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>
                <Link to="/destinations" className="hover:text-white">
                  Destination Discovery
                </Link>
              </li>
              <li>
                <Link to="/hotels" className="hover:text-white">
                  Hotel Recommendations
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-white">
                  Interactive OpenStreetMap
                </Link>
              </li>
              <li>
                <Link to="/planner" className="hover:text-white">
                  Smart Trip &amp; Budget Planner
                </Link>
              </li>
              <li>
                <Link to="/community" className="hover:text-white">
                  Traveller Community
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Featured Regions
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-300">
              {FEATURED_STATES.map((state) => (
                <li key={state} className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-coastal-500" />
                  <span className="truncate">{state}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} TourMate. Built with React, Tailwind CSS &amp; Flask.</p>
          <p>Demo platform — bookings, auth, and sample weather are for demonstration.</p>
        </div>
      </div>
    </footer>
  );
}
