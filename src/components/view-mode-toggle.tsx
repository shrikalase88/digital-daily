"use client";

import { LayoutGrid, List, Layers } from "lucide-react";

export type ViewMode = "bento" | "compact" | "visual";

interface ViewModeToggleProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

export default function ViewModeToggle({
  viewMode,
  onViewModeChange,
}: ViewModeToggleProps) {
  return (
    <div className="flex items-center gap-0.5 bg-white border border-black/[0.1] rounded-xl p-0.5 shadow-2xs">
      <button
        onClick={() => onViewModeChange("bento")}
        className={`flex h-7 items-center gap-1.5 px-2.5 rounded-lg text-xs font-medium transition-colors ${
          viewMode === "bento"
            ? "bg-[#141413] text-white"
            : "text-zinc-600 hover:text-[#141413]"
        }`}
        title="Grid View"
        aria-label="Grid View"
      >
        <LayoutGrid size={13} />
        <span className="hidden sm:inline text-[11px]">Grid</span>
      </button>

      <button
        onClick={() => onViewModeChange("compact")}
        className={`flex h-7 items-center gap-1.5 px-2.5 rounded-lg text-xs font-medium transition-colors ${
          viewMode === "compact"
            ? "bg-[#141413] text-white"
            : "text-zinc-600 hover:text-[#141413]"
        }`}
        title="List View"
        aria-label="List View"
      >
        <List size={13} />
        <span className="hidden sm:inline text-[11px]">List</span>
      </button>

      <button
        onClick={() => onViewModeChange("visual")}
        className={`flex h-7 items-center gap-1.5 px-2.5 rounded-lg text-xs font-medium transition-colors ${
          viewMode === "visual"
            ? "bg-[#141413] text-white"
            : "text-zinc-600 hover:text-[#141413]"
        }`}
        title="Photo View"
        aria-label="Photo View"
      >
        <Layers size={13} />
        <span className="hidden sm:inline text-[11px]">Photo</span>
      </button>
    </div>
  );
}
