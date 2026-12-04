"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Radar } from "lucide-react";
import { TIER_CONFIGS } from "@/lib/subscriptions";
import type { SubscriptionTier } from "@/lib/types";
import { cn } from "@/lib/utils";

interface TierSimulatorHeaderProps {
  tier: SubscriptionTier;
  onTierChange: (tier: SubscriptionTier) => void;
  totalDeals: number;
  lockedDeals: number;
}

const TIERS: SubscriptionTier[] = ["FREE", "PLUS", "PREMIUM"];

export function TierSimulatorHeader({
  tier,
  onTierChange,
  totalDeals,
  lockedDeals,
}: TierSimulatorHeaderProps) {
  const prefersReduced = useReducedMotion();
  const caps = TIER_CONFIGS[tier];

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
            <Radar className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-zinc-100">
                LootFlight
              </span>
              <span className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-emerald-400">
                v2.4 RADAR
              </span>
            </div>
            <p className="hidden text-xs text-zinc-400 sm:block">
              {caps.tagline}
            </p>
          </div>
        </div>

        {/* Tier Simulator Switcher */}
        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-[11px] uppercase tracking-wider text-zinc-400 md:inline">
            Symulator planu:
          </span>

          <div
            role="tablist"
            aria-label="Symulator planu subskrypcji"
            className="inline-flex rounded-lg border border-zinc-800 bg-zinc-900/90 p-1"
          >
            {TIERS.map((t) => {
              const active = tier === t;
              return (
                <button
                  key={t}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => onTierChange(t)}
                  className={cn(
                    "relative rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400",
                    active ? "text-zinc-950" : "text-zinc-300 hover:text-zinc-100"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : "active-tier-pill"}
                      transition={{ type: "spring", stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-md bg-emerald-400"
                    />
                  )}
                  <span className="relative z-10">{TIER_CONFIGS[t].label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 font-mono text-[11px] text-zinc-300 lg:block">
            {lockedDeals > 0 ? (
              <span>
                <strong className="text-amber-400">{lockedDeals}</strong>/{totalDeals} zablok.
              </span>
            ) : (
              <span>
                <strong className="text-emerald-400">{totalDeals}</strong> live
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
