import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type {
  PriceHistoryPoint,
  ProviderStatus,
  RawFlightQuote,
  ScrapeRunLog,
} from "../types";

export interface LootFlightCacheDb {
  lastUpdatedIso: string;
  quotes: RawFlightQuote[];
  routePriceHistory: Record<string, PriceHistoryPoint[]>;
  logs: ScrapeRunLog[];
  telemetry: ProviderStatus[];
}

const DEFAULT_DB_PATH = path.join(process.cwd(), "data", "lootflight-db.json");
const MAX_HISTORY_POINTS_PER_ROUTE = 24;

export function getRouteKey(originIata: string, destinationIata: string): string {
  return `${originIata.toUpperCase()}-${destinationIata.toUpperCase()}`;
}

export async function loadCacheDb(
  dbPath: string = DEFAULT_DB_PATH
): Promise<LootFlightCacheDb | null> {
  try {
    const raw = await readFile(dbPath, "utf-8");
    const parsed = JSON.parse(raw) as LootFlightCacheDb;
    if (!Array.isArray(parsed.quotes)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function saveCacheDb(
  db: LootFlightCacheDb,
  dbPath: string = DEFAULT_DB_PATH
): Promise<void> {
  try {
    await mkdir(path.dirname(dbPath), { recursive: true });
    await writeFile(dbPath, JSON.stringify(db, null, 2), "utf-8");
  } catch {
    // Ignore read-only filesystem errors in constrained environments
  }
}

export function isCacheFresh(
  db: LootFlightCacheDb | null,
  ttlMinutes = 30,
  nowMs = Date.now()
): boolean {
  if (!db?.lastUpdatedIso) return false;
  const ageMs = nowMs - new Date(db.lastUpdatedIso).getTime();
  return ageMs >= 0 && ageMs < ttlMinutes * 60_000;
}

/**
 * Append newly observed quote prices into persistent per-route history
 * so charts reflect real historical runs over time.
 */
export function mergeRoutePriceHistory(
  existingHistory: Record<string, PriceHistoryPoint[]>,
  quotes: RawFlightQuote[]
): Record<string, PriceHistoryPoint[]> {
  const next: Record<string, PriceHistoryPoint[]> = { ...existingHistory };
  const stamp = new Date().toLocaleTimeString("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
  });

  for (const quote of quotes) {
    const key = getRouteKey(quote.origin.iata, quote.destination.iata);
    const current = next[key] ? [...next[key]] : [...quote.priceHistory];
    const last = current[current.length - 1];
    const isAnomaly = quote.pricePln <= quote.historicalAvg90dPln * 0.65;

    if (!last || last.pricePln !== quote.pricePln) {
      current.push({
        date: stamp,
        pricePln: quote.pricePln,
        isAnomaly,
      });
    }

    next[key] = current.slice(-MAX_HISTORY_POINTS_PER_ROUTE);
  }

  return next;
}
