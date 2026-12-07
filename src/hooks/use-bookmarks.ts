"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "digital-daily-bookmarks";
const EMPTY_BOOKMARKS: string[] = [];

let cachedBookmarks: string[] | null = null;
const listeners = new Set<() => void>();
let storageBound = false;

function readStorage(): string[] {
  if (typeof window === "undefined") return EMPTY_BOOKMARKS;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? (JSON.parse(stored) as string[]) : EMPTY_BOOKMARKS;
  } catch {
    return EMPTY_BOOKMARKS;
  }
}

function getSnapshot(): string[] {
  if (typeof window === "undefined") return EMPTY_BOOKMARKS;
  if (!storageBound) {
    storageBound = true;
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY) {
        cachedBookmarks = readStorage();
        listeners.forEach((l) => l());
      }
    });
  }
  if (cachedBookmarks === null) {
    cachedBookmarks = readStorage();
  }
  return cachedBookmarks;
}

function getServerSnapshot(): string[] {
  return EMPTY_BOOKMARKS;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useBookmarks() {
  const bookmarks = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleBookmark = useCallback((id: string) => {
    const current = getSnapshot();
    const next = current.includes(id)
      ? current.filter((b) => b !== id)
      : [...current, id];
    cachedBookmarks = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* localStorage full or unavailable */
    }
    listeners.forEach((l) => l());
  }, []);

  const isBookmarked = useCallback((id: string) => bookmarks.includes(id), [bookmarks]);

  return { bookmarks, toggleBookmark, isBookmarked };
}
