"use client";

import { useState } from "react";
import { Bell, Plus, Trash2 } from "lucide-react";
import type { GatedFlightDeal } from "@/lib/subscriptions";
import type {
  CabinClass,
  Region,
  SniperAlertRule,
  SubscriptionTier,
} from "@/lib/types";
import { TIER_CONFIGS } from "@/lib/subscriptions";
import { formatPLN } from "@/lib/utils";

interface SniperAlertsPanelProps {
  rules: SniperAlertRule[];
  matchesByRuleId: Record<string, GatedFlightDeal[]>;
  tier: SubscriptionTier;
  onRuleCreated: () => void;
  onRuleDeleted: (id: string) => void;
}

export function SniperAlertsPanel({
  rules,
  matchesByRuleId,
  tier,
  onRuleCreated,
  onRuleDeleted,
}: SniperAlertsPanelProps) {
  const [name, setName] = useState("");
  const [originsText, setOriginsText] = useState("WAW, GDN");
  const [region, setRegion] = useState<Region>("ASIA");
  const [cabin, setCabin] = useState<CabinClass>("ECONOMY");
  const [maxPricePln, setMaxPricePln] = useState("1800");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const maxRules = TIER_CONFIGS[tier].maxSniperRules;
  const limitReached = rules.length >= maxRules;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier,
          name: name || `${originsText} → ${region} < ${maxPricePln} PLN`,
          origins: originsText
            .split(",")
            .map((s) => s.trim().toUpperCase())
            .filter(Boolean),
          targetRegions: [region],
          cabins: [cabin],
          maxPricePln: Number(maxPricePln),
          minLootScore: 65,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Nie udało się utworzyć reguły.");
        return;
      }
      setName("");
      onRuleCreated();
    } catch {
      setError("Błąd połączenia z API alertów.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-5 backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-emerald-400">
            <Bell className="h-3.5 w-3.5" />
            <span>SNIPER ALERTS ENGINE</span>
          </div>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-zinc-100">
            Własne reguły polowania na błędy cenowe
          </h2>
        </div>
        <div className="font-mono text-xs text-zinc-300">
          Aktywne reguły:{" "}
          <span className="font-semibold text-zinc-100">{rules.length}</span> /{" "}
          {Number.isFinite(maxRules) ? maxRules : "∞"}
        </div>
      </div>

      {/* Create rule form */}
      <form
        onSubmit={handleSubmit}
        className="mt-4 grid grid-cols-1 gap-2.5 rounded-lg border border-zinc-800/80 bg-zinc-950/70 p-3.5 md:grid-cols-6"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nazwa reguły (np. WAW → Azja < 1600)"
          className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none md:col-span-2"
        />
        <input
          type="text"
          value={originsText}
          onChange={(e) => setOriginsText(e.target.value)}
          placeholder="Lotniska (WAW, GDN)"
          className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
        />
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value as Region)}
          className="rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-2 text-xs text-zinc-100 focus:border-emerald-500 focus:outline-none"
        >
          <option value="ASIA">Azja</option>
          <option value="NORTH_AMERICA">Ameryka Płn.</option>
          <option value="SOUTH_AMERICA">Ameryka Płd.</option>
          <option value="MIDDLE_EAST">Bliski Wschód</option>
          <option value="EUROPE">Europa</option>
        </select>
        <div className="flex gap-2">
          <select
            value={cabin}
            onChange={(e) => setCabin(e.target.value as CabinClass)}
            className="w-1/2 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-2 text-xs text-zinc-100 focus:border-emerald-500 focus:outline-none"
          >
            <option value="ECONOMY">Economy</option>
            <option value="PREMIUM_ECONOMY">Premium</option>
            <option value="BUSINESS">Business</option>
            <option value="FIRST">First</option>
          </select>
          <input
            type="number"
            value={maxPricePln}
            onChange={(e) => setMaxPricePln(e.target.value)}
            min={100}
            step={50}
            className="w-1/2 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-2 font-mono text-xs text-zinc-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={submitting || limitReached}
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-500 px-3 py-2 text-xs font-semibold text-zinc-950 transition-all duration-150 hover:bg-emerald-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
        >
          <Plus className="h-3.5 w-3.5" />
          {limitReached ? "Limit planu" : "Dodaj Sniper"}
        </button>
      </form>

      {error && (
        <p className="mt-2 font-mono text-xs text-amber-400">{error}</p>
      )}

      {/* Rules list */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        {rules.map((rule) => {
          const hits = matchesByRuleId[rule.id] ?? [];
          return (
            <div
              key={rule.id}
              className="flex flex-col justify-between rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-3.5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-medium text-zinc-100">
                    {rule.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => onRuleDeleted(rule.id)}
                    aria-label={`Usuń regułę ${rule.name}`}
                    className="rounded p-1 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1 font-mono text-[10px] text-zinc-400">
                  <span className="rounded border border-zinc-800 px-1.5 py-0.5">
                    {rule.origins.join("/")}
                  </span>
                  <span className="rounded border border-zinc-800 px-1.5 py-0.5">
                    ≤ {formatPLN(rule.maxPricePln)}
                  </span>
                  <span className="rounded border border-zinc-800 px-1.5 py-0.5">
                    {rule.cabins.join(", ")}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-zinc-800/80 pt-2.5 font-mono text-[11px]">
                <span className="text-zinc-400">Trafienia na żywo:</span>
                <span
                  className={
                    hits.length > 0
                      ? "font-semibold text-emerald-400"
                      : "text-zinc-500"
                  }
                >
                  {hits.length > 0
                    ? `${hits.length} (${hits[0].origin.iata}→${hits[0].destination.iata})`
                    : "0 trafień"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
