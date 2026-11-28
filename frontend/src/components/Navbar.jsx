import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Compass,
  Heart,
  Menu,
  X,
  Map,
  CalendarCheck,
  UserCircle2,
  ShieldCheck,
  Sun,
  Moon,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/hotels', label: 'Hotels' },
  { to: '/map', label: 'Map', icon: Map },
  { to: '/planner', label: 'Trip Planner', icon: CalendarCheck },
  { to: '/community', label: 'Community' },
];

const TOOL_LINKS = [
  { to: '/recommendations', label: 'Smart Recommendations' },
  { to: '/compare', label: 'Compare Destinations' },
  { to: '/ai-trip-generator', label: 'Smart Trip Generator' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const toolsMenuRef = useRef(null);
  const { user, wishlist, theme, toggleTheme } = useApp();

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (toolsMenuRef.current && !toolsMenuRef.current.contains(event.target)) {
        setToolsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setToolsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-forest-50 text-forest-700 font-semibold dark:bg-slate-800 dark:text-sky-300'
        : 'text-slate-600 hover:bg-forest-50 hover:text-forest-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-sand-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-forest-700 to-coastal-600 text-white shadow-sm">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display text-xl font-bold tracking-tight text-forest-900 dark:text-white">
              TourMate
            </span>
            <p className="hidden text-[11px] font-medium text-coastal-700 dark:text-sky-400 sm:block">
              Smart Travel Discovery
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <NavLink key={item.to} to={item.to} className={navLinkClass} end={item.to === '/'}>
              {item.label}
            </NavLink>
          ))}

          <div className="relative" ref={toolsMenuRef}>
            <button
              type="button"
              onClick={() => setToolsOpen((prev) => !prev)}
              aria-expanded={toolsOpen}
              aria-haspopup="menu"
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-forest-50 hover:text-forest-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <Sparkles className="h-3.5 w-3.5 text-coastal-600 dark:text-sky-400" />
              Tools
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${toolsOpen ? 'rotate-180' : ''}`} />
            </button>

            {toolsOpen && (
              <div
                role="menu"
                className="absolute left-0 z-50 mt-1.5 w-56 rounded-2xl border border-sand-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900"
              >
                {TOOL_LINKS.map((tool) => (
                  <NavLink
                    key={tool.to}
                    to={tool.to}
                    role="menuitem"
                    onClick={() => setToolsOpen(false)}
                    className={({ isActive }) =>
                      `block rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'bg-forest-50 text-forest-700 dark:bg-slate-800 dark:text-sky-300'
                          : 'text-slate-700 hover:bg-forest-50 hover:text-forest-800 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`
                    }
                  >
                    {tool.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-sand-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-forest-50 hover:text-forest-700 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4" />
                <span>Dark</span>
              </>
            )}
          </button>

          <Link
            to="/wishlist"
            className="inline-flex items-center gap-1.5 rounded-xl border border-sand-200 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-forest-50 hover:text-forest-800 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Heart className="h-4 w-4 text-rose-500" />
            Wishlist
            {wishlist.length > 0 && (
              <span className="rounded-full bg-rose-100 px-1.5 py-0.5 text-[11px] font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-xl border border-sand-200 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-forest-50 hover:text-forest-800 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ShieldCheck className="h-4 w-4 text-coastal-600 dark:text-sky-400" />
            Admin
          </Link>

          <Link to="/login" className="btn-primary py-2">
            <UserCircle2 className="h-4 w-4" />
            {user ? user.name.split(' ')[0] : 'Demo Login'}
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-sand-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-xl border border-sand-200 p-2 text-slate-700 hover:bg-forest-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-sand-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-900 lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={navLinkClass}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 border-t border-sand-200 pt-2 dark:border-slate-800">
              <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Smart Tools
              </p>
              {TOOL_LINKS.map((tool) => (
                <NavLink
                  key={tool.to}
                  to={tool.to}
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  {tool.label}
                </NavLink>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-sand-200 pt-3 dark:border-slate-800">
              <Link
                to="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="btn-secondary justify-center px-3 py-2 text-xs"
              >
                Wishlist ({wishlist.length})
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="btn-secondary justify-center px-3 py-2 text-xs"
              >
                Admin
              </Link>
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="btn-primary justify-center px-3 py-2 text-xs"
              >
                {user ? user.name.split(' ')[0] : 'Login'}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
