import { describe, expect, it } from "vitest";
import { DealFeedScraperAdapter } from "../ingestion/dealFeedScraper";
import {
  extractFeedDealMetadata,
  parsePriceToPln,
} from "../ingestion/iataMapper";
import { deduplicateQuotes } from "../ingestion/orchestrator";
import {
  isCacheFresh,
  mergeRoutePriceHistory,
  type LootFlightCacheDb,
} from "../ingestion/storage";
import type { RawFlightQuote } from "../types";

describe("ingestion: IATA, currency & RSS feed parsers", () => {
  it("extracts and converts PLN, EUR, USD and GBP prices to PLN", () => {
    expect(parsePriceToPln("Relaks na Malcie za 569 PLN")?.pricePln).toBe(569);
    expect(parsePriceToPln("Loty z Polski za 166 zł")?.pricePln).toBe(166);
    expect(parsePriceToPln("Warsaw to Cape Verde for €272")?.pricePln).toBe(
      Math.round(272 * 4.3)
    );
    expect(parsePriceToPln("Business Class for $950")?.pricePln).toBe(
      Math.round(950 * 4.05)
    );
    expect(parsePriceToPln("London to Cambodia from £399")?.pricePln).toBe(
      Math.round(399 * 5.15)
    );
  });

  it("extracts origin, destination, airline and cabin from RSS deal titles", () => {
    const meta = extractFeedDealMetadata(
      "Etihad Airways Business Class flights from Warsaw to Tokyo from €650"
    );
    expect(meta).not.toBeNull();
    expect(meta?.origin.iata).toBe("WAW");
    expect(meta?.destination.iata).toBe("NRT");
    expect(meta?.cabin).toBe("BUSINESS");
    expect(meta?.airline).toBe("Etihad Airways");
    expect(meta?.pricePln).toBe(Math.round(650 * 4.3));
  });

  it("rejects non-flight news headlines without price or route", () => {
    expect(
      extractFeedDealMetadata(
        "Pasażer lecący do Egiptu próbował wedrzeć się do kokpitu"
      )
    ).toBeNull();
  });

  it("parses RSS XML items with Cheerio into RawFlightQuote[]", () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
      <rss version="2.0"><channel>
        <item>
          <title>Turkish Airlines flights from Warsaw to Bali from €647</title>
          <link>https://www.fly4free.com/flight-deals/europe/bali-test</link>
          <pubDate>Fri, 05 Dec 2026 09:00:00 +0000</pubDate>
          <description><![CDATA[Cheap flights to Bali]]></description>
        </item>
      </channel></rss>`;

    const scraper = new DealFeedScraperAdapter();
    const quotes = scraper.parseRssXml(xml, {
      id: "fly4free-en",
      label: "Fly4free International",
      url: "https://www.fly4free.com/feed/",
    });

    expect(quotes).toHaveLength(1);
    expect(quotes[0].origin.iata).toBe("WAW");
    expect(quotes[0].destination.iata).toBe("DPS");
    expect(quotes[0].bookingUrl).toContain("fly4free.com");
  });
});

describe("ingestion: orchestrator deduplication & persistent history", () => {
  const baseQuote: RawFlightQuote = {
    id: "q1",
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
    totalDurationMinutes: 815,
    departureDate: "2027-03-14",
    returnDate: "2027-03-26",
    isPeakSeason: true,
    bookingSource: "Mock",
    providerId: "mock-glitch-stream",
    detectedAtIso: "2026-12-05T08:00:00.000Z",
    fareBasisCode: "KLT0PLX",
    seatsLeft: 3,
    priceHistory: [{ date: "D-14", pricePln: 4150 }],
  };

  it("deduplicates identical route+cabin+price and prefers live sources over mock", () => {
    const liveQuote: RawFlightQuote = {
      ...baseQuote,
      id: "q-live",
      providerId: "error-fare-feeds",
      bookingSource: "Fly4free International",
    };

    const result = deduplicateQuotes([baseQuote, liveQuote]);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("q-live");
  });

  it("merges new price observations into routePriceHistory and checks TTL", () => {
    const history = mergeRoutePriceHistory({}, [baseQuote]);
    expect(history["WAW-NRT"]).toBeDefined();
    expect(history["WAW-NRT"].length).toBeGreaterThanOrEqual(2);

    const db: LootFlightCacheDb = {
      lastUpdatedIso: new Date().toISOString(),
      quotes: [baseQuote],
      routePriceHistory: history,
      logs: [],
      telemetry: [],
    };
    expect(isCacheFresh(db, 30)).toBe(true);
    expect(isCacheFresh(null, 30)).toBe(false);
  });
});
