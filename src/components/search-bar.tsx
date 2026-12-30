"use client";

import { useState, useRef, useEffect } from "react";
import { Search, X, SlidersHorizontal, Check } from "lucide-react";

interface SearchBarProps {
  value?: string;
  onSearch: (query: string) => void;
  sources: string[];
  activeSources: string[];
  onSourceToggle: (source: string) => void;
}

export default function SearchBar({
  value,
  onSearch,
  sources,
  activeSources,
  onSourceToggle,
}: SearchBarProps) {
  const [internal, setInternal] = useState(""); const query = value ?? internal; const setQuery=(v:string)=>setInternal(v);
  const [showSources, setShowSources] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setShowSources(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSearch(query);
  }

  function handleClear() {
    setQuery("");
    onSearch("");
    inputRef.current?.focus();
  }

  return (
    <div className="relative flex items-center gap-2 w-full">
      <form onSubmit={handleSubmit} role="search" className="relative flex-1 group">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-[#1d1d1f] transition-colors"
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            onSearch(e.target.value);
          }}
          placeholder="Search headlines or sources..."
          className="w-full rounded-xl bg-white py-1.5 sm:py-2 pl-9 pr-14 text-[16px] sm:text-xs text-[#1d1d1f] placeholder:text-zinc-400 outline-none border border-black/[0.1] transition-colors focus:border-[#1d1d1f]/40 shadow-2xs"
        />
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {query ? (
            <button
              type="button"
              onClick={handleClear}
              className="text-zinc-400 hover:text-[#1d1d1f] p-1 rounded transition-colors"
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          ) : (
            <kbd className="hidden sm:inline-flex items-center rounded bg-[#fbfbfd] px-1.5 py-0.5 text-[10px] font-mono text-zinc-500 border border-black/[0.08]">
              ⌘K
            </kbd>
          )}
        </div>
      </form>

      <div className="relative" ref={panelRef}>
        <button
          onClick={() => setShowSources(!showSources)}
          aria-expanded={showSources}
          aria-label="Filter sources"
          className={`flex h-9 sm:h-[34px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium border transition-colors ${
            activeSources.length < sources.length
              ? "text-white border-[#1d1d1f] bg-[#1d1d1f]"
              : "text-zinc-700 border-black/[0.1] bg-white hover:text-[#1d1d1f] hover:border-black/25"
          }`}
        >
          <SlidersHorizontal size={13} />
          <span className="hidden sm:inline">Sources</span>
          {activeSources.length < sources.length && (
            <span className="rounded bg-white text-[#1d1d1f] px-1.5 py-0.2 text-[10px] font-bold font-mono">
              {activeSources.length}
            </span>
          )}
        </button>

        {showSources && (
          <div className="absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] max-h-80 overflow-y-auto editorial-surface-elevated rounded-2xl p-3">
            <div className="mb-2 flex items-center justify-between px-2 pb-2 border-b border-black/[0.08]">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Filter Sources
              </span>
              <button
                onClick={() => {
                  sources.forEach((s) => {
                    if (!activeSources.includes(s)) onSourceToggle(s);
                  });
                }}
                className="text-xs font-medium text-zinc-600 hover:text-[#1d1d1f] transition-colors"
              >
                Select All
              </button>
            </div>
            <div className="space-y-0.5">
              {sources.map((source) => {
                const isSelected = activeSources.includes(source);
                return (
                  <button
                    key={source}
                    type="button"
                    onClick={() => onSourceToggle(source)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors text-left ${
                      isSelected
                        ? "text-[#1d1d1f] font-medium bg-[#fbfbfd]"
                        : "text-zinc-500 hover:bg-[#fbfbfd]/60 hover:text-zinc-800"
                    }`}
                  >
                    <span className="min-w-0 break-words text-left">{source}</span>
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded border text-[10px] transition-colors ${
                        isSelected
                          ? "bg-[#1d1d1f] border-[#1d1d1f] text-white"
                          : "border-zinc-300 bg-transparent"
                      }`}
                    >
                      {isSelected && <Check size={10} strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
