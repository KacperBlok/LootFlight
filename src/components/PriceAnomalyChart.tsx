"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { PriceHistoryPoint } from "@/lib/types";
import { formatPLN } from "@/lib/utils";

interface PriceAnomalyChartProps {
  history: PriceHistoryPoint[];
  historicalAvgPln: number;
  height?: number;
}

export function PriceAnomalyChart({
  history,
  historicalAvgPln,
  height = 112,
}: PriceAnomalyChartProps) {
  const prefersReduced = useReducedMotion();

  if (history.length < 2) return null;

  const width = 320;
  const padX = 12;
  const padY = 14;
  const prices = history.map((h) => h.pricePln);
  const maxPrice = Math.max(...prices, historicalAvgPln) * 1.06;
  const minPrice = Math.min(...prices) * 0.85;
  const range = Math.max(maxPrice - minPrice, 1);

  const toX = (idx: number) =>
    padX + (idx / (history.length - 1)) * (width - padX * 2);
  const toY = (price: number) =>
    height - padY - ((price - minPrice) / range) * (height - padY * 2);

  const points = history.map((pt, i) => ({
    x: toX(i),
    y: toY(pt.pricePln),
    ...pt,
  }));

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height - padY} L ${points[0].x.toFixed(1)} ${height - padY} Z`;
  const avgY = toY(historicalAvgPln);
  const lastPt = points[points.length - 1];

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-zinc-400">
        <span>HISTORIA CENY (30D)</span>
        <span>ŚR. 90D: {formatPLN(historicalAvgPln)}</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible rounded-md border border-zinc-800/80 bg-zinc-950/70"
      >
        <defs>
          <linearGradient id="lf-price-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* 90-day baseline dashed reference */}
        <line
          x1={padX}
          y1={avgY}
          x2={width - padX}
          y2={avgY}
          stroke="rgba(161, 161, 170, 0.35)"
          strokeDasharray="4 4"
          strokeWidth="1"
        />

        {/* Area fill */}
        <path d={areaPath} fill="url(#lf-price-area)" />

        {/* Price curve */}
        <motion.path
          d={linePath}
          fill="none"
          stroke="#a1a1aa"
          strokeWidth="1.75"
          strokeLinejoin="round"
          initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
        />

        {/* Anomaly drop highlight */}
        <circle
          cx={lastPt.x}
          cy={lastPt.y}
          r="4.5"
          fill="#10b981"
          stroke="#09090b"
          strokeWidth="1.5"
        />
        {!prefersReduced && (
          <motion.circle
            cx={lastPt.x}
            cy={lastPt.y}
            r="4.5"
            fill="none"
            stroke="#34d399"
            strokeWidth="1.5"
            initial={{ r: 4.5, opacity: 0.9 }}
            animate={{ r: 13, opacity: 0 }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
          />
        )}
      </svg>
    </div>
  );
}
