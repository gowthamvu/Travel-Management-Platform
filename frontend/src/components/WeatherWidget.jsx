import { CloudSun, Droplets, Info, Thermometer, Wind } from 'lucide-react';

export default function WeatherWidget({ weather }) {
  if (!weather) return null;

  return (
    <div className="rounded-2xl border border-coastal-100 bg-gradient-to-br from-coastal-50 via-white to-forest-50 p-5 shadow-card dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-coastal-100 text-coastal-700 dark:bg-sky-950 dark:text-sky-300">
            <CloudSun className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-forest-900 dark:text-white">
              Weather in {weather.city}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{weather.condition}</p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            weather.isSample
              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
              : 'bg-forest-100 text-forest-800 dark:bg-sky-950 dark:text-sky-300'
          }`}
        >
          <Info className="h-3 w-3" />
          {weather.sourceLabel}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="rounded-xl bg-white p-3 text-center shadow-sm dark:bg-slate-800">
          <Thermometer className="mx-auto h-4 w-4 text-forest-700 dark:text-sky-400" />
          <p className="mt-1 text-xl font-bold text-forest-900 dark:text-white">{weather.tempC}°C</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Feels {weather.feelsLikeC}°C</p>
        </div>
        <div className="rounded-xl bg-white p-3 text-center shadow-sm dark:bg-slate-800">
          <Droplets className="mx-auto h-4 w-4 text-coastal-600 dark:text-sky-400" />
          <p className="mt-1 text-xl font-bold text-forest-900 dark:text-white">{weather.humidity}%</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Humidity</p>
        </div>
        <div className="rounded-xl bg-white p-3 text-center shadow-sm dark:bg-slate-800">
          <Wind className="mx-auto h-4 w-4 text-slate-600 dark:text-slate-300" />
          <p className="mt-1 text-xl font-bold text-forest-900 dark:text-white">{weather.windKmh} km/h</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Wind</p>
        </div>
      </div>

      {weather.seasonalNote && (
        <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {weather.seasonalNote}
        </p>
      )}
    </div>
  );
}
