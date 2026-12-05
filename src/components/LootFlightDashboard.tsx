"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";
import { RefreshCw, Search } from "lucide-react";
import type { GatedFlightDeal } from "@/lib/subscriptions";
import { TIER_CONFIGS } from "@/lib/subscriptions";
import type {
  GlitchCategory,
  ProviderStatus,
  ScrapeRunLog,
  SniperAlertRule,
  SubscriptionTier,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { BoardingPassCard, BoardingPassSkeleton } from "./BoardingPassCard";
import { DealInspectorDrawer } from "./DealInspectorDrawer";
import { GlobalGlitchMap } from "./GlobalGlitchMap";
import { PricingTiersSection } from "./PricingTiersSection";
import { ScraperCommandCenter } from "./ScraperCommandCenter";
import { SniperAlertsPanel } from "./SniperAlertsPanel";
import { SplitFlapTicker } from "./SplitFlapTicker";
import { TierSimulatorHeader } from "./TierSimulatorHeader";

interface LootFlightDashboardProps {
  initialDeals: GatedFlightDeal[];
  initialTelemetry: ProviderStatus[];
  initialLogs: ScrapeRunLog[];
  initialLastUpdatedIso: string;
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
  initialLogs,
  initialLastUpdatedIso,
  initialRules,
  initialMatchesByRuleId,
}: LootFlightDashboardProps) {
  const prefersReduced = useReducedMotion();
  const [tier, setTier] = useState<SubscriptionTier>("PREMIUM");
  const [deals, setDeals] = useState<GatedFlightDeal[]>(initialDeals);
  const [telemetry, setTelemetry] = useState<ProviderStatus[]>(initialTelemetry);
  const [logs, setLogs] = useState<ScrapeRunLog[]>(initialLogs);
  const [lastUpdatedIso, setLastUpdatedIso] = useState<string>(
    initialLastUpdatedIso
  );
  const [rules, setRules] = useState<SniperAlertRule[]>(initialRules);
  const [matchesByRuleId, setMatchesByRuleId] = useState<
    Record<string, GatedFlightDeal[]>
  >(initialMatchesByRuleId);

  const [category, setCategory] = useState<FilterCategory>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingDeals, setLoadingDeals] = useState(false);
  const [isScraping, setIsScraping] = useState(false);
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
        if (data.logs) setLogs(data.logs);
        if (data.scannedAtIso) setLastUpdatedIso(data.scannedAtIso);
      } finally {
        setLoadingDeals(false);
      }
    },
    []
  );

  const handleForceScrape = useCallback(
    async (routeQuery?: string) => {
      setIsScraping(true);
      try {
        const res = await fetch("/api/scrape", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tier,
            route: routeQuery,
            includePlaywright: true,
          }),
        });
        if (!res.ok) return;
        const data = await res.json();
        setDeals(data.deals ?? []);
        setTelemetry(data.telemetry ?? []);
        setLogs(data.logs ?? []);
        if (data.scannedAtIso) setLastUpdatedIso(data.scannedAtIso);
      } finally {
        setIsScraping(false);
      }
    },
    [tier]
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

  const lockedCount = deals.filter((d) => d.isLockedByTier).length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-avionics-dots min-h-screen">
        <TierSimulatorHeader
          tier={tier}
          onTierChange={setTier}
          totalDeals={deals.length}
          lockedDeals={lockedCount}
        />

        <SplitFlapTicker deals={deals} onSelectDeal={setSelectedDeal} />

        <main className="mx-auto max-w-7xl space-y-7 px-4 py-6 sm:px-6">
          {/* Interactive World Glitch Map */}
          <GlobalGlitchMap
            deals={deals}
            telemetry={telemetry}
            priorityScanner={caps.priorityScanner}
            onSelectDeal={setSelectedDeal}
          />

          {/* Radar & Scraper Command Center */}
          <ScraperCommandCenter
            telemetry={telemetry}
            logs={logs}
            lastUpdatedIso={lastUpdatedIso}
            isScraping={isScraping}
            onForceScrape={handleForceScrape}
          />

          {/* Filter & Search Toolbar */}
          <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0b101b]/85 p-3.5 md:flex-row md:items-center md:justify-between">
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
                        ? "text-slate-950"
                        : "text-slate-300 hover:text-slate-100"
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
                        className="absolute inset-0 rounded-md bg-amber-400"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 md:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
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
                  className="w-full rounded-md border border-slate-800 bg-[#05070b] py-1.5 pr-3 pl-8 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <button
                type="button"
                onClick={() => fetchDeals(tier, category, searchQuery)}
                aria-label="Odśwież listę"
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#05070b] px-3 py-1.5 font-mono text-xs text-slate-200 transition-colors hover:border-slate-700 hover:bg-slate-900"
              >
                <RefreshCw
                  className={cn(
                    "h-3.5 w-3.5",
                    loadingDeals && "animate-spin text-amber-400"
                  )}
                />
                Odśwież
              </button>
            </div>
          </section>

          {/* Tactile Boarding-Pass Feed */}
          <section className="space-y-3.5">
            {loadingDeals ? (
              <div className="space-y-3.5">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <BoardingPassSkeleton key={idx} />
                ))}
              </div>
            ) : deals.length === 0 ? (
              <div className="rounded-xl border border-slate-800/80 bg-[#0b101b]/70 p-10 text-center">
                <p className="font-mono text-sm text-slate-300">
                  Brak anomalii pasujących do wybranych filtrów.
                </p>
              </div>
            ) : (
              deals.map((deal, idx) => (
                <BoardingPassCard
                  key={deal.id}
                  deal={deal}
                  index={idx}
                  onSelect={setSelectedDeal}
                />
              ))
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
