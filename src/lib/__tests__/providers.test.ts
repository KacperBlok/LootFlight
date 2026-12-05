import { describe, expect, it } from "vitest";
import {
  MockGlitchProvider,
  PoolRotator,
  ProviderRegistry,
  RateLimiter,
} from "../providers";

describe("providers & scraper utilities", () => {
  it("rotates User-Agents / proxies round-robin", () => {
    const rotator = new PoolRotator(["ua-1", "ua-2"]);
    expect(rotator.next()).toBe("ua-1");
    expect(rotator.next()).toBe("ua-2");
    expect(rotator.next()).toBe("ua-1");
  });

  it("enforces sliding-window rate limits", () => {
    const limiter = new RateLimiter(2);
    const t0 = 1_000_000;
    expect(limiter.acquire(t0)).toBe(true);
    expect(limiter.acquire(t0 + 100)).toBe(true);
    expect(limiter.acquire(t0 + 200)).toBe(false);
    expect(limiter.acquire(t0 + 61_000)).toBe(true);
  });

  it("filters MockGlitchProvider deals by origin and maxPricePln", async () => {
    const provider = new MockGlitchProvider();
    const wawDeals = await provider.fetchDeals({
      origins: ["WAW"],
      maxPricePln: 2000,
    });
    expect(wawDeals.length).toBeGreaterThan(0);
    expect(wawDeals.every((d) => d.origin.iata === "WAW" && d.pricePln <= 2000)).toBe(true);
  });

  it("collects quotes and telemetry from ProviderRegistry", async () => {
    const prev = process.env.ENABLE_PLAYWRIGHT_SCRAPER;
    process.env.ENABLE_PLAYWRIGHT_SCRAPER = "false";
    try {
      const registry = new ProviderRegistry();
      const quotes = await registry.collectAllQuotes();
      const telemetry = registry.getTelemetry();
      expect(quotes.length).toBeGreaterThanOrEqual(8);
      expect(telemetry.length).toBe(4);
    } finally {
      process.env.ENABLE_PLAYWRIGHT_SCRAPER = prev;
    }
  });
});
