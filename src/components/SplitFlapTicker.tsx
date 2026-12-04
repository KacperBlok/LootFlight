"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PlaneTakeoff } from "lucide-react";
import type { GatedFlightDeal } from "@/lib/subscriptions";
import { formatPLN } from "@/lib/utils";

interface SplitFlapTickerProps {
  deals: GatedFlightDeal[];
  onSelectDeal: (deal: GatedFlightDeal) => void;
}

export function SplitFlapTicker({
  deals,
  onSelectDeal,
}: SplitFlapTickerProps) {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);

  const activeDeals = deals.slice(0, 6);

  useEffect(() => {
    if (activeDeals.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % activeDeals.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [activeDeals.length]);

  if (activeDeals.length === 0) return null;

  const current = activeDeals[index % activeDeals.length];

  return (
    <div className="border-b border-slate-800/80 bg-[#070a12]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-400">
            <PlaneTakeoff className="h-3 w-3" />
            SOLARI FEED
          </span>
          <span className="hidden font-mono text-[11px] text-slate-400 sm:inline">
            WYKRYTE ANOMALIE NA ŻYWO:
          </span>
        </div>

        <div className="relative flex-1 overflow-hidden" style={{ perspective: 500 }}>
          <AnimatePresence mode="wait">
            <motion.button
              key={current.id}
              type="button"
              onClick={() => onSelectDeal(current)}
              initial={
                prefersReduced
                  ? false
                  : { rotateX: -75, opacity: 0, y: -6 }
              }
              animate={{ rotateX: 0, opacity: 1, y: 0 }}
              exit={
                prefersReduced
                  ? undefined
                  : { rotateX: 75, opacity: 0, y: 6 }
              }
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="flex w-full items-center justify-between gap-3 rounded border border-slate-800/80 bg-[#0b101b] px-3 py-1 text-left font-mono text-xs transition-colors hover:border-amber-500/40"
            >
              <span className="flex items-center gap-2 truncate">
                <span className="font-bold text-slate-100">
                  {current.origin.iata} → {current.destination.iata}
                </span>
                <span className="hidden text-slate-400 md:inline">
                  {current.origin.city} — {current.destination.city}
                </span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-amber-300">
                  {current.category.replace("_", " ")}
                </span>
              </span>

              <span className="flex shrink-0 items-center gap-2.5">
                <span className="font-bold text-amber-400">
                  {formatPLN(current.pricePln)}
                </span>
                <span className="text-[11px] text-slate-300">
                  -{Math.round(current.discountPercent)}%
                </span>
              </span>
            </motion.button>
          </AnimatePresence>
        </div>

        <div className="hidden font-mono text-[11px] text-slate-400 lg:block">
          {(index % activeDeals.length) + 1}/{activeDeals.length}
        </div>
      </div>
    </div>
  );
}
