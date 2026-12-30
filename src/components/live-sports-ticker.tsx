"use client";

import { useState } from "react";
import { MapPin, ChevronRight } from "lucide-react";
import { useWeatherLocation } from "@/hooks/use-weather-location";
import { useLivePulse, type Match } from "@/hooks/use-live-pulse";
import LocationModal from "@/components/location-modal";

const SPORT_LABELS: Record<Match["sport"], string> = {
  cricket: "CRICKET",
  football: "FOOTBALL",
  f1: "F1",
  nba: "NBA",
};

export function LiveSportsTicker({
  onOpenPulse,
  onOpenLocation,
  sportsOnly = false,
}: {
  onOpenPulse?: () => void;
  onOpenLocation?: () => void;
  sportsOnly?: boolean;
}) {
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const { location } = useWeatherLocation();
  const { matches, stocks, weather, loading, refetchWeather } = useLivePulse(location);

  const handleLocationClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onOpenLocation) {
      onOpenLocation();
    } else {
      setLocationModalOpen(true);
    }
  };

  return (
    <>
      <div className="w-full bg-zinc-950 text-white border-b border-white/10 shadow-lg shadow-zinc-950/10">
        <div className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex min-h-9 items-center justify-between gap-3 py-1">
            <div
              className="dd-marquee-wrap relative flex-1 overflow-hidden"
              style={{
                maskImage:
                  "linear-gradient(to right, black calc(100% - 20px), transparent)",
                WebkitMaskImage:
                  "linear-gradient(to right, black calc(100% - 20px), transparent)",
              }}
            >
              {loading && matches.length === 0 && !stocks && !weather ? (
                <div className="flex items-center gap-4 animate-pulse">
                  <div className="h-3.5 w-28 rounded bg-black/[0.08]" />
                  <div className="h-3.5 w-28 rounded bg-black/[0.08]" />
                  <div className="h-3.5 w-36 rounded bg-black/[0.08]" />
                </div>
              ) : (!weather && !stocks?.bse && !stocks?.nse && matches.length === 0) || (sportsOnly && matches.length === 0) ? (
                <div className="flex items-center gap-2 text-[11px] text-zinc-300 whitespace-nowrap">
                  <span className="font-semibold tracking-wide">PULSE</span>
                  <span>{sportsOnly ? "No scores available right now — check back shortly." : "Markets, weather and scores are unavailable right now — the news feed below is unaffected."}</span>
                </div>
              ) : (
<div className={sportsOnly?"overflow-visible":"overflow-hidden"}><div className={sportsOnly?"flex flex-col gap-2 text-[11px]":"dd-marquee items-center gap-5 text-[11px] whitespace-nowrap"}>
<div className={sportsOnly?"flex flex-col items-start gap-2 dd-score-wrap":"flex items-center gap-5 pr-5"}>
                  {/* Weather */}
                  {!sportsOnly && weather && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={onOpenPulse}
                        className="flex items-center gap-1.5 text-white hover:opacity-75 transition-opacity"
                      >
                        <span>{weather.icon || "☀️"}</span>
                        <span className="font-mono font-semibold tabular-nums">
                          {weather.temperature}°C
                        </span>
                      </button>
                      <button
                        onClick={handleLocationClick}
                        className="inline-flex items-center gap-0.5 text-zinc-300 hover:text-white transition-colors"
                        title="Change weather city"
                        aria-label="Change weather city"
                      >
                        <MapPin size={10} className="shrink-0" />
                        <span className="max-w-[95px] truncate">{weather.city}</span>
                      </button>
                    </div>
                  )}

                  {/* Markets */}
                  {!sportsOnly && stocks?.bse && (
                    <>
                      <span className="h-3 w-px bg-white/20 shrink-0" />
                      <button
                        onClick={onOpenPulse}
                        className="flex items-center gap-1.5 shrink-0 hover:opacity-75 transition-opacity"
                      >
                        <span className="font-semibold tracking-wide text-zinc-300">
                          SENSEX
                        </span>
                        <span className="font-mono font-semibold text-white tabular-nums">
                          {stocks.bse.price.toLocaleString("en-IN", {
                            maximumFractionDigits: 0,
                          })}
                        </span>
                        <span
                          className={`font-mono font-semibold tabular-nums ${
                            stocks.bse.change >= 0 ? "text-emerald-400" : "text-rose-400"
                          }`}
                        >
                          {stocks.bse.change >= 0 ? "+" : ""}
                          {stocks.bse.changePercent.toFixed(2)}%
                        </span>
                      </button>
                    </>
                  )}

                  {!sportsOnly && stocks?.nse && (
                    <button
                      onClick={onOpenPulse}
                      className="flex items-center gap-1.5 shrink-0 hover:opacity-75 transition-opacity"
                    >
                      <span className="font-semibold tracking-wide text-zinc-300">
                        NIFTY
                      </span>
                      <span className="font-mono font-semibold text-white tabular-nums">
                        {stocks.nse.price.toLocaleString("en-IN", {
                          maximumFractionDigits: 0,
                        })}
                      </span>
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          stocks.nse.change >= 0 ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {stocks.nse.change >= 0 ? "+" : ""}
                        {stocks.nse.changePercent.toFixed(2)}%
                      </span>
                    </button>
                  )}

                  {/* Sports */}
                  {matches.length > 0 && !sportsOnly && (
                    <span className="h-3 w-px bg-white/20 shrink-0" />
                  )}
                  {matches.map((match) => (
                    <div
                      key={match.id}
                      className="flex items-center gap-1.5 shrink-0 text-zinc-200"
                    >
                      {match.live && (
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-600 live-dot" />
                      )}
                      <span className="text-[10px] font-semibold tracking-wider text-zinc-400">
                        {SPORT_LABELS[match.sport]}
                      </span>
                      <span className="font-medium text-white">{match.homeTeam}</span>
                      <span className="font-mono font-semibold text-white tabular-nums">
                        {match.homeScore}
                      </span>
                      <span className="text-zinc-400">–</span>
                      <span className="font-mono font-semibold text-white tabular-nums">
                        {match.awayScore}
                      </span>
                      <span className="font-medium text-white">{match.awayTeam}</span>
                      <span
                        className={`text-[10px] ${
                          match.live ? "text-rose-400 font-semibold" : "text-zinc-400"
                        }`}
                      >
                        ({match.status}{match.fetchedAt?` · ${new Date(match.fetchedAt).toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit",hour12:true,timeZone:"Asia/Kolkata"})}`:""})
                      </span>
                    </div>
                  ))}
</div>
{!sportsOnly && <div className="flex items-center gap-5 pr-5" aria-hidden="true" inert>
                  {/* Weather */}
                  {!sportsOnly && weather && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={onOpenPulse}
                        className="flex items-center gap-1.5 text-white hover:opacity-75 transition-opacity"
                      >
                        <span>{weather.icon || "☀️"}</span>
                        <span className="font-mono font-semibold tabular-nums">
                          {weather.temperature}°C
                        </span>
                      </button>
                      <button
                        onClick={handleLocationClick}
                        className="inline-flex items-center gap-0.5 text-zinc-300 hover:text-white transition-colors"
                        title="Change weather city"
                        aria-label="Change weather city"
                      >
                        <MapPin size={10} className="shrink-0" />
                        <span className="max-w-[95px] truncate">{weather.city}</span>
                      </button>
                    </div>
                  )}

                  {/* Markets */}
                  {!sportsOnly && stocks?.bse && (
                    <>
                      <span className="h-3 w-px bg-white/20 shrink-0" />
                      <button
                        onClick={onOpenPulse}
                        className="flex items-center gap-1.5 shrink-0 hover:opacity-75 transition-opacity"
                      >
                        <span className="font-semibold tracking-wide text-zinc-300">
                          SENSEX
                        </span>
                        <span className="font-mono font-semibold text-white tabular-nums">
                          {stocks.bse.price.toLocaleString("en-IN", {
                            maximumFractionDigits: 0,
                          })}
                        </span>
                        <span
                          className={`font-mono font-semibold tabular-nums ${
                            stocks.bse.change >= 0 ? "text-emerald-400" : "text-rose-400"
                          }`}
                        >
                          {stocks.bse.change >= 0 ? "+" : ""}
                          {stocks.bse.changePercent.toFixed(2)}%
                        </span>
                      </button>
                    </>
                  )}

                  {!sportsOnly && stocks?.nse && (
                    <button
                      onClick={onOpenPulse}
                      className="flex items-center gap-1.5 shrink-0 hover:opacity-75 transition-opacity"
                    >
                      <span className="font-semibold tracking-wide text-zinc-300">
                        NIFTY
                      </span>
                      <span className="font-mono font-semibold text-white tabular-nums">
                        {stocks.nse.price.toLocaleString("en-IN", {
                          maximumFractionDigits: 0,
                        })}
                      </span>
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          stocks.nse.change >= 0 ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {stocks.nse.change >= 0 ? "+" : ""}
                        {stocks.nse.changePercent.toFixed(2)}%
                      </span>
                    </button>
                  )}

                  {/* Sports */}
                  {matches.length > 0 && !sportsOnly && (
                    <span className="h-3 w-px bg-white/20 shrink-0" />
                  )}
                  {matches.map((match) => (
                    <div
                      key={match.id}
                      className="flex items-center gap-1.5 shrink-0 text-zinc-200"
                    >
                      {match.live && (
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-600 live-dot" />
                      )}
                      <span className="text-[10px] font-semibold tracking-wider text-zinc-400">
                        {SPORT_LABELS[match.sport]}
                      </span>
                      <span className="font-medium text-white">{match.homeTeam}</span>
                      <span className="font-mono font-semibold text-white tabular-nums">
                        {match.homeScore}
                      </span>
                      <span className="text-zinc-400">–</span>
                      <span className="font-mono font-semibold text-white tabular-nums">
                        {match.awayScore}
                      </span>
                      <span className="font-medium text-white">{match.awayTeam}</span>
                      <span
                        className={`text-[10px] ${
                          match.live ? "text-rose-400 font-semibold" : "text-zinc-400"
                        }`}
                      >
                        ({match.status}{match.fetchedAt?` · ${new Date(match.fetchedAt).toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit",hour12:true,timeZone:"Asia/Kolkata"})}`:""})
                      </span>
                    </div>
                  ))}
</div>}
</div></div>
              )}
            </div>

            {onOpenPulse && !sportsOnly && (
              <button
                onClick={onOpenPulse}
                className="hidden sm:inline-flex items-center gap-0.5 text-[11px] font-medium text-zinc-300 hover:text-white transition-colors shrink-0"
              >
                <span>Pulse</span>
                <ChevronRight size={12} />
              </button>
            )}
          </div>
        </div>
      </div>

      {!onOpenLocation && (
        <LocationModal
          isOpen={locationModalOpen}
          onClose={() => setLocationModalOpen(false)}
          onLocationSelected={() => {
            void refetchWeather();
          }}
        />
      )}
    </>
  );
}
