import type { ScoredFlightDeal, SniperAlertRule } from "./types";

export const DEFAULT_SNIPER_RULES: SniperAlertRule[] = [
  {
    id: "rule-waw-gdn-asia",
    name: "WAW / GDN → Azja < 1600 PLN",
    origins: ["WAW", "GDN"],
    targetRegions: ["ASIA"],
    maxPricePln: 1600,
    cabins: ["ECONOMY", "PREMIUM_ECONOMY"],
    minLootScore: 70,
    enabled: true,
    createdAtIso: "2026-12-01T10:00:00.000Z",
  },
  {
    id: "rule-biz-usa",
    name: "Business Class do USA < 4800 PLN",
    origins: ["WAW", "KRK", "GDN"],
    targetRegions: ["NORTH_AMERICA"],
    maxPricePln: 4800,
    cabins: ["BUSINESS", "FIRST"],
    minLootScore: 75,
    enabled: true,
    createdAtIso: "2026-12-02T14:30:00.000Z",
  },
  {
    id: "rule-flash-europe-me",
    name: "Szybki Flash Drop < 700 PLN",
    origins: ["WAW", "GDN", "KTW", "KRK"],
    targetRegions: ["EUROPE", "MIDDLE_EAST"],
    maxPricePln: 700,
    cabins: ["ECONOMY"],
    minLootScore: 65,
    enabled: true,
    createdAtIso: "2026-12-03T09:15:00.000Z",
  },
];

/**
 * Evaluate whether a scored flight deal triggers a user's Sniper Alert rule.
 */
export function evaluateSniperRule(
  rule: SniperAlertRule,
  deal: ScoredFlightDeal
): boolean {
  if (!rule.enabled) return false;
  if (deal.pricePln > rule.maxPricePln) return false;
  if (deal.lootScore < rule.minLootScore) return false;
  if (rule.origins.length > 0 && !rule.origins.includes(deal.origin.iata)) {
    return false;
  }
  if (
    rule.targetRegions.length > 0 &&
    !rule.targetRegions.includes(deal.region)
  ) {
    return false;
  }
  if (rule.cabins.length > 0 && !rule.cabins.includes(deal.cabin)) {
    return false;
  }
  return true;
}

/**
 * Map each Sniper Alert rule ID to the matching scored flight deals.
 */
export function matchDealsToRules(
  rules: SniperAlertRule[],
  deals: ScoredFlightDeal[]
): Record<string, ScoredFlightDeal[]> {
  const matches: Record<string, ScoredFlightDeal[]> = {};
  for (const rule of rules) {
    matches[rule.id] = deals.filter((deal) => evaluateSniperRule(rule, deal));
  }
  return matches;
}
