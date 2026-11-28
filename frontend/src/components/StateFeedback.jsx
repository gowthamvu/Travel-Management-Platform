import { AlertTriangle, Compass, Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Loading travel data...' }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-sand-200 bg-white px-6 py-14 text-center shadow-card dark:border-slate-800 dark:bg-slate-900">
      <Loader2 className="h-8 w-8 animate-spin text-forest-700 dark:text-sky-400" />
      <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300">{message}</p>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
        <div>
          <h3 className="text-sm font-bold">Could not reach the TourMate Flask API</h3>
          <p className="mt-0.5 text-xs text-rose-800 dark:text-rose-300">
            {message || 'Make sure the Flask backend is running on http://localhost:5000.'}
          </p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-xl bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="rounded-2xl border border-dashed border-sand-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
      <Compass className="mx-auto h-10 w-10 text-sand-300 dark:text-slate-600" />
      <h3 className="mt-3 text-lg font-bold text-forest-900 dark:text-white">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">{description}</p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="btn-primary mt-5">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
