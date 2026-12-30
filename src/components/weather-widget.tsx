"use client";

import { useState } from "react";
import { MapPin, RefreshCw, Wind, Droplets } from "lucide-react";
import { useWeatherLocation } from "@/hooks/use-weather-location";
import { useLivePulse } from "@/hooks/use-live-pulse";
import LocationModal from "@/components/location-modal";

export default function WeatherWidget({
  compact = false,
}: {
  compact?: boolean;
}) {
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

  return (
    <>
      <div className="editorial-surface rounded-2xl p-5">
        <div className="mb-3 flex items-center justify-between pb-2.5 border-b border-black/[0.06]">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
            Weather
          </h3>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setLocationModalOpen(true)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-600 hover:text-[#141413] transition-colors"
              aria-label="Change location"
            >
              <MapPin size={11} />
              <span>{location && !location.isAuto ? "Custom" : "Edit"}</span>
            </button>
            <button
              onClick={handleRefresh}
              className="p-0.5 text-zinc-500 hover:text-[#141413] transition-colors"
              aria-label="Refresh weather"
            >
              <RefreshCw
                size={12}
                className={isRefreshing ? "animate-spin text-[#141413]" : ""}
              />
            </button>
          </div>
        </div>

        {loading && !weather && (
          <div className="flex items-center gap-4 py-2 animate-pulse">
            <div className="h-10 w-10 rounded-xl bg-black/[0.06]" />
            <div className="space-y-2 flex-1">
              <div className="h-4 w-20 rounded bg-black/[0.06]" />
              <div className="h-3 w-28 rounded bg-black/[0.06]" />
            </div>
          </div>
        )}

        {!loading && !weather && (
          <div className="space-y-2 py-2">
            <p className="text-xs text-zinc-600">Weather unavailable</p>
            <div className="flex items-center gap-2">
              <button
                onClick={handleRefresh}
                className="rounded-lg border border-black/10 bg-[#F7F6F2] px-2.5 py-1 text-xs text-[#141413] hover:bg-[#EFECE6] transition-colors"
              >
                Retry
              </button>
              <button
                onClick={() => setLocationModalOpen(true)}
                className="rounded-lg border border-black/10 bg-[#F7F6F2] px-2.5 py-1 text-xs text-[#141413] hover:bg-[#EFECE6] transition-colors"
              >
                Pick City
              </button>
            </div>
          </div>
        )}

        {weather && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{weather.icon}</span>
                <div>
                  <div className="flex items-baseline gap-0.5">
                    <span className="font-mono text-2xl font-semibold tracking-tight text-[#141413] tabular-nums">
                      {weather.temperature}°C
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500">
                    Feels like {weather.feelsLike}°C
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs font-medium text-[#141413]">
                  {weather.description}
                </p>
                <button
                  onClick={() => setLocationModalOpen(true)}
                  className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-zinc-600 hover:text-[#141413] transition-colors"
                >
                  <MapPin size={10} />
                  <span className="max-w-[120px] truncate">{weather.city}</span>
                </button>
              </div>
            </div>

            {!compact && weather.hourly && weather.hourly.length>0 && (
              <div className="flex gap-2 overflow-x-auto no-scrollbar pt-2.5 border-t border-black/[0.06]" aria-label="Hourly forecast">
                {weather.hourly.map(h=><div key={h.time} className="shrink-0 text-center rounded-lg bg-white/70 px-2 py-1.5"><p className="text-[10px] text-zinc-500">{new Date(h.time).toLocaleTimeString("en-IN",{hour:"numeric"})}</p><p aria-hidden="true">{h.icon}</p><p className="font-mono text-[11px] font-semibold">{h.temperature}°</p></div>)}
              </div>)}
            {!compact && weather.daily && weather.daily.length>0 && (
              <div className="space-y-1 pt-2.5 border-t border-black/[0.06] text-[11px] text-zinc-600">
                {weather.daily.map(d=><p key={d.date} className="flex justify-between"><span>{new Date(d.date+"T00:00:00").toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"})} {d.icon} {d.condition}</span><span className="font-mono">{d.min}°–{d.max}°C{d.sunrise?` · sunrise ${new Date(d.sunrise).toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit"})}`:""}</span></p>)}
                {typeof weather.aqi==="number"&&<p>US AQI <strong>{weather.aqi}</strong> · Open-Meteo air quality</p>}
                <p className="text-[10px] text-zinc-500">Source: Open-Meteo{weather.asOf?` · as of ${weather.asOf}`:""}</p>
              </div>)}
            {!compact && (
              <div className="flex items-center justify-between pt-2.5 border-t border-black/[0.06] text-[11px] text-zinc-600">
                <span className="inline-flex items-center gap-1.5">
                  <Droplets size={12} className="text-zinc-500" />
                  <span>Humidity {weather.humidity}%</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Wind size={12} className="text-zinc-500" />
                  <span>Wind {weather.windSpeed} km/h</span>
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      <LocationModal
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        onLocationSelected={() => {
          void refetchWeather();
        }}
      />
    </>
  );
}
