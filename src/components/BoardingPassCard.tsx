"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Clock, ExternalLink, Lock, Plane, Sparkles, Zap } from "lucide-react";
import type { GatedFlightDeal } from "@/lib/subscriptions";
import type { GlitchCategory } from "@/lib/types";
import { cn, formatPLN, formatRelativeMinutes, resolveBookingUrl } from "@/lib/utils";

interface BoardingPassCardProps {
  deal: GatedFlightDeal;
  index: number;
  onSelect: (deal: GatedFlightDeal) => void;
}

const CATEGORY_META: Record<
  GlitchCategory,
  { label: string; badgeClass: string }
> = {
  ERROR_FARE: {
    label: "ERROR FARE",
    badgeClass: "border-amber-500/50 bg-amber-500/15 text-amber-300",
  },
  BUSINESS_GLITCH: {
    label: "BUSINESS GLITCH",
    badgeClass: "border-orange-500/50 bg-orange-500/15 text-orange-300",
  },
  FLASH_DROP: {
    label: "FLASH DROP",
    badgeClass: "border-sky-500/40 bg-sky-500/15 text-sky-300",
  },
  HOT_DEAL: {
    label: "HOT DEAL",
    badgeClass: "border-slate-700 bg-slate-800/80 text-slate-200",
  },
};

