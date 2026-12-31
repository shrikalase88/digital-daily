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
  const [tickerPaused, setTickerPaused] = useState(false);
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
      <div className="w-full border-b border-black/[0.08] bg-[#f5f5f7] text-[#1d1d1f]">
        <div className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 min-[390px]:px-4 sm:px-6 lg:px-8">
          <div className="flex min-h-9 items-center justify-between gap-4 py-1">
            <div
              className={`dd-ticker relative min-w-0 flex-1 overflow-hidden ${tickerPaused ? "dd-ticker-paused" : ""}`} aria-label="Weather, markets and scores"
            >
              {loading && matches.length === 0 && !stocks && !weather ? (
                <div className="flex items-center gap-4 animate-pulse">
                  <div className="h-3.5 w-28 rounded bg-black/[0.08]" />
                  <div className="h-3.5 w-28 rounded bg-black/[0.08]" />
                  <div className="h-3.5 w-36 rounded bg-black/[0.08]" />
                </div>
              ) : (!weather && !stocks?.bse && !stocks?.nse && matches.length === 0) || (sportsOnly && matches.length === 0) ? (
                <div className="flex items-center gap-2 text-[11px] text-zinc-600">
                  <span className="font-semibold tracking-wide">PULSE</span>
                  <span>{sportsOnly ? "No scores available right now — check back shortly." : "Markets, weather and scores are unavailable right now — the news feed below is unaffected."}</span>
                </div>
              ) : sportsOnly ? (
                <div className="flex flex-col gap-2 text-[11px]"><div className="flex flex-col items-start gap-2 dd-score-wrap">

                  {/* Weather */}
                  {!sportsOnly && weather && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={onOpenPulse}
                        className="flex items-center gap-2 text-[#1d1d1f] hover:opacity-70 transition-opacity"
                      >
                        <span>{weather.icon || "☀️"}</span>
                        <span className="font-mono font-semibold tabular-nums">
                          {weather.temperature}°C
                        </span>
                      </button>
                      <button
                        onClick={handleLocationClick}
                        className="inline-flex items-center gap-1 text-zinc-600 hover:text-[#1d1d1f] transition-colors"
                        title={location?.isAuto ? "Approximate location from your IP — tap to change city" : "Change weather city"}
                        aria-label="Change weather city"
                      >
                        <MapPin size={10} className="shrink-0" />
                        <span className="whitespace-nowrap">{weather.city}{location?.isAuto ? " · Auto (approx.)" : ""}</span>
                      </button>
                    </div>
                  )}

                  {/* Markets */}
                  {!sportsOnly && stocks?.bse && (
                    <>
                      <span className="h-3 w-px bg-black/15 shrink-0" />
                      <button
                        onClick={onOpenPulse}
                        className="flex items-center gap-2 shrink-0 hover:opacity-75 transition-opacity"
                      >
                        <span className="font-semibold tracking-wide text-zinc-500">
                          SENSEX
                        </span>
                        <span className="font-mono font-semibold text-[#1d1d1f] tabular-nums">
                          {stocks.bse.price.toLocaleString("en-IN", {
                            maximumFractionDigits: 0,
                          })}
                        </span>
                        <span
                          className={`font-mono font-semibold tabular-nums ${
                            stocks.bse.change >= 0 ? "text-emerald-700" : "text-rose-700"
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
                      className="flex items-center gap-2 shrink-0 hover:opacity-75 transition-opacity"
                    >
                      <span className="font-semibold tracking-wide text-zinc-500">
                        NIFTY
                      </span>
                      <span className="font-mono font-semibold text-[#1d1d1f] tabular-nums">
                        {stocks.nse.price.toLocaleString("en-IN", {
                          maximumFractionDigits: 0,
                        })}
                      </span>
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          stocks.nse.change >= 0 ? "text-emerald-700" : "text-rose-700"
                        }`}
                      >
                        {stocks.nse.change >= 0 ? "+" : ""}
                        {stocks.nse.changePercent.toFixed(2)}%
                      </span>
                    </button>
                  )}

                  {/* Sports */}
                  {matches.length > 0 && !sportsOnly && (
                    <span className="h-3 w-px bg-black/15 shrink-0" />
                  )}
                  {matches.map((match) => (
                    <div
                      key={match.id}
                      className="flex items-center gap-2 shrink-0 text-zinc-700"
                    >
                      {match.live && (
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-600 live-dot" />
                      )}
                      <span className="text-[10px] font-semibold tracking-wider text-zinc-500">
                        {SPORT_LABELS[match.sport]}
                      </span>
                      <span className="font-medium text-[#1d1d1f]">{match.homeTeam}</span>
                      <span className="font-mono font-semibold text-[#1d1d1f] tabular-nums">
                        {match.homeScore}
                      </span>
                      <span className="text-zinc-500">–</span>
                      <span className="font-mono font-semibold text-[#1d1d1f] tabular-nums">
                        {match.awayScore}
                      </span>
                      <span className="font-medium text-[#1d1d1f]">{match.awayTeam}</span>
                      <span
                        className={`text-[10px] ${
                          match.live ? "text-rose-700 font-semibold" : "text-zinc-500"
                        }`}
                      >
                        ({match.status}{match.fetchedAt?` · ${new Date(match.fetchedAt).toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit",hour12:true,timeZone:"Asia/Kolkata"})}`:""})
                      </span>
                    </div>
                  ))}

                </div></div>
              ) : (
                <div className="dd-marquee" aria-label="Weather, markets and live scores">
                  {[0, 1].map((copy) => (
                    <div key={copy} aria-hidden={copy === 1 || undefined}
                      // @ts-expect-error inert is valid HTML, React types lag
                      inert={copy === 1 ? "" : undefined}
                      className="dd-marquee-track flex items-center gap-6 pr-6 text-[11px] whitespace-nowrap">

                  {/* Weather */}
                  {!sportsOnly && weather && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={onOpenPulse}
                        className="flex items-center gap-2 text-[#1d1d1f] hover:opacity-70 transition-opacity"
                      >
                        <span>{weather.icon || "☀️"}</span>
                        <span className="font-mono font-semibold tabular-nums">
                          {weather.temperature}°C
                        </span>
                      </button>
                      <button
                        onClick={handleLocationClick}
                        className="inline-flex items-center gap-1 text-zinc-600 hover:text-[#1d1d1f] transition-colors"
                        title={location?.isAuto ? "Approximate location from your IP — tap to change city" : "Change weather city"}
                        aria-label="Change weather city"
                      >
                        <MapPin size={10} className="shrink-0" />
                        <span className="whitespace-nowrap">{weather.city}{location?.isAuto ? " · Auto (approx.)" : ""}</span>
                      </button>
                    </div>
                  )}

                  {/* Markets */}
                  {!sportsOnly && stocks?.bse && (
                    <>
                      <span className="h-3 w-px bg-black/15 shrink-0" />
                      <button
                        onClick={onOpenPulse}
                        className="flex items-center gap-2 shrink-0 hover:opacity-75 transition-opacity"
                      >
                        <span className="font-semibold tracking-wide text-zinc-500">
                          SENSEX
                        </span>
                        <span className="font-mono font-semibold text-[#1d1d1f] tabular-nums">
                          {stocks.bse.price.toLocaleString("en-IN", {
                            maximumFractionDigits: 0,
                          })}
                        </span>
                        <span
                          className={`font-mono font-semibold tabular-nums ${
                            stocks.bse.change >= 0 ? "text-emerald-700" : "text-rose-700"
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
                      className="flex items-center gap-2 shrink-0 hover:opacity-75 transition-opacity"
                    >
                      <span className="font-semibold tracking-wide text-zinc-500">
                        NIFTY
                      </span>
                      <span className="font-mono font-semibold text-[#1d1d1f] tabular-nums">
                        {stocks.nse.price.toLocaleString("en-IN", {
                          maximumFractionDigits: 0,
                        })}
                      </span>
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          stocks.nse.change >= 0 ? "text-emerald-700" : "text-rose-700"
                        }`}
                      >
                        {stocks.nse.change >= 0 ? "+" : ""}
                        {stocks.nse.changePercent.toFixed(2)}%
                      </span>
                    </button>
                  )}

                  {/* Sports */}
                  {matches.length > 0 && !sportsOnly && (
                    <span className="h-3 w-px bg-black/15 shrink-0" />
                  )}
                  {matches.map((match) => (
                    <div
                      key={match.id}
                      className="flex items-center gap-2 shrink-0 text-zinc-700"
                    >
                      {match.live && (
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-600 live-dot" />
                      )}
                      <span className="text-[10px] font-semibold tracking-wider text-zinc-500">
                        {SPORT_LABELS[match.sport]}
                      </span>
                      <span className="font-medium text-[#1d1d1f]">{match.homeTeam}</span>
                      <span className="font-mono font-semibold text-[#1d1d1f] tabular-nums">
                        {match.homeScore}
                      </span>
                      <span className="text-zinc-500">–</span>
                      <span className="font-mono font-semibold text-[#1d1d1f] tabular-nums">
                        {match.awayScore}
                      </span>
                      <span className="font-medium text-[#1d1d1f]">{match.awayTeam}</span>
                      <span
                        className={`text-[10px] ${
                          match.live ? "text-rose-700 font-semibold" : "text-zinc-500"
                        }`}
                      >
                        ({match.status}{match.fetchedAt?` · ${new Date(match.fetchedAt).toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit",hour12:true,timeZone:"Asia/Kolkata"})}`:""})
                      </span>
                    </div>
                  ))}

                    </div>
                  ))}
                </div>
              )}
            </div>

            {!sportsOnly && (
              <button type="button" onClick={() => setTickerPaused(v => !v)} aria-pressed={tickerPaused}
                aria-label={tickerPaused ? "Resume ticker" : "Pause ticker to read"}
                className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-black/10 bg-white/70 px-2 text-[11px] font-semibold">
                {tickerPaused ? "▶" : "⏸"}
              </button>
            )}
            {onOpenPulse && !sportsOnly && (
              <button
                onClick={onOpenPulse}
                className="inline-flex min-h-11 items-center gap-1 text-[11px] font-medium text-[#0066cc] hover:underline shrink-0"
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
