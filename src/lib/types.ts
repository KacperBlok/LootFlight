export type CabinClass = "ECONOMY" | "PREMIUM_ECONOMY" | "BUSINESS" | "FIRST";

export type GlitchCategory =
  | "ERROR_FARE"
  | "BUSINESS_GLITCH"
  | "FLASH_DROP"
  | "HOT_DEAL";

export type SubscriptionTier = "FREE" | "PLUS" | "PREMIUM";

export type Region =
  | "ASIA"
  | "NORTH_AMERICA"
  | "SOUTH_AMERICA"
  | "EUROPE"
  | "MIDDLE_EAST"
  | "OCEANIA";

export interface AirportPoint {
  iata: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
}

export interface PriceHistoryPoint {
  date: string;
  pricePln: number;
  isAnomaly?: boolean;
}

export interface RawFlightQuote {
  id: string;
  origin: AirportPoint;
  destination: AirportPoint;
  region: Region;
  airline: string;
  airlineCode: string;
  cabin: CabinClass;
  pricePln: number;
  historicalAvg90dPln: number;
  stops: number;
  layoverAirport?: string;
  totalDurationMinutes: number;
  departureDate: string;
  returnDate: string;
  isPeakSeason: boolean;
  bookingSource: string;
  providerId: string;
  detectedAtIso: string;
  fareBasisCode: string;
  seatsLeft: number;
  bookingUrl?: string;
  priceHistory: PriceHistoryPoint[];
}

export interface ScoredFlightDeal extends RawFlightQuote {
  lootScore: number;
  discountPercent: number;
  category: GlitchCategory;
  isMistakeFare: boolean;
  confidence: number;
  reasons: string[];
  ageMinutes: number;
}

export interface SniperAlertRule {
  id: string;
  name: string;
  origins: string[];
  targetRegions: Region[];
  maxPricePln: number;
  cabins: CabinClass[];
  minLootScore: number;
  enabled: boolean;
  createdAtIso: string;
}

export interface ProviderStatus {
  id: string;
  name: string;
  kind: "SCRAPER" | "FEED" | "API" | "CACHE" | "MOCK";
  health: "ONLINE" | "RATE_LIMITED" | "STANDBY" | "FALLBACK";
  latencyMs: number;
  proxiesActive?: number;
  requestsPerMin: number;
  dealsCollected?: number;
  lastScanIso?: string;
  message?: string;
}

export interface ScrapeRunLog {
  id: string;
  timestampIso: string;
  source: string;
  status: "OK" | "FALLBACK" | "RATE_LIMITED" | "ERROR";
  dealsFound: number;
  durationMs: number;
  message: string;
}
