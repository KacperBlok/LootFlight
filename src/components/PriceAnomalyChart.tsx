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
      <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-slate-400">
        <span>HISTORIA CENY (30D)</span>
        <span>ŚR. 90D: {formatPLN(historicalAvgPln)}</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible rounded-md border border-slate-800/80 bg-[#05070b]"
      >
        <defs>
          <linearGradient id="lf-price-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        <line
          x1={padX}
          y1={avgY}
          x2={width - padX}
          y2={avgY}
          stroke="rgba(148, 163, 184, 0.35)"
          strokeDasharray="4 4"
          strokeWidth="1"
        />

        <path d={areaPath} fill="url(#lf-price-area)" />

        <motion.path
          d={linePath}
          fill="none"
          stroke="#94a3b8"
          strokeWidth="1.75"
          strokeLinejoin="round"
          initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
        />

        <circle
          cx={lastPt.x}
          cy={lastPt.y}
          r="4.5"
          fill="#f59e0b"
          stroke="#05070b"
          strokeWidth="1.5"
        />
        {!prefersReduced && (
          <motion.circle
            cx={lastPt.x}
            cy={lastPt.y}
            r="4.5"
            fill="none"
            stroke="#fbbf24"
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
