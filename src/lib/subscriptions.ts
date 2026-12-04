import type { ScoredFlightDeal, SubscriptionTier } from "./types";

export interface TierCapabilities {
  tier: SubscriptionTier;
  label: string;
  tagline: string;
  monthlyPricePln: number;
  feedDelayMinutes: number;
  canViewFareDetails: boolean;
  canAccessBusinessGlitchLive: boolean;
  canUseRouteFilters: boolean;
  maxSniperRules: number;
  priorityScanner: boolean;
}

export const TIER_CONFIGS: Record<SubscriptionTier, TierCapabilities> = {
  FREE: {
    tier: "FREE",
    label: "Free",
    tagline: "Opóźniony feed (+2h) i podstawowy podgląd okazji",
    monthlyPricePln: 0,
    feedDelayMinutes: 120,
    canViewFareDetails: false,
    canAccessBusinessGlitchLive: false,
    canUseRouteFilters: false,
    maxSniperRules: 1,
    priorityScanner: false,
  },
  PLUS: {
    tier: "PLUS",
    label: "Plus",
    tagline: "Alerty Economy na żywo, historia cen i filtry tras",
    monthlyPricePln: 49,
    feedDelayMinutes: 0,
    canViewFareDetails: true,
    canAccessBusinessGlitchLive: false,
    canUseRouteFilters: true,
    maxSniperRules: 5,
    priorityScanner: false,
  },
  PREMIUM: {
    tier: "PREMIUM",
    label: "Premium",
    tagline: "Natychmiastowe Error Fare & Business Glitch, nielimitowany Sniper",
    monthlyPricePln: 129,
    feedDelayMinutes: 0,
    canViewFareDetails: true,
    canAccessBusinessGlitchLive: true,
    canUseRouteFilters: true,
    maxSniperRules: Number.POSITIVE_INFINITY,
    priorityScanner: true,
  },
};

export interface GatedFlightDeal extends ScoredFlightDeal {
  isLockedByTier: boolean;
  lockReason?: string;
  requiredTier?: SubscriptionTier;
  detailsLocked: boolean;
}

/**
 * Apply subscription tier gating (delay, Business/Error Fare live access, and fare detail masking).
 */
export function applyTierGate(
  deals: ScoredFlightDeal[],
  tier: SubscriptionTier
): GatedFlightDeal[] {
  const caps = TIER_CONFIGS[tier];

  return deals.map((deal) => {
    let isLockedByTier = false;
    let lockReason: string | undefined;
    let requiredTier: SubscriptionTier | undefined;

    if (caps.feedDelayMinutes > 0 && deal.ageMinutes < caps.feedDelayMinutes) {
      isLockedByTier = true;
      requiredTier = deal.category === "BUSINESS_GLITCH" ? "PREMIUM" : "PLUS";
      const remaining = caps.feedDelayMinutes - deal.ageMinutes;
      lockReason = `Opóźnienie Free (+2h): odblokuje się za ${remaining} min`;
    } else if (
      !caps.canAccessBusinessGlitchLive &&
      (deal.category === "BUSINESS_GLITCH" || deal.category === "ERROR_FARE") &&
      deal.ageMinutes < 60
    ) {
      isLockedByTier = true;
      requiredTier = "PREMIUM";
      lockReason = "Priorytetowy Error Fare / Business Glitch — tylko Premium Live";
    }

    return {
      ...deal,
      fareBasisCode: caps.canViewFareDetails ? deal.fareBasisCode : "••••••",
      bookingSource: caps.canViewFareDetails
        ? deal.bookingSource
        : "Ukryte w planie Free",
      isLockedByTier,
      lockReason,
      requiredTier,
      detailsLocked: !caps.canViewFareDetails,
    };
  });
}

/**
 * Check whether the user's current tier permits creating another Sniper Alert rule.
 */
export function canCreateSniperRule(
  currentRuleCount: number,
  tier: SubscriptionTier
): boolean {
  return currentRuleCount < TIER_CONFIGS[tier].maxSniperRules;
}
