import { AIRPORT_CATALOG } from "../ingestion/iataMapper";
import type { ProviderStatus, RawFlightQuote, ScrapeRunLog } from "../types";
import type { FetchDealsOptions, FlightProviderAdapter } from "./types";

/**
 * Amadeus Self-Service Flight Offers API adapter with OAuth2 token caching.
 * Activates automatically when AMADEUS_API_KEY & AMADEUS_API_SECRET are set.
 */
export class AmadeusApiAdapter implements FlightProviderAdapter {
  readonly id = "amadeus-gds";
  readonly name = "Amadeus GDS API";
  readonly kind = "API" as const;

  private cachedToken: { token: string; expiresAtMs: number } | null = null;
  private lastLatencyMs = 0;
  private lastScanIso: string | undefined;
  private lastDealsCount = 0;
  private recentLogs: ScrapeRunLog[] = [];

  private isConfigured(): boolean {
    return Boolean(
      process.env.AMADEUS_API_KEY && process.env.AMADEUS_API_SECRET
    );
  }

  private getBaseUrl(): string {
    return process.env.AMADEUS_BASE_URL ?? "https://test.api.amadeus.com";
  }

  private async getAccessToken(): Promise<string> {
    if (this.cachedToken && Date.now() < this.cachedToken.expiresAtMs - 15_000) {
      return this.cachedToken.token;
    }

    const res = await fetch(`${this.getBaseUrl()}/v1/security/oauth2/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: process.env.AMADEUS_API_KEY ?? "",
        client_secret: process.env.AMADEUS_API_SECRET ?? "",
      }),
      signal: AbortSignal.timeout(7000),
    });

    if (!res.ok) {
      throw new Error(`Amadeus OAuth2 HTTP ${res.status}`);
    }

    const data = await res.json();
    this.cachedToken = {
      token: data.access_token,
      expiresAtMs: Date.now() + Number(data.expires_in ?? 1799) * 1000,
    };
    return this.cachedToken.token;
  }

  async fetchDeals(options?: FetchDealsOptions): Promise<RawFlightQuote[]> {
    this.recentLogs = [];
    if (!this.isConfigured()) {
      return [];
    }

    const t0 = Date.now();
    const originIata = options?.origins?.[0] ?? "WAW";
    const departureDate = new Date(Date.now() + 30 * 86_400_000)
      .toISOString()
      .slice(0, 10);

    try {
      const token = await this.getAccessToken();
      const targetDest = "NRT";
      const url = `${this.getBaseUrl()}/v2/shopping/flight-offers?originLocationCode=${originIata}&destinationLocationCode=${targetDest}&departureDate=${departureDate}&adults=1&currencyCode=PLN&max=5`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(8000),
      });

      if (!res.ok) {
        throw new Error(`Amadeus Flight Offers HTTP ${res.status}`);
      }

      const payload = await res.json();
      const offers = Array.isArray(payload.data) ? payload.data : [];

      const originEntry =
        AIRPORT_CATALOG.find((a) => a.iata === originIata) ?? AIRPORT_CATALOG[0];
      const destEntry =
        AIRPORT_CATALOG.find((a) => a.iata === targetDest) ?? AIRPORT_CATALOG[10];

      const quotes: RawFlightQuote[] = offers.map(
        (offer: Record<string, unknown>, idx: number) => {
          const priceObj = offer.price as { total?: string } | undefined;
          const pricePln = Math.round(Number(priceObj?.total ?? 3200));
          const avg = destEntry.typicalLongHaulPln;
          return {
            id: `amadeus-${originIata}-${targetDest}-${idx}`,
            origin: originEntry,
            destination: destEntry,
            region: destEntry.region,
            airline: "Amadeus GDS Carrier",
            airlineCode: "AM",
            cabin: "ECONOMY",
            pricePln,
            historicalAvg90dPln: avg,
            stops: 1,
            totalDurationMinutes: 780,
            departureDate,
            returnDate: "One-way / Flex",
            isPeakSeason: false,
            bookingSource: "Amadeus GDS v2",
            providerId: this.id,
            detectedAtIso: new Date().toISOString(),
            fareBasisCode: "GDS-LIVE",
            seatsLeft: Number(offer.numberOfBookableSeats ?? 4),
            priceHistory: [
              { date: "D-14", pricePln: avg },
              { date: "TERAZ", pricePln, isAnomaly: pricePln < avg * 0.7 },
            ],
          };
        }
      );

      this.lastLatencyMs = Date.now() - t0;
      this.lastScanIso = new Date().toISOString();
      this.lastDealsCount = quotes.length;
      this.recentLogs.push({
        id: `amadeus-ok-${Date.now()}`,
        timestampIso: this.lastScanIso,
        source: this.name,
        status: "OK",
        dealsFound: quotes.length,
        durationMs: this.lastLatencyMs,
        message: `Pobrano ${quotes.length} ofert z Amadeus GDS`,
      });
      return quotes;
    } catch (err) {
      this.lastLatencyMs = Date.now() - t0;
      this.lastScanIso = new Date().toISOString();
      this.recentLogs.push({
        id: `amadeus-err-${Date.now()}`,
        timestampIso: this.lastScanIso,
        source: this.name,
        status: "ERROR",
        dealsFound: 0,
        durationMs: this.lastLatencyMs,
        message: err instanceof Error ? err.message : "Błąd Amadeus API",
      });
      return [];
    }
  }

  getLogs(): ScrapeRunLog[] {
    return this.recentLogs;
  }

  getStatus(): ProviderStatus {
    const configured = this.isConfigured();
    return {
      id: this.id,
      name: this.name,
      kind: this.kind,
      health: configured ? "ONLINE" : "STANDBY",
      latencyMs: this.lastLatencyMs,
      requestsPerMin: configured ? 45 : 0,
      dealsCollected: this.lastDealsCount,
      lastScanIso: this.lastScanIso,
      message: configured
        ? "Aktywny klucz Amadeus OAuth2"
        : "Brak AMADEUS_API_KEY (tryb Standby)",
    };
  }
}

/**
 * Kiwi.com Tequila API adapter for multi-carrier virtual interlining glitches.
 */
export class KiwiTequilaAdapter implements FlightProviderAdapter {
  readonly id = "kiwi-tequila";
  readonly name = "Kiwi Tequila API";
  readonly kind = "API" as const;

  private lastLatencyMs = 0;
  private lastScanIso: string | undefined;
  private lastDealsCount = 0;
  private recentLogs: ScrapeRunLog[] = [];

  private isConfigured(): boolean {
    return Boolean(process.env.KIWI_API_KEY);
  }

  async fetchDeals(options?: FetchDealsOptions): Promise<RawFlightQuote[]> {
    this.recentLogs = [];
    if (!this.isConfigured()) {
      return [];
    }

    const t0 = Date.now();
    const originIata = options?.origins?.[0] ?? "WAW";
    try {
      const url = `https://api.tequila.kiwi.com/v2/search?fly_from=${originIata}&curr=PLN&limit=6&sort=price`;
      const res = await fetch(url, {
        headers: { apikey: process.env.KIWI_API_KEY ?? "" },
        signal: AbortSignal.timeout(8000),
      });

      if (!res.ok) {
        throw new Error(`Kiwi Tequila HTTP ${res.status}`);
      }

      const payload = await res.json();
      const items = Array.isArray(payload.data) ? payload.data : [];

      const originEntry =
        AIRPORT_CATALOG.find((a) => a.iata === originIata) ?? AIRPORT_CATALOG[0];

      const quotes: RawFlightQuote[] = [];
      for (const item of items) {
        const destIata = String(item.flyTo ?? "").toUpperCase();
        const destEntry = AIRPORT_CATALOG.find((a) => a.iata === destIata);
        if (!destEntry) continue;
        const pricePln = Math.round(Number(item.price ?? 0));
        if (pricePln <= 0) continue;

        quotes.push({
          id: `kiwi-${originIata}-${destIata}-${pricePln}`,
          origin: originEntry,
          destination: destEntry,
          region: destEntry.region,
          airline: Array.isArray(item.airlines)
            ? item.airlines.join(" / ")
            : "Kiwi Interline",
          airlineCode: "KW",
          cabin: "ECONOMY",
          pricePln,
          historicalAvg90dPln: destEntry.typicalLongHaulPln,
          stops: Math.max(0, (Array.isArray(item.route) ? item.route.length : 1) - 1),
          totalDurationMinutes: 420,
          departureDate: String(item.local_departure ?? "").slice(0, 10),
          returnDate: "Elastyczny",
          isPeakSeason: false,
          bookingSource: "Kiwi Tequila v2",
          providerId: this.id,
          detectedAtIso: new Date().toISOString(),
          fareBasisCode: "KIWI-V2",
          seatsLeft: 4,
          bookingUrl: typeof item.deep_link === "string" ? item.deep_link : undefined,
          priceHistory: [
            { date: "D-14", pricePln: destEntry.typicalLongHaulPln },
            { date: "TERAZ", pricePln, isAnomaly: true },
          ],
        });
      }

      this.lastLatencyMs = Date.now() - t0;
      this.lastScanIso = new Date().toISOString();
      this.lastDealsCount = quotes.length;
      this.recentLogs.push({
        id: `kiwi-ok-${Date.now()}`,
        timestampIso: this.lastScanIso,
        source: this.name,
        status: "OK",
        dealsFound: quotes.length,
        durationMs: this.lastLatencyMs,
        message: `Pobrano ${quotes.length} połączeń z Kiwi Tequila`,
      });
      return quotes;
    } catch (err) {
      this.lastLatencyMs = Date.now() - t0;
      this.lastScanIso = new Date().toISOString();
      this.recentLogs.push({
        id: `kiwi-err-${Date.now()}`,
        timestampIso: this.lastScanIso,
        source: this.name,
        status: "ERROR",
        dealsFound: 0,
        durationMs: this.lastLatencyMs,
        message: err instanceof Error ? err.message : "Błąd Kiwi API",
      });
      return [];
    }
  }

  getLogs(): ScrapeRunLog[] {
    return this.recentLogs;
  }

  getStatus(): ProviderStatus {
    const configured = this.isConfigured();
    return {
      id: this.id,
      name: this.name,
      kind: this.kind,
      health: configured ? "ONLINE" : "STANDBY",
      latencyMs: this.lastLatencyMs,
      requestsPerMin: configured ? 60 : 0,
      dealsCollected: this.lastDealsCount,
      lastScanIso: this.lastScanIso,
      message: configured
        ? "Aktywny klucz Kiwi Tequila"
        : "Brak KIWI_API_KEY (tryb Standby)",
    };
  }
}
