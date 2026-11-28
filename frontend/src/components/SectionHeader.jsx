import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function SectionHeader({
  eyebrow,
  title,
  subtitle,
  actionLabel,
  actionTo,
}) {
  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <span className="inline-block rounded-full bg-coastal-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-coastal-700 dark:bg-sky-950 dark:text-sky-300">
            {eyebrow}
          </span>
        )}
        <h2 className="mt-2 font-display text-2xl font-bold text-forest-900 dark:text-white sm:text-3xl">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
            {subtitle}
          </p>
        )}
      </div>

      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 transition-colors hover:text-coastal-600 dark:text-sky-400 dark:hover:text-sky-300"
        >
          {actionLabel}
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
