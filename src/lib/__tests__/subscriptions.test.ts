import { describe, expect, it } from "vitest";
import { evaluateSniperRule } from "../alerts";
import { scoreFlightDeals } from "../glitchEngine";
import { MockGlitchProvider } from "../providers/mockGlitchProvider";
import { applyTierGate, canCreateSniperRule } from "../subscriptions";
import type { SniperAlertRule } from "../types";

describe("subscriptions & sniper alerts", () => {
  it("gates fresh deals and masks fare details on FREE tier", async () => {
    const quotes = await new MockGlitchProvider().fetchDeals();
    const scored = scoreFlightDeals(quotes);

    const freeGated = applyTierGate(scored, "FREE");
    const freshFree = freeGated.find((d) => d.ageMinutes < 120);
    expect(freshFree).toBeDefined();
    expect(freshFree?.isLockedByTier).toBe(true);
    expect(freshFree?.detailsLocked).toBe(true);
    expect(freshFree?.fareBasisCode).toBe("••••••");

    const premiumGated = applyTierGate(scored, "PREMIUM");
    expect(premiumGated.every((d) => !d.isLockedByTier)).toBe(true);
    expect(premiumGated.every((d) => !d.detailsLocked)).toBe(true);
  });

  it("enforces Sniper Alert rule limits per tier", () => {
    expect(canCreateSniperRule(0, "FREE")).toBe(true);
    expect(canCreateSniperRule(1, "FREE")).toBe(false);
    expect(canCreateSniperRule(4, "PLUS")).toBe(true);
    expect(canCreateSniperRule(5, "PLUS")).toBe(false);
    expect(canCreateSniperRule(50, "PREMIUM")).toBe(true);
  });

  it("matches SniperAlertRule against scored flight deals", async () => {
    const quotes = await new MockGlitchProvider().fetchDeals();
    const scored = scoreFlightDeals(quotes);
    const rule: SniperAlertRule = {
      id: "r1",
      name: "WAW to Asia < 1600",
      origins: ["WAW"],
      targetRegions: ["ASIA"],
      maxPricePln: 1600,
      cabins: ["ECONOMY"],
      minLootScore: 60,
      enabled: true,
      createdAtIso: new Date().toISOString(),
    };

    const hits = scored.filter((d) => evaluateSniperRule(rule, d));
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].origin.iata).toBe("WAW");
    expect(hits[0].pricePln).toBeLessThanOrEqual(1600);
  });
});
