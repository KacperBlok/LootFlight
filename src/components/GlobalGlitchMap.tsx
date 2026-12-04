"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Compass, Radio, ShieldCheck } from "lucide-react";
import type { GatedFlightDeal } from "@/lib/subscriptions";
import type { ProviderStatus } from "@/lib/types";
import { formatPLN } from "@/lib/utils";
import { AnimatedNumber } from "./AnimatedNumber";

interface GlobalGlitchMapProps {
  deals: GatedFlightDeal[];
  telemetry: ProviderStatus[];
  priorityScanner: boolean;
  onSelectDeal: (deal: GatedFlightDeal) => void;
}

const MAP_W = 900;
const MAP_H = 340;

function projectCoords(lat: number, lon: number): { x: number; y: number } {
  const x = ((lon + 180) / 360) * MAP_W;
  const y = ((90 - lat) / 180) * MAP_H;
  return { x, y };
}

export function GlobalGlitchMap({
  deals,
  telemetry,
  priorityScanner,
  onSelectDeal,
}: GlobalGlitchMapProps) {
  const prefersReduced = useReducedMotion();
  const [hoveredDealId, setHoveredDealId] = useState<string | null>(null);

  const activeDeal =
    deals.find((d) => d.id === hoveredDealId) ?? deals[0] ?? null;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0b101b]/95 p-5 shadow-2xl">
      {/* Top HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-pulse-beacon absolute inline-flex h-full w-full rounded-full bg-amber-400" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-500" />
            </span>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-400">
              {priorityScanner ? "COCKPIT HUD • PRIORITY 0MS" : "COCKPIT HUD • LIVE"}
            </span>
          </div>
          <h1 className="font-display text-lg font-bold tracking-tight text-slate-100 sm:text-xl">
            Globalna Mapa Błędów Cenowych
          </h1>
        </div>

        <div className="flex items-center gap-4 font-mono text-xs">
          <div className="flex items-center gap-1.5 text-slate-300">
            <Compass className="h-3.5 w-3.5 text-amber-400" />
            <span>Trasy/min:</span>
            <AnimatedNumber
              value={priorityScanner ? 1480 : 620}
              className="font-bold text-slate-100"
            />
          </div>
          <div className="hidden items-center gap-1.5 text-slate-300 sm:flex">
            <Radio className="h-3.5 w-3.5 text-amber-400" />
            <span>Anomalie:</span>
            <AnimatedNumber
              value={deals.length}
              className="font-bold text-amber-400"
            />
          </div>
        </div>
      </div>

      {/* Interactive SVG World Vector Map */}
      <div className="relative mt-4 overflow-hidden rounded-xl border border-slate-800/80 bg-[#05070b]">
        <svg
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          className="h-auto w-full select-none"
        >
          {/* Lat/Lon graticule */}
          {[68, 136, 204, 272].map((y) => (
            <line
              key={`lat-${y}`}
              x1={0}
              y1={y}
              x2={MAP_W}
              y2={y}
              stroke="rgba(148, 163, 184, 0.06)"
              strokeDasharray="4 6"
            />
          ))}
          {[150, 300, 450, 600, 750].map((x) => (
            <line
              key={`lon-${x}`}
              x1={x}
              y1={0}
              x2={x}
              y2={MAP_H}
              stroke="rgba(148, 163, 184, 0.06)"
              strokeDasharray="4 6"
            />
          ))}

          {/* Stylized minimalist continent land-mass blocks */}
          <g fill="rgba(30, 41, 59, 0.45)" stroke="rgba(148, 163, 184, 0.14)" strokeWidth="0.8">
            {/* North America */}
            <path d="M90,45 L250,40 L275,95 L235,145 L185,155 L145,115 L105,95 Z" />
            {/* South America */}
            <path d="M235,175 L295,180 L325,235 L290,305 L255,300 L240,225 Z" />
            {/* Europe */}
            <path d="M425,45 L535,40 L545,95 L495,115 L435,105 Z" />
            {/* Africa */}
            <path d="M435,125 L545,125 L570,195 L520,275 L475,260 L445,185 Z" />
            {/* Asia */}
            <path d="M545,42 L775,45 L810,125 L745,165 L645,160 L575,125 Z" />
            {/* Oceania */}
            <path d="M720,225 L805,220 L820,275 L735,280 Z" />
          </g>

          {/* Animated Great-Circle Arcs for each deal */}
          {deals.map((deal, idx) => {
            const start = projectCoords(deal.origin.lat, deal.origin.lon);
            const end = projectCoords(deal.destination.lat, deal.destination.lon);
            const midX = (start.x + end.x) / 2;
            const dist = Math.hypot(end.x - start.x, end.y - start.y);
            const arcLift = Math.min(90, dist * 0.28);
            const midY = Math.min(start.y, end.y) - arcLift;
            const pathD = `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`;
            const isHighlighted = activeDeal?.id === deal.id;

            return (
              <g
                key={deal.id}
                onMouseEnter={() => setHoveredDealId(deal.id)}
                onClick={() => onSelectDeal(deal)}
                className="cursor-pointer"
              >
                <motion.path
                  d={pathD}
                  fill="none"
                  stroke={isHighlighted ? "#fbbf24" : "rgba(245, 158, 11, 0.35)"}
                  strokeWidth={isHighlighted ? 2.4 : 1.25}
                  strokeLinecap="round"
                  initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{
                    duration: 0.85,
                    delay: idx * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                />

                {/* Origin Node */}
                <circle
                  cx={start.x}
                  cy={start.y}
                  r={isHighlighted ? 4 : 2.5}
                  fill="#e2e8f0"
                />

                {/* Destination Beacon */}
                <circle
                  cx={end.x}
                  cy={end.y}
                  r={isHighlighted ? 5.5 : 3.5}
                  fill={isHighlighted ? "#fbbf24" : "#f59e0b"}
                />
                {!prefersReduced && isHighlighted && (
                  <motion.circle
                    cx={end.x}
                    cy={end.y}
                    r={5.5}
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="1.5"
                    initial={{ r: 5.5, opacity: 0.9 }}
                    animate={{ r: 16, opacity: 0 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                  />
                )}

                {isHighlighted && (
                  <text
                    x={end.x + 8}
                    y={end.y - 6}
                    className="fill-amber-300 font-mono text-[11px] font-bold"
                  >
                    {deal.destination.iata} ({formatPLN(deal.pricePln)})
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Bottom-left HUD Focus Overlay */}
        {activeDeal && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 bg-[#080c15]/90 px-4 py-2.5">
            <div className="flex items-center gap-3">
              <span className="rounded border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300">
                {activeDeal.category.replace("_", " ")}
              </span>
              <span className="font-mono text-sm font-bold text-slate-100">
                {activeDeal.origin.iata} → {activeDeal.destination.iata}
              </span>
              <span className="hidden text-xs text-slate-300 sm:inline">
                {activeDeal.origin.city} → {activeDeal.destination.city} •{" "}
                {activeDeal.airline}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm font-bold text-amber-400">
                {formatPLN(activeDeal.pricePln)}
              </span>
              <button
                type="button"
                onClick={() => onSelectDeal(activeDeal)}
                className="rounded bg-amber-500 px-3 py-1 font-mono text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
              >
                Otwórz kokpit
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Provider Telemetry Footer */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-1.5">
          {telemetry.map((p) => (
            <span
              key={p.id}
              className="inline-flex items-center gap-1.5 rounded border border-slate-800 bg-[#05070b] px-2 py-0.5 font-mono text-slate-300"
            >
              <span
                className={
                  p.health === "ONLINE"
                    ? "h-1.5 w-1.5 rounded-full bg-amber-400"
                    : "h-1.5 w-1.5 rounded-full bg-slate-600"
                }
              />
              {p.name}
            </span>
          ))}
        </div>
        <span className="inline-flex items-center gap-1 font-mono text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
          Proxy & UA Rotation aktywna
        </span>
      </div>
    </section>
  );
}
