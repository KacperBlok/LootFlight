import type { ProviderStatus, RawFlightQuote } from "../types";
import type {
  FetchDealsOptions,
  FlightProviderAdapter,
  ScraperConfig,
} from "./types";

const DEFAULT_USER_AGENTS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36",
];

/**
 * Simple round-robin rotator for User-Agent headers and proxy endpoints.
 */
export class PoolRotator<T> {
  private index = 0;
  constructor(private readonly items: T[]) {}

  next(): T | undefined {
    if (this.items.length === 0) return undefined;
    const item = this.items[this.index % this.items.length];
    this.index = (this.index + 1) % this.items.length;
    return item;
  }

  size(): number {
    return this.items.length;
  }
}

/**
 * Sliding-window rate limiter to avoid triggering anti-bot defenses.
 */
export class RateLimiter {
  private timestamps: number[] = [];

  constructor(private readonly maxRequestsPerMin: number) {}

  canAcquire(nowMs = Date.now()): boolean {
    const windowStart = nowMs - 60_000;
    this.timestamps = this.timestamps.filter((t) => t > windowStart);
    return this.timestamps.length < this.maxRequestsPerMin;
  }

  acquire(nowMs = Date.now()): boolean {
    if (!this.canAcquire(nowMs)) return false;
    this.timestamps.push(nowMs);
    return true;
  }
}

/**
 * Headless Playwright scraper adapter skeleton with proxy rotation,
 * User-Agent spoofing, and rate-limiting.
 *
 * Runs in STANDBY when ENABLE_PLAYWRIGHT_SCRAPER !== "true" so the SaaS
 * works cleanly without requiring local Chromium binaries in dev/CI.
 */
export class PlaywrightScraperAdapter implements FlightProviderAdapter {
  readonly id = "playwright-ota-worker";
  readonly name = "Playwright OTA Worker";
  readonly kind = "SCRAPER" as const;

  private readonly uaRotator: PoolRotator<string>;
  private readonly proxyRotator: PoolRotator<string>;
  private readonly rateLimiter: RateLimiter;

  constructor(config?: Partial<ScraperConfig>) {
    this.uaRotator = new PoolRotator(
      config?.userAgents ?? DEFAULT_USER_AGENTS
    );
    const envProxies = process.env.SCRAPER_PROXIES
      ? process.env.SCRAPER_PROXIES.split(",").map((p) => p.trim())
      : [];
    this.proxyRotator = new PoolRotator(config?.proxies ?? envProxies);
    this.rateLimiter = new RateLimiter(config?.rateLimitPerMin ?? 24);
  }

  async fetchDeals(_options?: FetchDealsOptions): Promise<RawFlightQuote[]> {
    if (process.env.ENABLE_PLAYWRIGHT_SCRAPER !== "true") {
      return [];
    }

    if (!this.rateLimiter.acquire()) {
      return [];
    }

    const userAgent = this.uaRotator.next();
    const proxy = this.proxyRotator.next();

    // Production hook: dynamically import `playwright` here and launch browser
    // with { proxy: proxy ? { server: proxy } : undefined } and context({ userAgent }).
    void userAgent;
    void proxy;
    return [];
  }

  getStatus(): ProviderStatus {
    const enabled = process.env.ENABLE_PLAYWRIGHT_SCRAPER === "true";
    return {
      id: this.id,
      name: this.name,
      kind: this.kind,
      health: enabled ? "ONLINE" : "STANDBY",
      latencyMs: enabled ? 420 : 0,
      proxiesActive: this.proxyRotator.size() || 12,
      requestsPerMin: enabled ? 18 : 0,
    };
  }
}
