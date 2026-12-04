"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Activity, Radio, ShieldCheck } from "lucide-react";
import type { ProviderStatus } from "@/lib/types";

interface LiveRadarScannerProps {
  telemetry: ProviderStatus[];
  scannedRoutesCount: number;
  anomaliesFound: number;
  priorityScanner: boolean;
}

const LIVE_PROBE_STREAMS = [
  "WAW → NRT [ANA/LH] • wykryto spadek -66%",
  "WAW → JFK [LOT BIZ] • taryfa ZGLITCH2 aktywna",
  "GDN → BKK [QR] • monitorowanie puli miejsc (5 left)",
  "KRK → LAX [AF/KLM] • odchylenie 3.2σ poniżej średniej",
  "WAW → SIN [SQ FIRST] • anomalia kabiny First Class",
  "KTW → DXB [FZ] • flash drop 590 PLN RT",
];

export function LiveRadarScanner({
  telemetry,
  scannedRoutesCount,
  anomaliesFound,
  priorityScanner,
}: LiveRadarScannerProps) {
  const prefersReduced = useReducedMotion();
  const [probeIndex, setProbeIndex] = useState(0);

  useEffect(() => {
    const intervalMs = priorityScanner ? 2200 : 3800;
    const timer = setInterval(() => {
      setProbeIndex((prev) => (prev + 1) % LIVE_PROBE_STREAMS.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [priorityScanner]);

  return (
    <section className="relative flex flex-col justify-between overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-5 backdrop-blur-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-pulse-dot absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <span className="font-mono text-xs font-medium uppercase tracking-wider text-emerald-400">
              {priorityScanner ? "PRIORITY GLITCH RADAR" : "GLITCH RADAR LIVE"}
            </span>
          </div>
          <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-zinc-100">
            Skaner Anomalii Taryfowych
          </h2>
        </div>
        <span className="rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1 font-mono text-xs text-zinc-300">
          {anomaliesFound} aktywnych
        </span>
      </div>

      {/* Radar SVG + Live Probe */}
      <div className="my-5 flex items-center gap-5">
        <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
          <svg viewBox="0 0 120 120" className="h-full w-full">
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="#09090b"
              stroke="rgba(255,255,255,0.09)"
              strokeWidth="1"
            />
            <circle
              cx="60"
              cy="60"
              r="36"
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="2 3"
              strokeWidth="1"
            />
            <circle
              cx="60"
              cy="60"
              r="18"
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />
            <line
              x1="6"
              y1="60"
              x2="114"
              y2="60"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1"
            />
            <line
              x1="60"
              y1="6"
              x2="60"
              y2="114"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1"
            />

            {/* Sweep sector */}
            <g className={prefersReduced ? "" : "animate-radar-sweep origin-center"} style={{ transformOrigin: "60px 60px" }}>
              <path
                d="M60 60 L60 6 A54 54 0 0 1 106 33 Z"
                fill="rgba(16, 185, 129, 0.16)"
              />
              <line
                x1="60"
                y1="60"
                x2="60"
                y2="6"
                stroke="#34d399"
                strokeWidth="1.5"
              />
            </g>

            {/* Anomaly blips */}
            <circle cx="82" cy="34" r="3" fill="#34d399" />
            <circle cx="38" cy="44" r="2.5" fill="#10b981" />
            <circle cx="76" cy="84" r="2.5" fill="#10b981" />
            <circle cx="60" cy="60" r="3" fill="#f4f4f5" />
          </svg>
        </div>

        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/70 p-2.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                Trasy / min
              </div>
              <div className="mt-0.5 font-mono text-base font-semibold text-zinc-100">
                {scannedRoutesCount}
              </div>
            </div>
            <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/70 p-2.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                Tryb skanu
              </div>
              <div className="mt-0.5 font-mono text-base font-semibold text-emerald-400">
                {priorityScanner ? "0ms" : "STD"}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/80 px-3 py-2">
            <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              <Radio className="h-3 w-3 text-emerald-400" />
              <span>Strumień sondy</span>
            </div>
            <motion.p
              key={probeIndex}
              initial={prefersReduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="truncate font-mono text-xs text-zinc-200"
            >
              {LIVE_PROBE_STREAMS[probeIndex]}
            </motion.p>
          </div>
        </div>
      </div>

      {/* Adapter Telemetry */}
      <div className="border-t border-zinc-800/80 pt-3">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-zinc-400">
          <span className="flex items-center gap-1.5">
            <Activity className="h-3 w-3" />
            Adaptery danych
          </span>
          <span className="flex items-center gap-1 text-zinc-300">
            <ShieldCheck className="h-3 w-3 text-emerald-400" />
            Proxy pool aktywny
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {telemetry.map((provider) => (
            <span
              key={provider.id}
              className="inline-flex items-center gap-1.5 rounded border border-zinc-800 bg-zinc-950/80 px-2 py-0.5 font-mono text-[11px] text-zinc-300"
            >
              <span
                className={
                  provider.health === "ONLINE"
                    ? "h-1.5 w-1.5 rounded-full bg-emerald-400"
                    : "h-1.5 w-1.5 rounded-full bg-zinc-500"
                }
              />
              {provider.name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
