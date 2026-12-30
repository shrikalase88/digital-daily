"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import WeatherWidget from "./weather-widget";
import StockWidget from "./stock-widget";
import { LiveSportsTicker } from "./live-sports-ticker";

interface PulseDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = "all" | "markets" | "weather" | "sports";

export default function PulseDrawer({ isOpen, onClose }: PulseDrawerProps) {
  const [activeTab, setActiveTab] = useState<TabType>("all");

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/45 backdrop-blur-xs">
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
          className="relative w-full max-w-[min(32rem,100vw)] editorial-surface border-t rounded-t-[32px] p-5 sm:p-6 max-h-[85vh] overflow-y-auto no-scrollbar shadow-2xl z-10 text-[#141413]"
        >
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-black/15" />

          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-[family-name:var(--font-editorial)] text-2xl font-bold text-[#141413]">Pulse</h3>
              <p className="text-[11px] text-zinc-500">
                Markets, sports &amp; weather — delayed/reference data, see as-of times
              </p>
            </div>

            <button
              onClick={onClose}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white border border-black/10 text-zinc-500 hover:text-[#141413] transition-colors"
              aria-label="Close"
            >
              <X size={15} />
            </button>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#EFECE6] rounded-xl mb-4 border border-black/[0.06]">
            {(
              [
                { id: "all", label: "Overview" },
                { id: "markets", label: "Markets" },
                { id: "weather", label: "Weather" },
                { id: "sports", label: "Sports" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-h-11 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? "bg-white text-[#141413] shadow-2xs"
                    : "text-zinc-600 hover:text-[#141413]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="space-y-4 pb-4">
            {(activeTab === "all" || activeTab === "sports") && (
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                  Scores
                </span>
                <div className="rounded-xl overflow-hidden border border-black/[0.08]">
                  <LiveSportsTicker sportsOnly />
                </div>
              </div>
            )}

            {(activeTab === "all" || activeTab === "markets") && <StockWidget />}
            {(activeTab === "all" || activeTab === "weather") && <WeatherWidget />}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
