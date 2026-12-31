"use client";

import { useState, useRef, useEffect } from "react";
import { Search, X } from "lucide-react";

interface SearchBarProps {
  value?: string;
  onSearch: (query: string) => void;
}

export default function SearchBar({ value, onSearch }: SearchBarProps) {
  const [internal, setInternal] = useState("");
  const query = value ?? internal;
  const inputRef = useRef<HTMLInputElement>(null);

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

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(query);
      }}
      role="search"
      className="relative w-full min-w-0"
    >
      <Search
        size={15}
        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
      />
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => {
          setInternal(e.target.value);
          onSearch(e.target.value);
        }}
        placeholder="Search headlines..."
        aria-label="Search headlines"
        className="min-h-11 w-full min-w-0 rounded-full bg-white py-2 pl-10 pr-12 text-[16px] text-[#1d1d1f] placeholder:text-zinc-400 outline-none border border-black/[0.1] transition-colors focus:border-[#1d1d1f]/40 shadow-2xs sm:text-sm"
      />
      <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center">
        {query ? (
          <button
            type="button"
            onClick={() => {
              setInternal("");
              onSearch("");
              inputRef.current?.focus();
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 hover:text-[#1d1d1f]"
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        ) : (
          <kbd className="hidden sm:inline-flex items-center rounded bg-[#fbfbfd] px-1.5 py-0.5 text-[10px] font-mono text-zinc-500 border border-black/[0.08]">
            ⌘K
          </kbd>
        )}
      </div>
    </form>
  );
}
