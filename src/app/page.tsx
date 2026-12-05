import { LootFlightDashboard } from "@/components/LootFlightDashboard";
import { DEFAULT_SNIPER_RULES, matchDealsToRules } from "@/lib/alerts";
import { defaultIngestionOrchestrator } from "@/lib/ingestion/orchestrator";
import { applyTierGate } from "@/lib/subscriptions";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const ingestion = await defaultIngestionOrchestrator.run();
  const gatedDeals = applyTierGate(ingestion.deals, "PREMIUM");

  const rawMatches = matchDealsToRules(DEFAULT_SNIPER_RULES, ingestion.deals);
  const gatedMatchesByRuleId = Object.fromEntries(
    Object.entries(rawMatches).map(([ruleId, deals]) => [
      ruleId,
      applyTierGate(deals, "PREMIUM"),
    ])
  );

  return (
    <LootFlightDashboard
      initialDeals={gatedDeals}
      initialTelemetry={ingestion.telemetry}
      initialLogs={ingestion.logs}
      initialLastUpdatedIso={ingestion.lastUpdatedIso}
      initialRules={DEFAULT_SNIPER_RULES}
      initialMatchesByRuleId={gatedMatchesByRuleId}
    />
  );
}
