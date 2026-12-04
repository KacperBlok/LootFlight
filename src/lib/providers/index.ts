import type { ProviderStatus, RawFlightQuote } from "../types";
import { AmadeusApiAdapter, KiwiTequilaAdapter } from "./apiAdapters";
import { MockGlitchProvider } from "./mockGlitchProvider";
import { PlaywrightScraperAdapter } from "./playwrightScraper";
import type { FetchDealsOptions, FlightProviderAdapter } from "./types";

export class ProviderRegistry {
  private readonly adapters: FlightProviderAdapter[];

  constructor(adapters?: FlightProviderAdapter[]) {
    this.adapters = adapters ?? [
      new MockGlitchProvider(),
      new PlaywrightScraperAdapter(),
      new AmadeusApiAdapter(),
      new KiwiTequilaAdapter(),
    ];
  }

  async collectAllQuotes(
    options?: FetchDealsOptions
  ): Promise<RawFlightQuote[]> {
    const results = await Promise.all(
      this.adapters.map((adapter) =>
        adapter.fetchDeals(options).catch(() => [])
      )
    );
    return results.flat();
  }

  getTelemetry(): ProviderStatus[] {
    return this.adapters.map((adapter) => adapter.getStatus());
  }
}

export const defaultProviderRegistry = new ProviderRegistry();

export type { FlightProviderAdapter, FetchDealsOptions, ScraperConfig } from "./types";
export { MockGlitchProvider } from "./mockGlitchProvider";
export { PlaywrightScraperAdapter, PoolRotator, RateLimiter } from "./playwrightScraper";
export { AmadeusApiAdapter, KiwiTequilaAdapter } from "./apiAdapters";
