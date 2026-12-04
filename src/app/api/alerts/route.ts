import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_SNIPER_RULES, matchDealsToRules } from "@/lib/alerts";
import { scoreFlightDeals } from "@/lib/glitchEngine";
import { defaultProviderRegistry } from "@/lib/providers";
import { canCreateSniperRule, TIER_CONFIGS } from "@/lib/subscriptions";
import type { CabinClass, Region, SniperAlertRule, SubscriptionTier } from "@/lib/types";

let sniperRulesStore: SniperAlertRule[] = [...DEFAULT_SNIPER_RULES];

export async function GET() {
  const rawQuotes = await defaultProviderRegistry.collectAllQuotes();
  const scored = scoreFlightDeals(rawQuotes);
  const matches = matchDealsToRules(sniperRulesStore, scored);

  return NextResponse.json({
    rules: sniperRulesStore,
    matchesByRuleId: matches,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const tier: SubscriptionTier =
      body.tier === "FREE" || body.tier === "PLUS" || body.tier === "PREMIUM"
        ? body.tier
        : "FREE";

    if (!canCreateSniperRule(sniperRulesStore.length, tier)) {
      return NextResponse.json(
        {
          error: `Limit reguł Sniper Alerts dla planu ${TIER_CONFIGS[tier].label} (${TIER_CONFIGS[tier].maxSniperRules}) został osiągnięty.`,
        },
        { status: 403 }
      );
    }

    const name = String(body.name ?? "").trim();
    const maxPricePln = Number(body.maxPricePln ?? 0);
    if (!name || !Number.isFinite(maxPricePln) || maxPricePln <= 0) {
      return NextResponse.json(
        { error: "Podaj poprawną nazwę reguły i maksymalną cenę w PLN." },
        { status: 400 }
      );
    }

    const origins: string[] = Array.isArray(body.origins)
      ? body.origins.map((o: unknown) => String(o).toUpperCase().trim()).filter(Boolean)
      : ["WAW"];

    const targetRegions: Region[] = Array.isArray(body.targetRegions)
      ? body.targetRegions
      : ["ASIA"];

    const cabins: CabinClass[] = Array.isArray(body.cabins)
      ? body.cabins
      : ["ECONOMY"];

    const newRule: SniperAlertRule = {
      id: `rule-${Date.now()}`,
      name,
      origins,
      targetRegions,
      maxPricePln,
      cabins,
      minLootScore: Number(body.minLootScore ?? 65),
      enabled: true,
      createdAtIso: new Date().toISOString(),
    };

    sniperRulesStore = [newRule, ...sniperRulesStore];
    return NextResponse.json({ rule: newRule }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Nieprawidłowy format żądania JSON." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Brak parametru id." }, { status: 400 });
  }
  sniperRulesStore = sniperRulesStore.filter((r) => r.id !== id);
  return NextResponse.json({ deletedId: id, rules: sniperRulesStore });
}
