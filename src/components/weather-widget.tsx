"use client";

import { useState } from "react";
import { MapPin, RefreshCw } from "lucide-react";
import { useWeatherLocation } from "@/hooks/use-weather-location";
import { useLivePulse } from "@/hooks/use-live-pulse";
import LocationModal from "@/components/location-modal";

/** Minimal weather: place, now, today. Nothing else. */
export default function WeatherWidget() {
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { location } = useWeatherLocation();
  const { weather, loading, refetchWeather } = useLivePulse(location);

  const handleRefresh = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsRefreshing(true);
    await refetchWeather();
    setIsRefreshing(false);
  };

  const today = weather?.daily?.[0];
  const placeLabel = location && !location.isAuto
    ? "Custom"
    : location?.source === "gps" ? "Auto · GPS" : "Auto (approx.)";

  return (
    <>
      <div data-pastel="weather" className="dd-pastel editorial-surface w-full max-w-full min-w-0 rounded-3xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-[.14em] text-zinc-500">Weather</h3>
          <div className="flex items-center">
            <button
              onClick={() => setLocationModalOpen(true)}
              className="inline-flex min-h-11 items-center gap-1 px-2 text-xs font-medium text-zinc-600 hover:text-[#1d1d1f]"
              aria-label="Change location"
            >
              <MapPin size={12} aria-hidden="true" />
              <span>{placeLabel}</span>
            </button>
            <button
              onClick={handleRefresh}
              className="inline-flex min-h-11 min-w-11 items-center justify-center text-zinc-500 hover:text-[#1d1d1f]"
              aria-label="Refresh weather"
            >
              <RefreshCw size={14} aria-hidden="true" className={isRefreshing ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {loading && !weather && (
          <div className="flex items-center gap-4 py-2" aria-label="Loading weather">
            <div className="dd-shimmer h-12 w-12 rounded-2xl" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="dd-shimmer h-4 w-24 rounded-full" />
              <div className="dd-shimmer h-4 w-32 rounded-full" />
            </div>
          </div>
        )}

        {!loading && !weather && (
          <div className="py-2">
            <p className="text-sm text-zinc-600">Weather is unavailable right now.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button onClick={handleRefresh} className="min-h-11 rounded-full border border-black/10 bg-white px-4 text-sm font-medium text-[#1d1d1f]">Retry</button>
              <button onClick={() => setLocationModalOpen(true)} className="min-h-11 rounded-full border border-black/10 bg-white px-4 text-sm font-medium text-[#1d1d1f]">Pick city</button>
            </div>
          </div>
        )}

        {weather && (
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-4 py-2">
            <div className="flex min-w-0 items-center gap-4">
              <span className="text-4xl" aria-hidden="true">{weather.icon}</span>
              <div className="min-w-0">
                <p className="text-3xl font-semibold tracking-tight text-[#1d1d1f] tabular-nums">
                  {weather.temperature}°C
                </p>
                <p className="text-sm text-zinc-600">{weather.description}</p>
              </div>
            </div>
            <div className="min-w-0 text-left sm:text-right">
              <button
                onClick={() => setLocationModalOpen(true)}
                className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-[#1d1d1f]"
                aria-label={`Change location, currently ${weather.city}`}
              >
                <MapPin size={12} aria-hidden="true" />
                <span className="break-words text-left">{weather.city}</span>
              </button>
              {today && (
                <p className="text-xs text-zinc-500 tabular-nums">
                  Today {today.min}°–{today.max}°C
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <LocationModal
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        onLocationSelected={() => { void refetchWeather(); }}
      />
    </>
  );
}
