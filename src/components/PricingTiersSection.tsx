"use client";

import { Check, Lock, Zap } from "lucide-react";
import { TIER_CONFIGS } from "@/lib/subscriptions";
import type { SubscriptionTier } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PricingTiersSectionProps {
  activeTier: SubscriptionTier;
  onSelectTier: (tier: SubscriptionTier) => void;
}

const FEATURES_BY_TIER: Record<SubscriptionTier, string[]> = {
  FREE: [
    "Feed okazji z opóźnieniem +2h",
    "1 aktywna reguła Sniper Alert",
    "Podstawowy podgląd trasy i ceny",
  ],
  PLUS: [
    "Natychmiastowe okazje Economy (0 min opóźnienia)",
    "Pełna historia cen 30d + kody Fare Basis",
    "Nielimitowane filtry tras (WAW -> NRT < 1800)",
    "Do 5 reguł Sniper Alerts",
  ],
  PREMIUM: [
    "Natychmiastowe Error Fare & Business/First Glitch",
    "Priorytetowy skaner (0ms bufora)",
    "Nielimitowane reguły Sniper Alerts",
    "Pełna telemetria GDS & Playwright Worker",
  ],
};

export function PricingTiersSection({
  activeTier,
  onSelectTier,
}: PricingTiersSectionProps) {
  const tiers: SubscriptionTier[] = ["FREE", "PLUS", "PREMIUM"];

  return (
    <section className="rounded-2xl border border-slate-800/80 bg-[#0b101b]/70 p-6">
      <div className="mb-6">
        <span className="font-mono text-xs uppercase tracking-wider text-amber-400">
          PLANY SUBSKRYPCYJNE SAAS
        </span>
        <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-100">
          Wybierz szybkość reakcji na błędy cenowe
        </h2>
        <p className="mt-1 max-w-prose text-sm text-slate-300">
          Error fare’y znikają średnio w 45–90 minut. Kliknij dowolny plan,
          aby natychmiast przetestować jego uprawnienia w symulatorze powyżej.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {tiers.map((tierKey) => {
          const cfg = TIER_CONFIGS[tierKey];
          const isCurrent = activeTier === tierKey;
          const isPremium = tierKey === "PREMIUM";

          return (
            <div
              key={tierKey}
              className={cn(
                "flex flex-col justify-between rounded-xl border p-5 transition-all duration-150",
                isPremium
                  ? "border-amber-500/45 bg-[#0b101b] lg:col-span-5"
                  : "border-slate-800/80 bg-[#05070b] lg:col-span-3",
                tierKey === "PLUS" && "lg:col-span-4",
                isCurrent && "ring-1 ring-amber-400/70"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-semibold uppercase tracking-wider text-slate-100">
                    {cfg.label}
                  </span>
                  {isPremium && (
                    <span className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-medium text-amber-300">
                      <Zap className="h-3 w-3" />
                      LIVE ERROR FARES
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="font-display text-3xl font-bold text-slate-100">
                    {cfg.monthlyPricePln === 0
                      ? "0 PLN"
                      : `${cfg.monthlyPricePln} PLN`}
                  </span>
                  <span className="font-mono text-xs text-slate-400">/ mies.</span>
                </div>

                <p className="mt-2 text-xs text-slate-300">{cfg.tagline}</p>

                <ul className="mt-4 space-y-2 border-t border-slate-800/80 pt-4">
                  {FEATURES_BY_TIER[tierKey].map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2 text-xs text-slate-200"
                    >
                      {tierKey === "FREE" && feat.includes("+2h") ? (
                        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      ) : (
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      )}
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectTier(tierKey)}
                className={cn(
                  "mt-6 w-full rounded-lg px-4 py-2.5 font-mono text-xs font-semibold transition-all duration-150 active:scale-[0.98]",
                  isCurrent
                    ? "border border-amber-500/50 bg-amber-500/15 text-amber-300"
                    : isPremium
                      ? "bg-amber-500 text-slate-950 hover:bg-amber-400"
                      : "border border-slate-700 bg-[#0b101b] text-slate-100 hover:border-slate-600 hover:bg-slate-800"
                )}
              >
                {isCurrent ? "Aktywny w symulatorze" : `Symuluj plan ${cfg.label}`}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
