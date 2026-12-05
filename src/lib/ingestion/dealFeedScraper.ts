import { load } from "cheerio";
import type { FetchDealsOptions, FlightProviderAdapter } from "../providers/types";
import type { ProviderStatus, RawFlightQuote, ScrapeRunLog } from "../types";
import { extractFeedDealMetadata } from "./iataMapper";

interface FeedSource {
  id: string;
  label: string;
  url: string;
}

const RSS_FEED_SOURCES: FeedSource[] = [
  {
    id: "fly4free-en",
    label: "Fly4free International",
    url: "https://www.fly4free.com/feed/",
  },
  {
    id: "fly4free-pl",
    label: "Fly4free Polska",
    url: "https://www.fly4free.pl/feed/",
  },
  {
    id: "mleczne-podroze",
    label: "Mleczne Podróże",
    url: "https://mlecznepodroze.pl/feed/",
  },
  {
    id: "wakacyjnipiraci",
    label: "WakacyjniPiraci",
    url: "https://www.wakacyjnipiraci.pl/feed",
  },
  {
    id: "the-flight-deal",
    label: "The Flight Deal",
    url: "https://www.theflightdeal.com/feed/",
  },
  {
    id: "secretflying",
    label: "SecretFlying",
    url: "https://www.secretflying.com/feed/",
  },
];

function buildEstimatedHistory(avgPrice: number, currentPrice: number) {
  const days = ["D-28", "D-21", "D-14", "D-7", "D-3", "TERAZ"];
  return days.map((date, idx) =>
    idx === days.length - 1
      ? { date, pricePln: currentPrice, isAnomaly: true }
      : {
          date,
          pricePln: Math.round(avgPrice * (1 + Math.sin(idx) * 0.06)),
        }
  );
}

/**
 * Live RSS/HTML error-fare & cheap-flight feed scraper using Cheerio.
 * Works out-of-the-box with zero API keys.
 */
export class DealFeedScraperAdapter implements FlightProviderAdapter {
  readonly id = "error-fare-feeds";
  readonly name = "Error Fare RSS Feeds";
  readonly kind = "FEED" as const;

  private lastLatencyMs = 0;
  private lastScanIso: string | undefined;
  private lastDealsCount = 0;
  private lastHealth: ProviderStatus["health"] = "ONLINE";
  private lastMessage = "Gotowy do skanowania feedów RSS";
  private recentLogs: ScrapeRunLog[] = [];

  async fetchDeals(options?: FetchDealsOptions): Promise<RawFlightQuote[]> {
    const startMs = Date.now();
    const collected: RawFlightQuote[] = [];
    const logs: ScrapeRunLog[] = [];

    const results = await Promise.all(
      RSS_FEED_SOURCES.map(async (source) => {
        const t0 = Date.now();
        try {
          const res = await fetch(source.url, {
            headers: {
              "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36",
              Accept: "application/rss+xml, application/xml, text/xml;q=0.9",
            },
            signal: AbortSignal.timeout(7000),
            cache: "no-store",
          });

          const body = await res.text();
          if (
            res.status === 403 ||
            res.status === 429 ||
            body.includes("Just a moment...")
          ) {
            logs.push({
              id: `${source.id}-${Date.now()}`,
              timestampIso: new Date().toISOString(),
              source: source.label,
              status: "FALLBACK",
              dealsFound: 0,
              durationMs: Date.now() - t0,
              message: `Ochrona anti-bot (HTTP ${res.status}) — pominięto bezpiecznie`,
            });
            return [];
          }

          if (!res.ok) {
            logs.push({
              id: `${source.id}-${Date.now()}`,
              timestampIso: new Date().toISOString(),
              source: source.label,
              status: "ERROR",
              dealsFound: 0,
              durationMs: Date.now() - t0,
              message: `HTTP ${res.status}`,
            });
            return [];
          }

          const parsed = this.parseRssXml(body, source);
          logs.push({
            id: `${source.id}-${Date.now()}`,
            timestampIso: new Date().toISOString(),
            source: source.label,
            status: "OK",
            dealsFound: parsed.length,
            durationMs: Date.now() - t0,
            message: `Sparsowano ${parsed.length} ofert lotniczych`,
          });
          return parsed;
        } catch (err) {
          logs.push({
            id: `${source.id}-${Date.now()}`,
            timestampIso: new Date().toISOString(),
            source: source.label,
            status: "ERROR",
            dealsFound: 0,
            durationMs: Date.now() - t0,
            message: err instanceof Error ? err.message : "Timeout połączenia",
          });
          return [];
        }
      })
    );

    for (const batch of results) {
      collected.push(...batch);
    }

    this.lastLatencyMs = Date.now() - startMs;
    this.lastScanIso = new Date().toISOString();
    this.lastDealsCount = collected.length;
    this.lastHealth = collected.length > 0 ? "ONLINE" : "FALLBACK";
    this.lastMessage = `Pobrano ${collected.length} realnych ofert z ${RSS_FEED_SOURCES.length} feedów`;
    this.recentLogs = logs;

    return collected.filter((q) => {
      if (
        options?.origins &&
        options.origins.length > 0 &&
        !options.origins.includes(q.origin.iata)
      ) {
        return false;
      }
      if (options?.region && q.region !== options.region) return false;
      if (options?.maxPricePln && q.pricePln > options.maxPricePln) return false;
      return true;
    });
  }

