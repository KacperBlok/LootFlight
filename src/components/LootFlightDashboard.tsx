"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";
import { Lock, RefreshCw, Search, Zap } from "lucide-react";
import type { GatedFlightDeal } from "@/lib/subscriptions";
import { TIER_CONFIGS } from "@/lib/subscriptions";
import type {
  GlitchCategory,
  ProviderStatus,
  SniperAlertRule,
  SubscriptionTier,
} from "@/lib/types";
import { cn, formatPLN } from "@/lib/utils";
import { DealCard, DealCardSkeleton } from "./DealCard";
import { DealInspectorDrawer } from "./DealInspectorDrawer";
import { FlightArcSvg } from "./FlightArcSvg";
import { LiveRadarScanner } from "./LiveRadarScanner";
import { PriceAnomalyChart } from "./PriceAnomalyChart";
import { PricingTiersSection } from "./PricingTiersSection";
import { SniperAlertsPanel } from "./SniperAlertsPanel";
import { TierSimulatorHeader } from "./TierSimulatorHeader";

interface LootFlightDashboardProps {
  initialDeals: GatedFlightDeal[];
  initialTelemetry: ProviderStatus[];
  initialRules: SniperAlertRule[];
  initialMatchesByRuleId: Record<string, GatedFlightDeal[]>;
}

type FilterCategory = "ALL" | GlitchCategory;

const CATEGORY_TABS: { key: FilterCategory; label: string }[] = [
  { key: "ALL", label: "Wszystkie" },
  { key: "ERROR_FARE", label: "Error Fare" },
  { key: "BUSINESS_GLITCH", label: "Business Glitch" },
  { key: "FLASH_DROP", label: "Flash Drop" },
  { key: "HOT_DEAL", label: "Hot Deal" },
];

