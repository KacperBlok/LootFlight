import { NextRequest, NextResponse } from "next/server";
import { parseRouteQuery, scoreFlightDeals } from "@/lib/glitchEngine";
import { defaultProviderRegistry } from "@/lib/providers";
import { applyTierGate, TIER_CONFIGS } from "@/lib/subscriptions";
import type { GlitchCategory, SubscriptionTier } from "@/lib/types";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const tierParam = (searchParams.get("tier") ?? "PREMIUM").toUpperCase();
  const tier: SubscriptionTier =
    tierParam === "FREE" || tierParam === "PLUS" || tierParam === "PREMIUM"
      ? tierParam
      : "PREMIUM";

  const query = searchParams.get("q") ?? "";
  const category = searchParams.get("category") as GlitchCategory | null;

  const rawQuotes = await defaultProviderRegistry.collectAllQuotes();
  let scored = scoreFlightDeals(rawQuotes);

  if (query.trim()) {
    const parsed = parseRouteQuery(query);
    const upper = query.trim().toUpperCase();
    scored = scored.filter((deal) => {
      if (parsed.maxPricePln && deal.pricePln > parsed.maxPricePln) {
        return false;
      }
      if (
        parsed.origins.length > 0 &&
        parsed.destinations.length > 0
      ) {
        return (
          parsed.origins.includes(deal.origin.iata) &&
          parsed.destinations.includes(deal.destination.iata)
        );
      }
      if (parsed.origins.length > 0) {
        return (
          parsed.origins.includes(deal.origin.iata) ||
          parsed.origins.includes(deal.destination.iata)
        );
      }
      return (
        deal.origin.city.toUpperCase().includes(upper) ||
        deal.destination.city.toUpperCase().includes(upper) ||
        deal.destination.country.toUpperCase().includes(upper) ||
        deal.airline.toUpperCase().includes(upper)
      );
    });
  }

  if (category) {
    scored = scored.filter((deal) => deal.category === category);
  }

  const gatedDeals = applyTierGate(scored, tier);
  const telemetry = defaultProviderRegistry.getTelemetry();

  return NextResponse.json({
    tier,
    capabilities: TIER_CONFIGS[tier],
    totalCount: gatedDeals.length,
    deals: gatedDeals,
    telemetry,
    scannedAtIso: new Date().toISOString(),
  });
}