  parseRssXml(xml: string, source: FeedSource): RawFlightQuote[] {
    const $ = load(xml, { xmlMode: true });
    const quotes: RawFlightQuote[] = [];

    $("item")
      .slice(0, 14)
      .each((idx, el) => {
        const title = $(el).find("title").first().text().trim();
        const link = $(el).find("link").first().text().trim();
        if (!link || !link.startsWith("http")) return;
        const pubDate = $(el).find("pubDate").first().text().trim();
        const descRaw = $(el).find("description").first().text();
        const descText = load(descRaw).text().trim();

        const meta = extractFeedDealMetadata(title, descText);
        if (!meta) return;

        const baseAvg =
          meta.cabin === "BUSINESS"
            ? meta.destination.typicalLongHaulPln * 2.7
            : meta.cabin === "FIRST"
              ? meta.destination.typicalLongHaulPln * 4.2
              : meta.destination.typicalLongHaulPln;

        const historicalAvg90dPln = Math.max(
          Math.round(baseAvg),
          Math.round(meta.pricePln * 1.45)
        );

        const detectedDate = pubDate ? new Date(pubDate) : new Date();
        const detectedAtIso = Number.isNaN(detectedDate.getTime())
          ? new Date().toISOString()
          : detectedDate.toISOString();

        const slug = `${source.id}-${meta.origin.iata}-${meta.destination.iata}-${idx}`
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, "");

        quotes.push({
          id: slug,
          origin: {
            iata: meta.origin.iata,
            city: meta.origin.city,
            country: meta.origin.country,
            lat: meta.origin.lat,
            lon: meta.origin.lon,
          },
          destination: {
            iata: meta.destination.iata,
            city: meta.destination.city,
            country: meta.destination.country,
            lat: meta.destination.lat,
            lon: meta.destination.lon,
          },
          region: meta.destination.region,
          airline: meta.airline,
          airlineCode: meta.airlineCode,
          cabin: meta.cabin,
          pricePln: meta.pricePln,
          historicalAvg90dPln,
          stops: meta.destination.region === "EUROPE" ? 0 : 1,
          totalDurationMinutes: meta.destination.region === "EUROPE" ? 185 : 740,
          departureDate: "Elastyczne terminy",
          returnDate: "Wiosna / Lato",
          isPeakSeason: title.toLowerCase().includes("peak") || title.toLowerCase().includes("high season"),
          bookingSource: source.label,
          providerId: this.id,
          detectedAtIso,
          fareBasisCode: "RSS-LIVE",
          seatsLeft: 4,
          bookingUrl: link || undefined,
          priceHistory: buildEstimatedHistory(historicalAvg90dPln, meta.pricePln),
        });
      });

    return quotes;
  }

  getLogs(): ScrapeRunLog[] {
    return this.recentLogs;
  }

  getStatus(): ProviderStatus {
    return {
      id: this.id,
      name: this.name,
      kind: this.kind,
      health: this.lastHealth,
      latencyMs: this.lastLatencyMs,
      requestsPerMin: 20,
      dealsCollected: this.lastDealsCount,
      lastScanIso: this.lastScanIso,
      message: this.lastMessage,
    };
  }
}
