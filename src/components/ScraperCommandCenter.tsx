"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  Crosshair,
  Database,
  Globe,
  Play,
  Terminal,
} from "lucide-react";
import type { ProviderStatus, ScrapeRunLog } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ScraperCommandCenterProps {
  telemetry: ProviderStatus[];
  logs: ScrapeRunLog[];
  lastUpdatedIso: string;
  isScraping: boolean;
  onForceScrape: (routeQuery?: string) => Promise<void>;
}

const HEALTH_BADGE: Record<ProviderStatus["health"], string> = {
  ONLINE: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  FALLBACK: "border-orange-500/40 bg-orange-500/15 text-orange-300",
  RATE_LIMITED: "border-rose-500/40 bg-rose-500/15 text-rose-300",
  STANDBY: "border-slate-700 bg-slate-800/70 text-slate-400",
};

const LOG_STATUS_COLOR: Record<ScrapeRunLog["status"], string> = {
  OK: "text-amber-400",
  FALLBACK: "text-orange-400",
  RATE_LIMITED: "text-rose-400",
  ERROR: "text-rose-400",
};

export function ScraperCommandCenter({
  telemetry,
  logs,
  lastUpdatedIso,
  isScraping,
  onForceScrape,
}: ScraperCommandCenterProps) {
  const prefersReduced = useReducedMotion();
  const [routeInput, setRouteInput] = useState("");
  const [showLogs, setShowLogs] = useState(true);

  async function handleRouteSnipe(e: React.FormEvent) {
    e.preventDefault();
    if (!routeInput.trim()) return;
    setShowLogs(true);
    await onForceScrape(routeInput.trim());
  }

  const formattedTime = new Date(lastUpdatedIso).toLocaleTimeString("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <section className="rounded-2xl border border-slate-800/90 bg-[#0b101b]/95 p-5">
      {/* Header + Controls */}
      <div className="flex flex-col gap-4 border-b border-slate-800/80 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-amber-400">
            <Activity className="h-3.5 w-3.5" />
            <span>RADAR & SCRAPER COMMAND CENTER</span>
          </div>
          <h2 className="mt-1 font-display text-lg font-bold tracking-tight text-slate-100">
            Silniki pozyskiwania danych na żywo
          </h2>
          <p className="mt-0.5 font-mono text-[11px] text-slate-400">
            Ostatnia synchronizacja: {formattedTime} • Warstwy: Playwright + RSS
            Cheerio + API + Cache DB
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {/* On-Demand Route Sniper */}
          <form onSubmit={handleRouteSnipe} className="flex items-center gap-2">
            <div className="relative">
              <Crosshair className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-amber-400" />
              <input
                type="text"
                value={routeInput}
                onChange={(e) => setRouteInput(e.target.value)}
                placeholder="On-Demand: WAW -> NRT"
                className="w-48 rounded-md border border-slate-800 bg-[#05070b] py-1.5 pr-2.5 pl-8 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={isScraping || !routeInput.trim()}
              className="rounded-md border border-slate-700 bg-[#05070b] px-3 py-1.5 font-mono text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/50 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Snipuj trasę
            </button>
          </form>

          {/* Force Scrape Button */}
          <button
            type="button"
            disabled={isScraping}
            onClick={() => {
              setShowLogs(true);
              onForceScrape();
            }}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-amber-500 px-4 py-1.5 font-mono text-xs font-semibold text-slate-950 transition-all duration-150 hover:bg-amber-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Play
              className={cn(
                "h-3.5 w-3.5",
                isScraping && "animate-pulse"
              )}
            />
            {isScraping ? "Skanowanie źródeł..." : "Skanuj teraz (Force Scrape)"}
          </button>
        </div>
      </div>

      {/* Live Engine Status Bar */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {telemetry.map((engine) => (
          <div
            key={engine.id}
            className="flex flex-col justify-between rounded-xl border border-slate-800/80 bg-[#05070b] p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-200">
                {engine.kind === "CACHE" ? (
                  <Database className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <Globe className="h-3.5 w-3.5 text-amber-400" />
                )}
                <span className="truncate">{engine.name}</span>
              </div>
              <span
                className={cn(
                  "rounded border px-1.5 py-0.5 font-mono text-[9px] font-semibold",
                  HEALTH_BADGE[engine.health]
                )}
              >
                {engine.health}
              </span>
            </div>

            <p className="mt-2 truncate font-mono text-[10px] text-slate-400">
              {engine.message ?? "Aktywny"}
            </p>

            <div className="mt-2.5 flex items-center justify-between border-t border-slate-800/70 pt-2 font-mono text-[10px] text-slate-400">
              <span>
                Loty:{" "}
                <strong className="text-slate-100">
                  {engine.dealsCollected ?? 0}
                </strong>
              </span>
              <span>{engine.latencyMs} ms</span>
            </div>
          </div>
        ))}
      </div>

      {/* Live Execution Log Stream */}
      <div className="mt-4">
        <button
          type="button"
          onClick={() => setShowLogs((prev) => !prev)}
          className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400 hover:text-slate-200"
        >
          <Terminal className="h-3.5 w-3.5 text-amber-400" />
          <span>
            Logi przebiegu scrapera ({logs.length}) •{" "}
            {showLogs ? "Ukryj" : "Pokaż"}
          </span>
        </button>

        <AnimatePresence>
          {showLogs && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-2 overflow-hidden rounded-lg border border-slate-800/80 bg-[#05070b] p-3 font-mono text-[11px]"
            >
              {isScraping ? (
                <div className="flex items-center gap-2 text-amber-400">
                  <span className="h-2 w-2 animate-ping rounded-full bg-amber-400" />
                  <span>
                    Uruchamianie Playwright Chromium + parsowanie RSS Cheerio +
                    zapis do Cache DB...
                  </span>
                </div>
              ) : logs.length === 0 ? (
                <p className="text-slate-500">
                  Dane załadowane z lokalnego Cache DB. Kliknij &bdquo;Skanuj teraz&rdquo;,
                  aby uruchomić pełny przebieg na żywo.
                </p>
              ) : (
                <ul className="space-y-1">
                  {logs.map((log) => (
                    <li
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-2 text-slate-300"
                    >
                      <span>
                        <span
                          className={cn(
                            "mr-2 font-semibold",
                            LOG_STATUS_COLOR[log.status]
                          )}
                        >
                          [{log.status}]
                        </span>
                        <strong className="text-slate-100">{log.source}:</strong>{" "}
                        {log.message}
                      </span>
                      <span className="text-slate-500">{log.durationMs}ms</span>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
