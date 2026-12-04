import { describe, expect, it } from "vitest";
import {
  computeLootScore,
  parseRouteQuery,
  scoreFlightDeals,
} from "../glitchEngine";
import type { RawFlightQuote } from "../types";

function makeQuote(overrides: Partial<RawFlightQuote> = {}): RawFlightQuote {
  return {
    id: "test-1",
    origin: { iata: "WAW", city: "Warszawa", country: "PL", lat: 52, lon: 21 },
    destination: {
      iata: "NRT",
      city: "Tokio",
      country: "JP",
      lat: 35,
      lon: 140,
    },
    region: "ASIA",
    airline: "ANA",
    airlineCode: "NH",
    cabin: "ECONOMY",
    pricePln: 1390,
    historicalAvg90dPln: 4150,
    stops: 1,
    layoverAirport: "FRA",
    totalDurationMinutes: 815,
    departureDate: "2027-03-14",
    returnDate: "2027-03-26",
    isPeakSeason: true,
    bookingSource: "Mock",
    providerId: "mock",
    detectedAtIso: new Date().toISOString(),
    fareBasisCode: "KLT0PLX",
    seatsLeft: 3,
    priceHistory: [],
    ...overrides,
  };
}

describe("glitchEngine", () => {
  it("classifies deep >=62% drops as ERROR_FARE with high LootScore", () => {
    const analysis = computeLootScore(makeQuote(), 10);
    expect(analysis.category).toBe("ERROR_FARE");
    expect(analysis.isMistakeFare).toBe(true);
    expect(analysis.discountPercent).toBeGreaterThan(62);
    expect(analysis.lootScore).toBeGreaterThanOrEqual(75);
  });

  it("classifies deeply discounted Business Class as BUSINESS_GLITCH", () => {
    const quote = makeQuote({
      cabin: "BUSINESS",
      pricePln: 4800,
      historicalAvg90dPln: 10500,
      isPeakSeason: false,
      stops: 0,
    });
    const analysis = computeLootScore(quote, 20);
    expect(analysis.category).toBe("BUSINESS_GLITCH");
    expect(analysis.reasons.some((r) => r.includes("Business"))).toBe(true);
  });

  it("sorts scored deals descending by LootScore", () => {
    const high = makeQuote({ id: "high", pricePln: 1100, historicalAvg90dPln: 4000 });
    const low = makeQuote({
      id: "low",
      pricePln: 2600,
      historicalAvg90dPln: 3600,
      isPeakSeason: false,
      stops: 2,
    });
    const sorted = scoreFlightDeals([low, high]);
    expect(sorted[0].id).toBe("high");
    expect(sorted[0].lootScore).toBeGreaterThan(sorted[1].lootScore);
  });

  it("parses route queries with arrows, multiple origins and max price", () => {
    expect(parseRouteQuery("WAW, GDN -> NRT < 1800")).toEqual({
      origins: ["WAW", "GDN"],
      destinations: ["NRT"],
      maxPricePln: 1800,
    });
    expect(parseRouteQuery("KRK")).toEqual({
      origins: ["KRK"],
      destinations: [],
      maxPricePln: undefined,
    });
    expect(parseRouteQuery("   ")).toEqual({
      origins: [],
      destinations: [],
    });
  });
});
