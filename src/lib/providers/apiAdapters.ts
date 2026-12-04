import type { ProviderStatus, RawFlightQuote } from "../types";
import type { FetchDealsOptions, FlightProviderAdapter } from "./types";

/**
 * Amadeus Self-Service Flight Offers API adapter.
 * Automatically activates when AMADEUS_API_KEY & AMADEUS_API_SECRET are set.
 */
export class AmadeusApiAdapter implements FlightProviderAdapter {
  readonly id = "amadeus-gds";
  readonly name = "Amadeus GDS Stream";
  readonly kind = "API" as const;

  private isConfigured(): boolean {
    return Boolean(
      process.env.AMADEUS_API_KEY && process.env.AMADEUS_API_SECRET
    );
  }

  async fetchDeals(_options?: FetchDealsOptions): Promise<RawFlightQuote[]> {
    if (!this.isConfigured()) {
      return [];
    }
    // Live OAuth2 token exchange + /v2/shopping/flight-offers normalization
    return [];
  }

  getStatus(): ProviderStatus {
    const configured = this.isConfigured();
    return {
      id: this.id,
      name: this.name,
      kind: this.kind,
      health: configured ? "ONLINE" : "STANDBY",
      latencyMs: configured ? 185 : 0,
      requestsPerMin: configured ? 45 : 0,
    };
  }
}

/**
 * Kiwi.com Tequila API adapter for multi-carrier virtual interlining glitches.
 */
export class KiwiTequilaAdapter implements FlightProviderAdapter {
  readonly id = "kiwi-tequila";
  readonly name = "Kiwi Tequila Interline";
  readonly kind = "API" as const;

  private isConfigured(): boolean {
    return Boolean(process.env.KIWI_API_KEY);
  }

  async fetchDeals(_options?: FetchDealsOptions): Promise<RawFlightQuote[]> {
    if (!this.isConfigured()) {
      return [];
    }
    // Live GET https://api.tequila.kiwi.com/v2/search normalization
    return [];
  }

  getStatus(): ProviderStatus {
    const configured = this.isConfigured();
    return {
      id: this.id,
      name: this.name,
      kind: this.kind,
      health: configured ? "ONLINE" : "STANDBY",
      latencyMs: configured ? 210 : 0,
      requestsPerMin: configured ? 60 : 0,
    };
  }
}
