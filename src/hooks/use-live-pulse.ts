"use client";

import { useEffect, useCallback, useSyncExternalStore } from "react";
import type { WeatherData } from "@/lib/types";
import type { UserLocation } from "@/hooks/use-weather-location";

export interface Match {
  id: string;
  sport: "cricket" | "football" | "f1" | "nba";
  league: string;
  homeTeam: string;
  homeScore: string;
  awayTeam: string;
  awayScore: string;
  status: string;
  live: boolean;
  fetchedAt?: string;
}

export interface StockData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}

export interface StocksResponse {
  bse?: StockData;
  nse?: StockData;
  marketStatus?: string;
  marketStatusLabel?: string;
}

interface PulseState {
  matches: Match[];
  stocks: StocksResponse | null;
  weather: WeatherData | null;
  loading: boolean;
}

const REFRESH_INTERVAL = 60000;

let state: PulseState = {
  matches: [],
  stocks: null,
  weather: null,
  loading: true,
};

let subscriberCount = 0;
let pollTimer: ReturnType<typeof setInterval> | null = null;
let visibilityBound = false;
let lastLocationKey = "";
let inflightWeather: Promise<void> | null = null;
let inflightAll: Promise<void> | null = null;

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

function getSnapshot(): PulseState {
  return state;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

async function fetchSport(url: string, sport: Match["sport"]): Promise<Match[]> {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.matches || []).map((m: Record<string, string | boolean>) => ({
      id: `${sport}-${m.id}`,
      sport,
      league: m.league,
      homeTeam: m.homeTeam,
      homeScore: m.homeScore,
      awayTeam: m.awayTeam,
      awayScore: m.awayScore,
      status: m.status,
      live: Boolean(m.live), fetchedAt: data.updatedAt,
    }));
  } catch {
    return [];
  }
}

export async function refreshPulseWeather(location: UserLocation | null): Promise<void> {
  if (inflightWeather) return inflightWeather;
  inflightWeather = (async () => {
    try {
      let url = "/api/weather/fallback";
      if (location?.lat && location?.lon) {
        url += `?lat=${location.lat}&lon=${location.lon}&city=${encodeURIComponent(
          location.city
        )}`;
      }
      const res = await fetch(url);
      if (res.ok) {
        const data = (await res.json()) as WeatherData;
        state = { ...state, weather: data };
        notify();
      }
    } catch {
      /* ignore */
    } finally {
      inflightWeather = null;
    }
  })();
  return inflightWeather;
}

export async function refreshPulseAll(location: UserLocation | null): Promise<void> {
  if (inflightAll) return inflightAll;
  inflightAll = (async () => {
    const [sportsResults, stockResult] = await Promise.all([
      Promise.allSettled([
        fetchSport("/api/sports/cricket", "cricket"),
        fetchSport("/api/sports/football", "football"),
        fetchSport("/api/sports/f1", "f1"),
        fetchSport("/api/sports/nba", "nba"),
      ]),
      fetch("/api/stocks")
        .then((res) => (res.ok ? (res.json() as Promise<StocksResponse>) : null))
        .catch(() => null),
      refreshPulseWeather(location),
    ]);

    const allMatches: Match[] = [];
    for (const r of sportsResults) {
      if (r.status === "fulfilled") allMatches.push(...r.value);
    }
    allMatches.sort((a, b) => {
      if (a.live && !b.live) return -1;
      if (!a.live && b.live) return 1;
      return 0;
    });

    state = {
      ...state,
      matches: allMatches,
      stocks: stockResult ?? state.stocks,
      loading: false,
    };
    notify();
  })().finally(() => {
    inflightAll = null;
  });
  return inflightAll;
}

export function useLivePulse(location: UserLocation | null) {
  const pulse = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const locationKey = location ? `${location.lat ?? ""},${location.lon ?? ""},${location.city}` : "";

  useEffect(() => {
    subscriberCount += 1;
    const isFirstSubscriber = subscriberCount === 1;

    if (isFirstSubscriber) {
      lastLocationKey = locationKey;
      void refreshPulseAll(location);
      pollTimer = setInterval(() => {
        if (typeof document === "undefined" || document.visibilityState === "visible") {
          void refreshPulseAll(location);
        }
      }, REFRESH_INTERVAL);

      if (!visibilityBound && typeof document !== "undefined") {
        visibilityBound = true;
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible" && subscriberCount > 0) {
            void refreshPulseAll(location);
          }
        });
      }
    } else if (locationKey !== lastLocationKey) {
      lastLocationKey = locationKey;
      void refreshPulseWeather(location);
    }

    return () => {
      subscriberCount = Math.max(0, subscriberCount - 1);
      if (subscriberCount === 0 && pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locationKey]);

  const refetchWeather = useCallback(() => refreshPulseWeather(location), [location]);

  return { ...pulse, refetchWeather };
}
