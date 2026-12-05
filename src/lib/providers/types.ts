import type { ProviderStatus, RawFlightQuote, Region } from "../types";

export interface FetchDealsOptions {
  origins?: string[];
  region?: Region;
  maxPricePln?: number;
}

export interface FlightProviderAdapter {
  readonly id: string;
  readonly name: string;
  readonly kind: "SCRAPER" | "FEED" | "API" | "CACHE" | "MOCK";
  fetchDeals(options?: FetchDealsOptions): Promise<RawFlightQuote[]>;
  getStatus(): ProviderStatus;
}

export interface ScraperConfig {
  userAgents: string[];
  proxies: string[];
  rateLimitPerMin: number;
  backoffMs: number;
}
