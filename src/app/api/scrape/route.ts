import { NextRequest, NextResponse } from "next/server";
import { parseRouteQuery } from "@/lib/glitchEngine";
import { defaultIngestionOrchestrator } from "@/lib/ingestion/orchestrator";
import { applyTierGate } from "@/lib/subscriptions";
import type { SubscriptionTier } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const tierParam = String(body.tier ?? "PREMIUM").toUpperCase();
    const tier: SubscriptionTier =
      tierParam === "FREE" || tierParam === "PLUS" || tierParam === "PREMIUM"
        ? tierParam
        : "PREMIUM";

    const routeQuery = String(body.route ?? "").trim();
    const parsed = routeQuery ? parseRouteQuery(routeQuery) : null;
    const includePlaywright = body.includePlaywright !== false;

    const ingestion = await defaultIngestionOrchestrator.run({
      forceScrape: true,
      includePlaywright,
      origins:
        parsed && parsed.origins.length > 0 ? parsed.origins : undefined,
      destinationIata:
        parsed && parsed.destinations.length > 0
          ? parsed.destinations[0]
          : undefined,
    });

    const gatedDeals = applyTierGate(ingestion.deals, tier);

    return NextResponse.json({
      deals: gatedDeals,
      telemetry: ingestion.telemetry,
      logs: ingestion.logs,
      scannedAtIso: ingestion.lastUpdatedIso,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Nie udało się uruchomić skanowania.",
      },
      { status: 500 }
    );
  }
}
