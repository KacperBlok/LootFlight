import { scoreFlightDeals } from "../glitchEngine";
import { AmadeusApiAdapter, KiwiTequilaAdapter } from "../providers/apiAdapters";
import { MockGlitchProvider } from "../providers/mockGlitchProvider";
import { PlaywrightScraperAdapter } from "../providers/playwrightScraper";
import type { FetchDealsOptions } from "../providers/types";
import type {
  ProviderStatus,
  RawFlightQuote,
  ScoredFlightDeal,
  ScrapeRunLog,
} from "../types";
import { DealFeedScraperAdapter } from "./dealFeedScraper";
import {
  getRouteKey,
  isCacheFresh,
  loadCacheDb,
  mergeRoutePriceHistory,
  saveCacheDb,
} from "./storage";

/**
 * Deduplicate raw flight quotes by (origin, destination, cabin, pricePln),
 * preferring live/non-mock sources or fresher timestamps.
 */
export function deduplicateQuotes(quotes: RawFlightQuote[]): RawFlightQuote[] {
  const map = new Map<string, RawFlightQuote>();

  for (const q of quotes) {
    const key = `${q.origin.iata}-${q.destination.iata}-${q.cabin}-${q.pricePln}`;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, q);
      continue;
    }

    const existingIsMock = existing.providerId === "mock-glitch-stream";
    const nextIsMock = q.providerId === "mock-glitch-stream";
    if (existingIsMock && !nextIsMock) {
      map.set(key, q);
    } else if (
      existingIsMock === nextIsMock &&
      new Date(q.detectedAtIso).getTime() >
        new Date(existing.detectedAtIso).getTime()
    ) {
      map.set(key, q);
    }
  }

  return Array.from(map.values());
}

export interface IngestionRunOptions {
  forceScrape?: boolean;
  includePlaywright?: boolean;
  origins?: string[];
  destinationIata?: string;
}

export interface IngestionResult {
  deals: ScoredFlightDeal[];
  telemetry: ProviderStatus[];
  logs: ScrapeRunLog[];
  lastUpdatedIso: string;
  cacheHit: boolean;
}

export class IngestionOrchestrator {
  private readonly feedScraper = new DealFeedScraperAdapter();
  private readonly playwrightScraper = new PlaywrightScraperAdapter();
  private readonly amadeusAdapter = new AmadeusApiAdapter();
  private readonly kiwiAdapter = new KiwiTequilaAdapter();
  private readonly mockProvider = new MockGlitchProvider();

  async run(options: IngestionRunOptions = {}): Promise<IngestionResult> {
    const existingDb = await loadCacheDb();

    if (
      !options.forceScrape &&
      !options.destinationIata &&
      isCacheFresh(existingDb, 30) &&
      existingDb
    ) {
      const scored = scoreFlightDeals(existingDb.quotes);
      const cacheTelemetry: ProviderStatus = {
        id: "cache-db",
        name: "Cache DB (JSON)",
        kind: "CACHE",
        health: "ONLINE",
        latencyMs: 3,
        requestsPerMin: 0,
        dealsCollected: existingDb.quotes.length,
        lastScanIso: existingDb.lastUpdatedIso,
        message: `Trafienie cache (${existingDb.quotes.length} tras)`,
      };
      return {
        deals: scored,
        telemetry: [...existingDb.telemetry.filter((t) => t.id !== "cache-db"), cacheTelemetry],
        logs: existingDb.logs,
        lastUpdatedIso: existingDb.lastUpdatedIso,
        cacheHit: true,
      };
    }

    const fetchOpts: FetchDealsOptions = {
      origins: options.origins,
    };

    const [feedQuotes, amadeusQuotes, kiwiQuotes, mockQuotes, pwQuotes] =
      await Promise.all([
        this.feedScraper.fetchDeals(fetchOpts).catch(() => []),
        this.amadeusAdapter.fetchDeals(fetchOpts).catch(() => []),
        this.kiwiAdapter.fetchDeals(fetchOpts).catch(() => []),
        this.mockProvider.fetchDeals(fetchOpts).catch(() => []),
        options.includePlaywright
          ? this.playwrightScraper.fetchDeals(fetchOpts).catch(() => [])
          : Promise.resolve([]),
      ]);

    const combined = [
      ...pwQuotes,
      ...feedQuotes,
      ...amadeusQuotes,
      ...kiwiQuotes,
      ...mockQuotes,
    ];

    let deduped = deduplicateQuotes(combined);
    if (options.destinationIata) {
      const target = options.destinationIata.toUpperCase();
      const matched = deduped.filter((q) => q.destination.iata === target);
      if (matched.length > 0) {
        deduped = matched;
      }
    }

    const nextHistory = mergeRoutePriceHistory(
      existingDb?.routePriceHistory ?? {},
      deduped
    );

    const enrichedQuotes = deduped.map((q) => {
      const routeHistory = nextHistory[getRouteKey(q.origin.iata, q.destination.iata)];
      return routeHistory && routeHistory.length >= 2
        ? { ...q, priceHistory: routeHistory }
        : q;
    });

    const nowIso = new Date().toISOString();
    const logs: ScrapeRunLog[] = [
      ...this.playwrightScraper.getLogs(),
      ...this.feedScraper.getLogs(),
      ...this.amadeusAdapter.getLogs(),
      ...this.kiwiAdapter.getLogs(),
    ];

    const cacheTelemetry: ProviderStatus = {
      id: "cache-db",
      name: "Cache DB (JSON)",
      kind: "CACHE",
      health: "ONLINE",
      latencyMs: 5,
      requestsPerMin: 0,
      dealsCollected: enrichedQuotes.length,
      lastScanIso: nowIso,
      message: `Zapisano ${enrichedQuotes.length} unikalnych tras`,
    };

    const telemetry: ProviderStatus[] = [
      this.feedScraper.getStatus(),
      this.playwrightScraper.getStatus(),
      this.amadeusAdapter.getStatus(),
      this.kiwiAdapter.getStatus(),
      cacheTelemetry,
    ];

    await saveCacheDb({
      lastUpdatedIso: nowIso,
      quotes: enrichedQuotes,
      routePriceHistory: nextHistory,
      logs,
      telemetry,
    });

    return {
      deals: scoreFlightDeals(enrichedQuotes),
      telemetry,
      logs,
      lastUpdatedIso: nowIso,
      cacheHit: false,
    };
  }
}

export const defaultIngestionOrchestrator = new IngestionOrchestrator();
