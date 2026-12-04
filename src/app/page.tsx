import { LootFlightDashboard } from "@/components/LootFlightDashboard";
import { DEFAULT_SNIPER_RULES, matchDealsToRules } from "@/lib/alerts";
import { scoreFlightDeals } from "@/lib/glitchEngine";
import { defaultProviderRegistry } from "@/lib/providers";
import { applyTierGate } from "@/lib/subscriptions";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const rawQuotes = await defaultProviderRegistry.collectAllQuotes();
  const scoredDeals = scoreFlightDeals(rawQuotes);
  const gatedDeals = applyTierGate(scoredDeals, "PREMIUM");
  const telemetry = defaultProviderRegistry.getTelemetry();

  const rawMatches = matchDealsToRules(DEFAULT_SNIPER_RULES, scoredDeals);
  const gatedMatchesByRuleId = Object.fromEntries(
    Object.entries(rawMatches).map(([ruleId, deals]) => [
      ruleId,
      applyTierGate(deals, "PREMIUM"),
    ])
  );

  return (
    <LootFlightDashboard
      initialDeals={gatedDeals}
      initialTelemetry={telemetry}
      initialRules={DEFAULT_SNIPER_RULES}
      initialMatchesByRuleId={gatedMatchesByRuleId}
    />
  );
}
