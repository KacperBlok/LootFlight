"use client";

import { motion, useReducedMotion } from "framer-motion";

interface FlightArcSvgProps {
  originIata: string;
  destinationIata: string;
  layoverAirport?: string;
  compact?: boolean;
}

export function FlightArcSvg({
  originIata,
  destinationIata,
  layoverAirport,
  compact = false,
}: FlightArcSvgProps) {
  const prefersReduced = useReducedMotion();
  const height = compact ? 64 : 96;

  return (
    <div className="relative w-full select-none" aria-hidden="true">
      <svg
        viewBox={`0 0 320 ${height}`}
        className="w-full overflow-visible"
        fill="none"
      >
        <defs>
          <linearGradient id="lf-arc-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#52525b" stopOpacity="0.5" />
            <stop offset="50%" stopColor="#10b981" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="1" />
          </linearGradient>
        </defs>

        {/* Baseline horizon */}
        <line
          x1="28"
          y1={height - 18}
          x2="292"
          y2={height - 18}
          stroke="rgba(255,255,255,0.08)"
          strokeDasharray="3 4"
          strokeWidth="1"
        />

        {/* Curved flight arc */}
        <motion.path
          d={`M 28 ${height - 18} Q 160 ${compact ? 6 : 2} 292 ${height - 18}`}
          stroke="url(#lf-arc-grad)"
          strokeWidth="2"
          strokeLinecap="round"
          initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />

        {/* Origin beacon */}
        <circle cx="28" cy={height - 18} r="4" fill="#e4e4e7" />
        <text
          x="28"
          y={height - 2}
          textAnchor="middle"
          className="fill-zinc-300 font-mono text-[10px] font-semibold"
        >
          {originIata}
        </text>

        {/* Optional layover node */}
        {layoverAirport && (
          <>
            <circle
              cx="160"
              cy={compact ? 24 : 26}
              r="3.5"
              fill="#09090b"
              stroke="#10b981"
              strokeWidth="1.5"
            />
            <text
              x="160"
              y={compact ? 14 : 15}
              textAnchor="middle"
              className="fill-zinc-400 font-mono text-[9px]"
            >
              via {layoverAirport}
            </text>
          </>
        )}

        {/* Destination beacon */}
        <circle cx="292" cy={height - 18} r="4.5" fill="#10b981" />
        {!prefersReduced && (
          <motion.circle
            cx="292"
            cy={height - 18}
            r="4.5"
            stroke="#34d399"
            strokeWidth="1.5"
            initial={{ r: 4.5, opacity: 0.8 }}
            animate={{ r: 12, opacity: 0 }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
          />
        )}
        <text
          x="292"
          y={height - 2}
          textAnchor="middle"
          className="fill-emerald-400 font-mono text-[10px] font-semibold"
        >
          {destinationIata}
        </text>
      </svg>
    </div>
  );
}
