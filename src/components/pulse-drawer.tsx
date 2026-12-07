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
      <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/75 backdrop-blur-sm">
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className="relative w-full max-w-lg bg-[#141417] border-t border-white/10 rounded-t-3xl p-5 sm:p-6 max-h-[85vh] overflow-y-auto no-scrollbar shadow-2xl z-10"
        >
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/15" />

          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Live Pulse</h3>
              <p className="text-[11px] text-zinc-400">
                Real-time markets, sports &amp; weather
              </p>
            </div>

            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.05] border border-white/[0.08] text-zinc-400 hover:text-white transition-colors"
              aria-label="Close"
            >
              <X size={15} />
            </button>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#0B0B0D] rounded-xl mb-4 border border-white/[0.06]">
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
                className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? "bg-white/[0.12] text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="space-y-4 pb-4">
            {(activeTab === "all" || activeTab === "sports") && (
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                  Scores
                </span>
                <div className="rounded-xl overflow-hidden border border-white/[0.08]">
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
