export type ThemeMode = "light" | "dark";
export const THEME_KEY = "digital-daily-theme";
const EVENT = "dd-theme";

export function getTheme(): ThemeMode {
  if (typeof document === "undefined") return "light";
  // Stored preference wins over the html attribute: on a subpage reload
  // Astryx <Theme> first mounts with the server snapshot ("light") and its
  // layout effect overwrites the inline script's data-theme="dark" before
  // useSyncExternalStore re-reads the snapshot. Reading the attribute first
  // then sticks the app in light (black inline body bg, light cards, wrong
  // toggle icon). localStorage is never clobbered that way.
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "dark" || stored === "light") return stored;
  } catch {}
  const attr = document.documentElement.dataset.theme;
  if (attr === "dark" || attr === "light") return attr;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyTheme(mode: ThemeMode, persist = true) {
  document.documentElement.dataset.theme = mode;
  document.documentElement.style.colorScheme = mode;
  document.documentElement.style.background = mode === "dark" ? "#000" : "#fbfbfd";
  if (document.body) document.body.style.background = document.documentElement.style.background;
  if (persist) { try { localStorage.setItem(THEME_KEY, mode); } catch {} }
  window.dispatchEvent(new CustomEvent<ThemeMode>(EVENT, { detail: mode }));
}

export function toggleTheme() { applyTheme(getTheme() === "dark" ? "light" : "dark"); }

export function subscribeTheme(cb: () => void) {
  const onEvent = () => cb();
  const onStorage = (e: StorageEvent) => {
    if (e.key !== THEME_KEY) return;
    if (e.newValue === "dark" || e.newValue === "light") {
      applyTheme(e.newValue, false);
    }
    cb();
  };
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystem = () => {
    let stored: string | null = null;
    try { stored = localStorage.getItem(THEME_KEY); } catch {}
    if (stored !== "dark" && stored !== "light") {
      const mode: ThemeMode = mq.matches ? "dark" : "light";
      applyTheme(mode, false);
      cb();
    }
  };
  window.addEventListener(EVENT, onEvent);
  window.addEventListener("storage", onStorage);
  mq.addEventListener?.("change", onSystem);
  return () => {
    window.removeEventListener(EVENT, onEvent);
    window.removeEventListener("storage", onStorage);
    mq.removeEventListener?.("change", onSystem);
  };
}
