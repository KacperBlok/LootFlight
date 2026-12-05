"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Calendar, ExternalLink, Lock, Plane, ShieldAlert, X } from "lucide-react";
import type { GatedFlightDeal } from "@/lib/subscriptions";
import { formatPLN, resolveBookingUrl } from "@/lib/utils";
import { FlightArcSvg } from "./FlightArcSvg";
import { PriceAnomalyChart } from "./PriceAnomalyChart";

interface DealInspectorDrawerProps {
  deal: GatedFlightDeal | null;
  onClose: () => void;
}

export function DealInspectorDrawer({
  deal,
  onClose,
}: DealInspectorDrawerProps) {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence>
      {deal && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />

          <motion.aside
            initial={prefersReduced ? false : { x: 48, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={prefersReduced ? undefined : { x: 48, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-slate-800 bg-[#05070b] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
              <div>
                <div className="font-mono text-xs uppercase tracking-wider text-amber-400">
                  COCKPIT TELEMETRY • SCORE {deal.lootScore}/100
                </div>
                <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-slate-100">
                  {deal.origin.city} ({deal.origin.iata}) → {deal.destination.city} ({deal.destination.iata})
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Zamknij inspekcję"
                className="rounded-lg border border-slate-800 bg-[#0b101b] p-2 text-slate-300 transition-colors hover:border-slate-700 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0b101b] p-4">
                <div>
                  <div className="font-mono text-xs text-slate-400">
                    CENA ANOMALII (RT)
                  </div>
                  <div className="mt-0.5 font-display text-3xl font-bold text-slate-100">
                    {formatPLN(deal.pricePln)}
                  </div>
                  <div className="font-mono text-xs text-amber-400">
                    -{Math.round(deal.discountPercent)}% vs średnia 90d ({formatPLN(deal.historicalAvg90dPln)})
                  </div>
                </div>
                <div className="text-right font-mono text-xs">
                  <div className="text-slate-400">PEWNOŚĆ</div>
                  <div className="mt-0.5 text-lg font-semibold text-amber-400">
                    {deal.confidence}%
                  </div>
                  <div className="text-slate-400">Miejsc: {deal.seatsLeft}</div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0b101b]/70 p-4">
                <FlightArcSvg
                  originIata={deal.origin.iata}
                  destinationIata={deal.destination.iata}
                  layoverAirport={deal.layoverAirport}
                />
                <div className="mt-2 grid grid-cols-2 gap-3 border-t border-slate-800/80 pt-3 font-mono text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>
                      {deal.departureDate} → {deal.returnDate}
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <Plane className="h-3.5 w-3.5 text-slate-400" />
                    <span>
                      {Math.floor(deal.totalDurationMinutes / 60)}h{" "}
                      {deal.totalDurationMinutes % 60}m •{" "}
                      {deal.stops === 0 ? "Direct" : `${deal.stops} stop`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0b101b]/70 p-4">
                <PriceAnomalyChart
                  history={deal.priceHistory}
                  historicalAvgPln={deal.historicalAvg90dPln}
                  height={130}
                />
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0b101b]/70 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-wider text-slate-400">
                    TELEMETRIA TARYFY
                  </span>
                  {deal.detailsLocked && (
                    <span className="inline-flex items-center gap-1 rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                      <Lock className="h-3 w-3" />
                      PLUS / PREMIUM
                    </span>
                  )}
                </div>

                <dl className="grid grid-cols-2 gap-3 font-mono text-xs">
                  <div>
                    <dt className="text-slate-500">Fare Basis Code</dt>
                    <dd className="mt-0.5 text-slate-100">{deal.fareBasisCode}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Źródło wykrycia</dt>
                    <dd className="mt-0.5 text-slate-100">{deal.bookingSource}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Linia lotnicza</dt>
                    <dd className="mt-0.5 text-slate-100">{deal.airline}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Klasa kabiny</dt>
                    <dd className="mt-0.5 text-slate-100">
                      {deal.cabin.replace("_", " ")}
                    </dd>
                  </div>
                </dl>
              </div>

              <div>
                <h3 className="font-mono text-xs uppercase tracking-wider text-slate-400">
                  SYGNAŁY SILNIKA GLITCH ENGINE
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {deal.reasons.map((reason) => (
                    <li
                      key={reason}
                      className="flex items-center gap-2 rounded-lg border border-slate-800/80 bg-[#0b101b] px-3 py-2 text-xs text-slate-200"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                      {reason}
                    </li>
                  ))}
                </ul>
              </div>

              {deal.isMistakeFare && (
                <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <p>
                    To jest prawdopodobny <strong>Error Fare</strong>. Zalecamy
                    rezerwację bezpośrednio kartą i wstrzymanie się z rezerwacją
                    hotelu przez 24–48h do potwierdzenia biletu (e-ticket).
                  </p>
                </div>
              )}

              {!deal.detailsLocked && (
                <a
                  href={resolveBookingUrl(
                    deal.origin.iata,
                    deal.destination.iata,
                    deal.bookingUrl
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 font-mono text-xs font-semibold text-slate-950 transition-all duration-150 hover:bg-amber-400 active:scale-[0.98]"
                >
                  {deal.bookingUrl
                    ? `Przejdź do oferty źródłowej (${deal.bookingSource})`
                    : `Sprawdź i kup w Google Flights (${deal.origin.iata} → ${deal.destination.iata})`}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
