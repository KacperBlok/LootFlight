"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Clock, Lock, Sparkles, Zap } from "lucide-react";
import type { GatedFlightDeal } from "@/lib/subscriptions";
import type { GlitchCategory } from "@/lib/types";
import { cn, formatPLN, formatRelativeMinutes } from "@/lib/utils";
import { FlightArcSvg } from "./FlightArcSvg";

interface DealCardProps {
  deal: GatedFlightDeal;
  featured?: boolean;
  onSelect: (deal: GatedFlightDeal) => void;
}

const CATEGORY_META: Record<
  GlitchCategory,
  { label: string; className: string }
> = {
  ERROR_FARE: {
    label: "ERROR FARE",
    className:
      "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  },
  BUSINESS_GLITCH: {
    label: "BUSINESS GLITCH",
    className:
      "border-amber-500/40 bg-amber-500/15 text-amber-300",
  },
  FLASH_DROP: {
    label: "FLASH DROP",
    className:
      "border-sky-500/40 bg-sky-500/15 text-sky-300",
  },
  HOT_DEAL: {
    label: "HOT DEAL",
    className:
      "border-zinc-700 bg-zinc-800/80 text-zinc-200",
  },
};

export function DealCard({ deal, featured = false, onSelect }: DealCardProps) {
  const prefersReduced = useReducedMotion();
  const meta = CATEGORY_META[deal.category];

  return (
    <motion.article
      layout={!prefersReduced}
      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      onClick={() => onSelect(deal)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(deal);
        }
      }}
      className={cn(
        "group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-5 backdrop-blur-sm transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-zinc-700 hover:bg-zinc-900/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 active:scale-[0.99]",
        featured && "border-emerald-500/30 bg-zinc-900/80"
      )}
    >
      {/* Top badges */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] font-medium tracking-wider",
              meta.className
            )}
          >
            {deal.category === "ERROR_FARE" && (
              <Zap className="h-3 w-3 text-emerald-400" />
            )}
            {meta.label}
          </span>
          <span className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 font-mono text-[11px] text-zinc-300">
            {deal.cabin.replace("_", " ")}
          </span>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-xs">
          <span className="text-zinc-400">SCORE</span>
          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-semibold text-emerald-400">
            {deal.lootScore}
          </span>
        </div>
      </div>

      {/* Route + Price */}
      <div className="mt-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-xl font-bold tracking-tight text-zinc-100">
              {deal.origin.iata}
            </span>
            <span className="text-zinc-500">→</span>
            <span className="font-mono text-xl font-bold tracking-tight text-emerald-400">
              {deal.destination.iata}
            </span>
          </div>
          <p className="mt-0.5 truncate text-sm text-zinc-300">
            {deal.origin.city} → {deal.destination.city} ({deal.destination.country})
          </p>
        </div>

        <div className="shrink-0 text-right">
          <div className="font-mono text-xs text-zinc-400 line-through">
            {formatPLN(deal.historicalAvg90dPln)}
          </div>
          <div className="font-mono text-2xl font-bold tracking-tight text-zinc-100">
            {formatPLN(deal.pricePln)}
          </div>
          <div className="font-mono text-xs font-medium text-emerald-400">
            -{Math.round(deal.discountPercent)}% taniej
          </div>
        </div>
      </div>

      {/* Compact flight arc */}
      <div className="my-3">
        <FlightArcSvg
          originIata={deal.origin.iata}
          destinationIata={deal.destination.iata}
          layoverAirport={deal.layoverAirport}
          compact
        />
      </div>

      {/* Reasons */}
      <div className="flex flex-wrap gap-1.5">
        {deal.reasons.slice(0, 2).map((reason) => (
          <span
            key={reason}
            className="inline-flex items-center gap-1 rounded border border-zinc-800/90 bg-zinc-950/60 px-2 py-0.5 text-[11px] text-zinc-300"
          >
            <Sparkles className="h-2.5 w-2.5 text-emerald-400" />
            {reason}
          </span>
        ))}
      </div>

      {/* Footer metadata */}
      <div className="mt-4 flex items-center justify-between border-t border-zinc-800/80 pt-3 font-mono text-[11px] text-zinc-400">
        <span className="flex items-center gap-1.5">
          <Clock className="h-3 w-3" />
          {formatRelativeMinutes(deal.ageMinutes)} • {deal.airline}
        </span>
        <span className="inline-flex items-center gap-1 text-zinc-200 group-hover:text-emerald-400">
          Inspekcja
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>

      {/* Tier lock overlay */}
      {deal.isLockedByTier && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/80 p-5 text-center backdrop-blur-[3px]">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 text-emerald-400">
            <Lock className="h-4 w-4" />
          </div>
          <p className="mt-2.5 text-sm font-semibold text-zinc-100">
            {deal.origin.iata} → {deal.destination.iata} ({deal.category.replace("_", " ")})
          </p>
          <p className="mt-1 max-w-xs text-xs text-zinc-300">
            {deal.lockReason}
          </p>
          <span className="mt-3 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-medium text-emerald-300">
            Przełącz symulator na {deal.requiredTier ?? "PLUS"} w nagłówku
          </span>
        </div>
      )}
    </motion.article>
  );
}

export function DealCardSkeleton() {
  return (
    <div className="h-64 animate-pulse rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5">
      <div className="flex justify-between">
        <div className="h-5 w-24 rounded bg-zinc-800" />
        <div className="h-5 w-14 rounded bg-zinc-800" />
      </div>
      <div className="mt-5 flex justify-between">
        <div className="h-7 w-32 rounded bg-zinc-800" />
        <div className="h-8 w-24 rounded bg-zinc-800" />
      </div>
      <div className="mt-6 h-12 w-full rounded bg-zinc-800/70" />
      <div className="mt-6 h-4 w-48 rounded bg-zinc-800" />
    </div>
  );
}
