import type {
  GlitchCategory,
  RawFlightQuote,
  ScoredFlightDeal,
} from "./types";

export interface GlitchAnalysis {
  lootScore: number;
  discountPercent: number;
  category: GlitchCategory;
  isMistakeFare: boolean;
  confidence: number;
  reasons: string[];
}

/**
 * Compute LootScore (0-100), discount percentage, and anomaly classification
 * for a raw flight quote against its 90-day historical baseline.
 */
export function computeLootScore(
  quote: RawFlightQuote,
  ageMinutes = 15
): GlitchAnalysis {
  const baseline = Math.max(quote.historicalAvg90dPln, 1);
  const rawDiscount = ((baseline - quote.pricePln) / baseline) * 100;
  const discountPercent = Math.max(0, Math.round(rawDiscount * 10) / 10);

  const reasons: string[] = [];

  // 1. Base score from discount magnitude (up to 68 pts)
  let score = Math.min(68, Math.max(0, discountPercent * 0.92));
  if (discountPercent >= 60) {
    reasons.push(`-${Math.round(discountPercent)}% vs 90-day avg`);
  } else if (discountPercent >= 40) {
    reasons.push(`-${Math.round(discountPercent)}% poniżej średniej 90d`);
  }

  // 2. Cabin class anomaly bonus (Business / First at Economy-like prices)
  const isPremiumCabin = quote.cabin === "BUSINESS" || quote.cabin === "FIRST";
  if (isPremiumCabin && discountPercent >= 45) {
    score += 18;
    reasons.push(
      quote.cabin === "FIRST"
        ? "Anomalia taryfowa First Class"
        : "Taryfa Business w cenie Economy"
    );
  } else if (quote.cabin === "PREMIUM_ECONOMY" && discountPercent >= 45) {
    score += 10;
    reasons.push("Premium Economy poniżej progu rynkowego");
  }

  // 3. Routing & layover efficiency
  if (quote.stops === 0) {
    score += 9;
    reasons.push("Lot bezpośredni");
  } else if (quote.stops === 1 && quote.totalDurationMinutes <= 900) {
    score += 5;
    reasons.push("Krótka przesiadka (1 stop)");
  } else if (quote.stops >= 2 || quote.totalDurationMinutes > 1500) {
    score -= 7;
  }

  // 4. Seasonality bonus (deep drops in peak season are strong error-fare signals)
  if (quote.isPeakSeason && discountPercent >= 35) {
    score += 7;
    reasons.push("Okazja w szczycie sezonu");
  }

  // 5. Urgency / freshness bonus
  if (ageMinutes <= 30) {
    score += 4;
  }

  const lootScore = Math.max(1, Math.min(99, Math.round(score)));

  // Classify glitch category
  let category: GlitchCategory = "HOT_DEAL";
  if (discountPercent >= 62 || (lootScore >= 88 && discountPercent >= 55)) {
    category = "ERROR_FARE";
  } else if (isPremiumCabin && discountPercent >= 48) {
    category = "BUSINESS_GLITCH";
  } else if (discountPercent >= 42 && ageMinutes <= 90) {
    category = "FLASH_DROP";
  }

  const isMistakeFare =
    category === "ERROR_FARE" ||
    (category === "BUSINESS_GLITCH" && discountPercent >= 58);

  // Confidence reflects how cleanly the price separates from historical noise
  const confidence = Math.max(
    55,
    Math.min(
      99,
      Math.round(60 + discountPercent * 0.45 + (quote.seatsLeft <= 4 ? 6 : 0))
    )
  );

  if (reasons.length === 0) {
    reasons.push(`-${Math.round(discountPercent)}% odchylenia cenowego`);
  }

  return {
    lootScore,
    discountPercent,
    category,
    isMistakeFare,
    confidence,
    reasons,
  };
}

/**
 * Score and sort an array of raw flight quotes by LootScore descending.
 */
export function scoreFlightDeals(
  quotes: RawFlightQuote[],
  now: Date = new Date()
): ScoredFlightDeal[] {
  return quotes
    .map((quote) => {
      const detectedMs = new Date(quote.detectedAtIso).getTime();
      const ageMinutes = Math.max(
        1,
        Math.round((now.getTime() - detectedMs) / 60000)
      );
      const analysis = computeLootScore(quote, ageMinutes);
      return {
        ...quote,
        ...analysis,
        ageMinutes,
      };
    })
    .sort((a, b) => b.lootScore - a.lootScore);
}

export interface ParsedRouteQuery {
  origins: string[];
  destinations: string[];
  maxPricePln?: number;
}

/**
 * Parse compact route filter queries such as "WAW -> NRT < 1800" or "WAW,GDN".
 */
export function parseRouteQuery(raw: string): ParsedRouteQuery {
  const normalized = raw.trim().toUpperCase();
  if (!normalized) {
    return { origins: [], destinations: [] };
  }

  let maxPricePln: number | undefined;
  const priceMatch = normalized.match(/<\s*(\d{3,6})/);
  if (priceMatch) {
    maxPricePln = Number(priceMatch[1]);
  }

  const withoutPrice = normalized.replace(/<\s*\d{3,6}/g, "").trim();
  const arrowParts = withoutPrice.split(/->|→|-/).map((p) => p.trim());

  const extractCodes = (segment: string): string[] =>
    segment
      .split(/[\s,;/]+/)
      .map((token) => token.replace(/[^A-Z]/g, ""))
      .filter((token) => token.length === 3);

  if (arrowParts.length >= 2) {
    return {
      origins: extractCodes(arrowParts[0]),
      destinations: extractCodes(arrowParts[1]),
      maxPricePln,
    };
  }

  return {
    origins: extractCodes(withoutPrice),
    destinations: [],
    maxPricePln,
  };
}