export function BoardingPassCard({
  deal,
  index,
  onSelect,
}: BoardingPassCardProps) {
  const prefersReduced = useReducedMotion();
  const meta = CATEGORY_META[deal.category];
  const durationHours = Math.floor(deal.totalDurationMinutes / 60);
  const durationMins = deal.totalDurationMinutes % 60;

  return (
    <motion.article
      layout={!prefersReduced}
      initial={prefersReduced ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.24,
        delay: Math.min(index * 0.04, 0.3),
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={prefersReduced ? undefined : { y: -2 }}
      onClick={() => onSelect(deal)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(deal);
        }
      }}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border border-slate-800/90 bg-[#0b101b]/95 transition-colors duration-150 hover:border-amber-500/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 md:flex-row"
    >
      {/* Left Main Boarding Pass Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider",
                meta.badgeClass
              )}
            >
              {deal.category === "ERROR_FARE" && (
                <Zap className="h-3 w-3 text-amber-400" />
              )}
              {meta.label}
            </span>
            <span className="rounded border border-slate-800 bg-[#05070b] px-2 py-0.5 font-mono text-[10px] text-slate-300">
              {deal.cabin.replace("_", " ")}
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              {deal.airline}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
            <Clock className="h-3 w-3" />
            {formatRelativeMinutes(deal.ageMinutes)}
          </span>
        </div>

        {/* Route Visualization Strip */}
        <div className="my-4 grid grid-cols-12 items-center gap-3">
          <div className="col-span-3">
            <div className="font-display text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
              {deal.origin.iata}
            </div>
            <div className="truncate text-xs text-slate-400">
              {deal.origin.city}
            </div>
          </div>

          <div className="col-span-6 flex flex-col items-center">
            <div className="mb-1 font-mono text-[10px] text-slate-400">
              {durationHours}h {durationMins}m •{" "}
              {deal.stops === 0
                ? "DIRECT"
                : `via ${deal.layoverAirport ?? "1 stop"}`}
            </div>
            <div className="relative flex w-full items-center">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
              <div className="mx-1.5 h-[1px] flex-1 border-b border-dashed border-slate-700 group-hover:border-amber-500/60" />
              <Plane className="h-3.5 w-3.5 text-amber-400 transition-transform duration-200 ease-out group-hover:translate-x-1.5" />
              <div className="mx-1.5 h-[1px] flex-1 border-b border-dashed border-slate-700 group-hover:border-amber-500/60" />
              <span className="h-2 w-2 rounded-full bg-amber-400" />
            </div>
            <div className="mt-1 font-mono text-[10px] text-slate-500">
              {deal.departureDate} — {deal.returnDate}
            </div>
          </div>

          <div className="col-span-3 text-right">
            <div className="font-display text-2xl font-bold tracking-tight text-amber-400 sm:text-3xl">
              {deal.destination.iata}
            </div>
            <div className="truncate text-xs text-slate-400">
              {deal.destination.city}
            </div>
          </div>
        </div>

        {/* Signals */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
          <div className="flex flex-wrap gap-1.5">
            {deal.reasons.slice(0, 2).map((reason) => (
              <span
                key={reason}
                className="inline-flex items-center gap-1 rounded border border-slate-800 bg-[#05070b] px-2 py-0.5 text-[11px] text-slate-300"
              >
                <Sparkles className="h-2.5 w-2.5 text-amber-400" />
                {reason}
              </span>
            ))}
          </div>

          <span className="font-mono text-[11px] text-slate-400">
            FARE: <strong className="text-slate-200">{deal.fareBasisCode}</strong>
          </span>
        </div>
      </div>

      {/* Perforated Divider with Boarding Pass Notches */}
      <div className="relative hidden w-4 shrink-0 md:flex md:flex-col md:items-center md:justify-center">
        <div className="absolute -top-2.5 h-5 w-5 rounded-full border border-slate-800/90 bg-[#05070b]" />
        <div className="boarding-perforation h-[calc(100%-24px)] w-[1px]" />
        <div className="absolute -bottom-2.5 h-5 w-5 rounded-full border border-slate-800/90 bg-[#05070b]" />
      </div>

      {/* Right Tear-off Stub */}
      <div className="flex flex-row items-center justify-between border-t border-dashed border-slate-800 bg-[#080c15] p-5 md:w-56 md:flex-col md:items-end md:justify-between md:border-t-0">
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-slate-400">SCORE</span>
          <span className="rounded bg-amber-500/15 px-2 py-0.5 font-bold text-amber-400">
            {deal.lootScore}/100
          </span>
        </div>

        <div className="text-right">
          <div className="font-mono text-xs text-slate-400 line-through">
            {formatPLN(deal.historicalAvg90dPln)}
          </div>
          <div className="font-display text-2xl font-bold tracking-tight text-slate-100">
            {formatPLN(deal.pricePln)}
          </div>
          <div className="font-mono text-xs font-semibold text-amber-400">
            -{Math.round(deal.discountPercent)}% poniżej śr.
          </div>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <a
            href={resolveBookingUrl(
              deal.origin.iata,
              deal.destination.iata,
              deal.bookingUrl
            )}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-300 transition-colors hover:bg-amber-500 hover:text-slate-950"
          >
            Kup lot
            <ExternalLink className="h-3 w-3" />
          </a>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-300 group-hover:text-amber-400">
            Detale
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>

      {/* Tier Lock Overlay */}
      {deal.isLockedByTier && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#05070b]/85 p-5 text-center backdrop-blur-[3px]">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-[#0b101b] text-amber-400">
            <Lock className="h-4 w-4" />
          </div>
          <p className="mt-2 font-display text-sm font-semibold text-slate-100">
            {deal.origin.iata} → {deal.destination.iata} ({deal.category.replace("_", " ")})
          </p>
          <p className="mt-1 max-w-sm text-xs text-slate-300">
            {deal.lockReason}
          </p>
          <span className="mt-3 rounded border border-amber-500/40 bg-amber-500/15 px-3 py-1 font-mono text-[11px] font-semibold text-amber-300">
            Przełącz symulator na {deal.requiredTier ?? "PLUS"}
          </span>
        </div>
      )}
    </motion.article>
  );
}

export function BoardingPassSkeleton() {
  return (
    <div className="h-44 animate-pulse rounded-xl border border-slate-800/80 bg-[#0b101b]/60 p-5">
      <div className="flex justify-between">
        <div className="h-5 w-36 rounded bg-slate-800" />
        <div className="h-5 w-20 rounded bg-slate-800" />
      </div>
      <div className="mt-6 flex items-center justify-between">
        <div className="h-8 w-20 rounded bg-slate-800" />
        <div className="h-3 w-48 rounded bg-slate-800" />
        <div className="h-8 w-20 rounded bg-slate-800" />
      </div>
    </div>
  );
}