export function LootFlightDashboard({
  initialDeals,
  initialTelemetry,
  initialRules,
  initialMatchesByRuleId,
}: LootFlightDashboardProps) {
  const prefersReduced = useReducedMotion();
  const [tier, setTier] = useState<SubscriptionTier>("PREMIUM");
  const [deals, setDeals] = useState<GatedFlightDeal[]>(initialDeals);
  const [telemetry, setTelemetry] = useState<ProviderStatus[]>(initialTelemetry);
  const [rules, setRules] = useState<SniperAlertRule[]>(initialRules);
  const [matchesByRuleId, setMatchesByRuleId] = useState<
    Record<string, GatedFlightDeal[]>
  >(initialMatchesByRuleId);

  const [category, setCategory] = useState<FilterCategory>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingDeals, setLoadingDeals] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<GatedFlightDeal | null>(null);

  const caps = TIER_CONFIGS[tier];

  const fetchDeals = useCallback(
    async (
      nextTier: SubscriptionTier,
      nextCategory: FilterCategory,
      nextQuery: string
    ) => {
      setLoadingDeals(true);
      try {
        const params = new URLSearchParams({ tier: nextTier });
        if (nextCategory !== "ALL") params.set("category", nextCategory);
        if (nextQuery.trim() && TIER_CONFIGS[nextTier].canUseRouteFilters) {
          params.set("q", nextQuery.trim());
        }
        const res = await fetch(`/api/deals?${params.toString()}`);
        if (!res.ok) return;
        const data = await res.json();
        setDeals(data.deals ?? []);
        setTelemetry(data.telemetry ?? []);
      } finally {
        setLoadingDeals(false);
      }
    },
    []
  );

  const fetchAlerts = useCallback(async () => {
    const res = await fetch("/api/alerts");
    if (!res.ok) return;
    const data = await res.json();
    setRules(data.rules ?? []);
    setMatchesByRuleId(data.matchesByRuleId ?? {});
  }, []);

  useEffect(() => {
    const handle = setTimeout(() => {
      fetchDeals(tier, category, searchQuery);
    }, 120);
    return () => clearTimeout(handle);
  }, [tier, category, searchQuery, fetchDeals]);

  async function handleDeleteRule(id: string) {
    await fetch(`/api/alerts?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    fetchAlerts();
  }

  const heroDeal = deals[0];
  const gridDeals = deals.slice(1);
  const lockedCount = deals.filter((d) => d.isLockedByTier).length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-radar-grid min-h-screen">
        <TierSimulatorHeader
          tier={tier}
          onTierChange={setTier}
          totalDeals={deals.length}
          lockedDeals={lockedCount}
        />

        <main className="mx-auto max-w-7xl space-y-8 px-4 py-7 sm:px-6">
          {/* Top Asymmetric Bento Row: Live Radar + #1 Hero Error Fare */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <LiveRadarScanner
                telemetry={telemetry}
                scannedRoutesCount={caps.priorityScanner ? 1480 : 620}
                anomaliesFound={deals.length}
                priorityScanner={caps.priorityScanner}
              />
            </div>

            <div className="lg:col-span-7">
              {heroDeal ? (
                <section className="relative flex h-full flex-col justify-between overflow-hidden rounded-xl border border-emerald-500/35 bg-zinc-900/75 p-6 backdrop-blur-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-300">
                        <Zap className="h-3.5 w-3.5" />
                        TOP ANOMALIA DNIA • {heroDeal.category.replace("_", " ")}
                      </span>
                      <span className="font-mono text-xs text-zinc-400">
                        LOOTSCORE {heroDeal.lootScore}/100
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedDeal(heroDeal)}
                      className="rounded-md bg-emerald-500 px-3.5 py-1.5 font-mono text-xs font-semibold text-zinc-950 transition-all duration-150 hover:bg-emerald-400 active:scale-[0.98]"
                    >
                      Inspekcja taryfy
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div className="flex flex-col justify-between">
                      <div>
                        <div className="font-mono text-3xl font-bold tracking-tight text-zinc-100 sm:text-4xl">
                          {heroDeal.origin.iata}{" "}
                          <span className="text-zinc-500">→</span>{" "}
                          <span className="text-emerald-400">
                            {heroDeal.destination.iata}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-zinc-300">
                          {heroDeal.origin.city} → {heroDeal.destination.city} (
                          {heroDeal.destination.country})
                        </p>
                      </div>

                      <div className="my-3">
                        <FlightArcSvg
                          originIata={heroDeal.origin.iata}
                          destinationIata={heroDeal.destination.iata}
                          layoverAirport={heroDeal.layoverAirport}
                        />
                      </div>

                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-3xl font-bold text-zinc-100">
                          {formatPLN(heroDeal.pricePln)}
                        </span>
                        <span className="font-mono text-sm text-zinc-400 line-through">
                          {formatPLN(heroDeal.historicalAvg90dPln)}
                        </span>
                        <span className="font-mono text-xs font-semibold text-emerald-400">
                          -{Math.round(heroDeal.discountPercent)}%
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between">
                      <PriceAnomalyChart
                        history={heroDeal.priceHistory}
                        historicalAvgPln={heroDeal.historicalAvg90dPln}
                        height={120}
                      />
                      <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[11px] text-zinc-300">
                        <span className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5">
                          {heroDeal.airline}
                        </span>
                        <span className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5">
                          {heroDeal.departureDate} → {heroDeal.returnDate}
                        </span>
                        <span className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5">
                          Fare: {heroDeal.fareBasisCode}
                        </span>
                      </div>
                    </div>
                  </div>

                  {heroDeal.isLockedByTier && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/85 p-6 text-center backdrop-blur-[3px]">
                      <Lock className="h-6 w-6 text-emerald-400" />
                      <p className="mt-2 text-base font-semibold text-zinc-100">
                        Główna anomalia dnia zablokowana w planie {caps.label}
                      </p>
                      <p className="mt-1 max-w-md text-xs text-zinc-300">
                        {heroDeal.lockReason}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setTier(heroDeal.requiredTier ?? "PREMIUM")
                        }
                        className="mt-4 rounded-md bg-emerald-500 px-4 py-2 font-mono text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-400"
                      >
                        Odblokuj w symulatorze ({heroDeal.requiredTier ?? "PREMIUM"})
                      </button>
                    </div>
                  )}
                </section>
              ) : (
                <DealCardSkeleton />
              )}
            </div>
          </div>

          {/* Filter & Search Toolbar */}
          <section className="flex flex-col gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3.5 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-1">
              {CATEGORY_TABS.map((tab) => {
                const active = category === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setCategory(tab.key)}
                    className={cn(
                      "relative rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-colors",
                      active
                        ? "text-zinc-950"
                        : "text-zinc-300 hover:text-zinc-100"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={
                          prefersReduced ? undefined : "deal-category-tab"
                        }
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-md bg-zinc-100"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 md:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  disabled={!caps.canUseRouteFilters}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    caps.canUseRouteFilters
                      ? "Filtruj: WAW -> NRT < 1800 lub LOT"
                      : "Filtry tras dostępne od planu Plus"
                  }
                  className="w-full rounded-md border border-zinc-800 bg-zinc-950 py-1.5 pr-3 pl-8 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <button
                type="button"
                onClick={() => fetchDeals(tier, category, searchQuery)}
                aria-label="Odśwież skaner"
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-1.5 font-mono text-xs text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900"
              >
                <RefreshCw
                  className={cn(
                    "h-3.5 w-3.5",
                    loadingDeals && "animate-spin text-emerald-400"
                  )}
                />
                Skanuj
              </button>
            </div>
          </section>

          {/* Bento Deals Grid */}
          <section>
            {loadingDeals ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <DealCardSkeleton key={idx} />
                ))}
              </div>
            ) : gridDeals.length === 0 && !heroDeal ? (
              <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-10 text-center">
                <p className="font-mono text-sm text-zinc-300">
                  Brak anomalii pasujących do wybranych filtrów.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {gridDeals.map((deal, idx) => (
                  <div
                    key={deal.id}
                    className={cn(idx === 0 && "md:col-span-2")}
                  >
                    <DealCard
                      deal={deal}
                      featured={idx === 0}
                      onSelect={setSelectedDeal}
                    />
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Sniper Alerts Configurator */}
          <SniperAlertsPanel
            rules={rules}
            matchesByRuleId={matchesByRuleId}
            tier={tier}
            onRuleCreated={fetchAlerts}
            onRuleDeleted={handleDeleteRule}
          />

          {/* Subscription Tiers */}
          <PricingTiersSection activeTier={tier} onSelectTier={setTier} />
        </main>

        <DealInspectorDrawer
          deal={selectedDeal}
          onClose={() => setSelectedDeal(null)}
        />
      </div>
    </MotionConfig>
  );
}
