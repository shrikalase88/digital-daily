"use client";

import { useState } from "react";
import { TrendingUp, MapPin } from "lucide-react";
import { useWeatherLocation } from "@/hooks/use-weather-location";
import { useLivePulse, type Match } from "@/hooks/use-live-pulse";
import LocationModal from "@/components/location-modal";

const SPORT_LABELS: Record<Match["sport"], string> = {
  cricket: "CRICKET",
  football: "FOOTBALL",
  f1: "F1",
  nba: "NBA",
};

const SPORT_DOT_COLORS: Record<Match["sport"], string> = {
  cricket: "bg-emerald-400",
  football: "bg-rose-400",
  f1: "bg-sky-400",
  nba: "bg-amber-400",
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
      <div className="w-full bg-[#09090b]/85 backdrop-blur-xl border-y border-white/[0.06] py-1.5 transition-colors">
        <div className="mx-auto max-w-7xl 2xl:max-w-[1536px] px-4 sm:px-6 lg:px-8">
          <div
            className="relative overflow-hidden"
            style={{
              maskImage:
                "linear-gradient(to right, transparent, black 16px, black calc(100% - 16px), transparent)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent, black 16px, black calc(100% - 16px), transparent)",
            }}
          >
            {loading && matches.length === 0 && !stocks && !weather ? (
              <div className="flex items-center gap-2 py-0.5 overflow-hidden animate-pulse">
                <div className="h-7 w-36 rounded-full bg-white/[0.05]" />
                <div className="h-7 w-32 rounded-full bg-white/[0.05]" />
                <div className="h-7 w-32 rounded-full bg-white/[0.05]" />
                <div className="h-7 w-44 rounded-full bg-white/[0.05]" />
              </div>
            ) : (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth py-0.5">
                {/* ── 1. Live Weather Pill with Location Change ── */}
                {!sportsOnly && weather && (
                  <div className="flex flex-shrink-0 items-center rounded-full border border-sky-500/25 bg-sky-950/20 px-2.5 py-1 text-left group">
                    <button
                      onClick={onOpenPulse}
                      className="flex items-center gap-1.5 hover:opacity-85 transition-opacity"
                      title="View weather details"
                    >
                      <span className="text-sm">{weather.icon || "☀️"}</span>
                      <span className="font-mono text-[11px] font-semibold text-zinc-100">
                        {weather.temperature}°C
                      </span>
                    </button>

                    <button
                      onClick={handleLocationClick}
                      className="ml-1.5 flex items-center gap-1 rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium text-sky-300 hover:bg-sky-500/20 hover:text-white transition-all active:scale-[0.97]"
                      title="Change city or auto-detect location"
                      aria-label="Change city or auto-detect location"
                    >
                      <MapPin size={10} className="text-sky-400 shrink-0" />
                      <span className="truncate max-w-[85px] sm:max-w-[110px]">
                        {weather.city}
                      </span>
                    </button>
                  </div>
                )}

                {/* ── 2. BSE Sensex Market Index Pill ── */}
                {!sportsOnly && stocks?.bse && (
                  <button
                    onClick={onOpenPulse}
                    className="flex flex-shrink-0 items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-950/20 hover:bg-emerald-950/35 px-3 py-1 transition-all text-left active:scale-[0.98]"
                  >
                    <TrendingUp
                      size={12}
                      className={
                        stocks.bse.change >= 0 ? "text-emerald-400" : "text-rose-400"
                      }
                    />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                      SENSEX
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-zinc-100 tabular-nums">
                      {stocks.bse.price.toLocaleString("en-IN", {
                        maximumFractionDigits: 0,
                      })}
                    </span>
                    <span
                      className={`text-[10px] font-semibold ${
                        stocks.bse.change >= 0 ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {stocks.bse.change >= 0 ? "+" : ""}
                      {stocks.bse.changePercent.toFixed(2)}%
                    </span>
                  </button>
                )}

                {/* ── 3. NSE Nifty Market Index Pill ── */}
                {!sportsOnly && stocks?.nse && (
                  <button
                    onClick={onOpenPulse}
                    className="flex flex-shrink-0 items-center gap-2 rounded-full border border-teal-500/20 bg-teal-950/20 hover:bg-teal-950/35 px-3 py-1 transition-all text-left active:scale-[0.98]"
                  >
                    <TrendingUp
                      size={12}
                      className={
                        stocks.nse.change >= 0 ? "text-teal-400" : "text-rose-400"
                      }
                    />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
                      NIFTY 50
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-zinc-100 tabular-nums">
                      {stocks.nse.price.toLocaleString("en-IN", {
                        maximumFractionDigits: 0,
                      })}
                    </span>
                    <span
                      className={`text-[10px] font-semibold ${
                        stocks.nse.change >= 0 ? "text-teal-400" : "text-rose-400"
                      }`}
                    >
                      {stocks.nse.change >= 0 ? "+" : ""}
                      {stocks.nse.changePercent.toFixed(2)}%
                    </span>
                  </button>
                )}

                {/* ── 4. Live Sports Matches ── */}
                {matches.map((match) => (
                  <div
                    key={match.id}
                    className="flex flex-shrink-0 items-center gap-2 rounded-full border border-white/[0.08] bg-[#121217]/90 px-3 py-1 transition-all hover:border-white/[0.18]"
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                        SPORT_DOT_COLORS[match.sport]
                      } ${match.live ? "animate-pulse" : "opacity-40"}`}
                    />

                    <span className="text-[9px] font-bold tracking-wider text-zinc-400 uppercase shrink-0">
                      {SPORT_LABELS[match.sport]}
                    </span>

                    <span className="text-[11px] font-medium text-zinc-200 shrink-0">
                      {match.homeTeam}
                    </span>
                    <span className="font-mono text-xs font-semibold text-white tabular-nums shrink-0">
                      {match.homeScore}
                    </span>
                    <span className="text-zinc-500 text-[10px] shrink-0">vs</span>
                    <span className="font-mono text-xs font-semibold text-white tabular-nums shrink-0">
                      {match.awayScore}
                    </span>
                    <span className="text-[11px] font-medium text-zinc-200 shrink-0">
                      {match.awayTeam}
                    </span>

                    <div
                      className={`shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-bold border ${
                        match.live
                          ? "bg-rose-500/20 border-rose-500/30 text-rose-300"
                          : "bg-white/[0.04] border-white/10 text-zinc-400"
                      }`}
                    >
                      {match.status}
                    </div>
                  </div>
                ))}
              </div>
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
