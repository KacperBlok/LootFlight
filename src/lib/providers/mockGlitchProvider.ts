import type {
  PriceHistoryPoint,
  ProviderStatus,
  RawFlightQuote,
} from "../types";
import type { FetchDealsOptions, FlightProviderAdapter } from "./types";

function buildHistory(
  avgPrice: number,
  anomalyPrice: number,
  seedOffset: number
): PriceHistoryPoint[] {
  const days = [
    "D-28",
    "D-24",
    "D-20",
    "D-16",
    "D-12",
    "D-8",
    "D-4",
    "D-2",
    "TERAZ",
  ];
  return days.map((date, idx) => {
    if (idx === days.length - 1) {
      return { date, pricePln: anomalyPrice, isAnomaly: true };
    }
    const wave = Math.sin(idx * 1.3 + seedOffset) * 0.08;
    return {
      date,
      pricePln: Math.round(avgPrice * (1 + wave)),
    };
  });
}

function minutesAgoIso(mins: number): string {
  return new Date(Date.now() - mins * 60_000).toISOString();
}

const MOCK_QUOTES: RawFlightQuote[] = [
  {
    id: "lf-waw-nrt-01",
    origin: {
      iata: "WAW",
      city: "Warszawa",
      country: "Polska",
      lat: 52.1657,
      lon: 20.9671,
    },
    destination: {
      iata: "NRT",
      city: "Tokio Narita",
      country: "Japonia",
      lat: 35.772,
      lon: 140.3929,
    },
    region: "ASIA",
    airline: "ANA / Lufthansa",
    airlineCode: "NH",
    cabin: "ECONOMY",
    pricePln: 1390,
    historicalAvg90dPln: 4150,
    stops: 1,
    layoverAirport: "FRA",
    totalDurationMinutes: 815,
    departureDate: "2027-03-14",
    returnDate: "2027-03-26",
    isPeakSeason: true,
    bookingSource: "OTA Glitch Feed #4",
    providerId: "mock-glitch-stream",
    detectedAtIso: minutesAgoIso(11),
    fareBasisCode: "KLT0PLX",
    seatsLeft: 3,
    priceHistory: buildHistory(4150, 1390, 1),
  },
  {
    id: "lf-waw-jfk-02",
    origin: {
      iata: "WAW",
      city: "Warszawa",
      country: "Polska",
      lat: 52.1657,
      lon: 20.9671,
    },
    destination: {
      iata: "JFK",
      city: "Nowy Jork",
      country: "USA",
      lat: 40.6413,
      lon: -73.7781,
    },
    region: "NORTH_AMERICA",
    airline: "LOT Polish Airlines",
    airlineCode: "LO",
    cabin: "BUSINESS",
    pricePln: 4290,
    historicalAvg90dPln: 11800,
    stops: 0,
    totalDurationMinutes: 550,
    departureDate: "2027-02-09",
    returnDate: "2027-02-18",
    isPeakSeason: false,
    bookingSource: "Amadeus Fare Cache",
    providerId: "mock-glitch-stream",
    detectedAtIso: minutesAgoIso(24),
    fareBasisCode: "ZGLITCH2",
    seatsLeft: 2,
    priceHistory: buildHistory(11800, 4290, 2),
  },
  {
    id: "lf-gdn-bkk-03",
    origin: {
      iata: "GDN",
      city: "Gdańsk",
      country: "Polska",
      lat: 54.3776,
      lon: 18.4662,
    },
    destination: {
      iata: "BKK",
      city: "Bangkok",
      country: "Tajlandia",
      lat: 13.69,
      lon: 100.7501,
    },
    region: "ASIA",
    airline: "Qatar Airways",
    airlineCode: "QR",
    cabin: "ECONOMY",
    pricePln: 1540,
    historicalAvg90dPln: 3680,
    stops: 1,
    layoverAirport: "DOH",
    totalDurationMinutes: 860,
    departureDate: "2027-01-21",
    returnDate: "2027-02-04",
    isPeakSeason: true,
    bookingSource: "Playwright OTA Worker",
    providerId: "mock-glitch-stream",
    detectedAtIso: minutesAgoIso(38),
    fareBasisCode: "OQRFLASH",
    seatsLeft: 5,
    priceHistory: buildHistory(3680, 1540, 3),
  },
  {
    id: "lf-waw-sin-04",
    origin: {
      iata: "WAW",
      city: "Warszawa",
      country: "Polska",
      lat: 52.1657,
      lon: 20.9671,
    },
    destination: {
      iata: "SIN",
      city: "Singapur",
      country: "Singapur",
      lat: 1.3644,
      lon: 103.9915,
    },
    region: "ASIA",
    airline: "Swiss / Singapore Airlines",
    airlineCode: "SQ",
    cabin: "FIRST",
    pricePln: 6890,
    historicalAvg90dPln: 21400,
    stops: 1,
    layoverAirport: "ZRH",
    totalDurationMinutes: 890,
    departureDate: "2027-04-03",
    returnDate: "2027-04-14",
    isPeakSeason: false,
    bookingSource: "GDS Fare Dump",
    providerId: "mock-glitch-stream",
    detectedAtIso: minutesAgoIso(52),
    fareBasisCode: "F1STERR",
    seatsLeft: 1,
    priceHistory: buildHistory(21400, 6890, 4),
  },
  {
    id: "lf-krk-lax-05",
    origin: {
      iata: "KRK",
      city: "Kraków",
      country: "Polska",
      lat: 50.0777,
      lon: 19.7848,
    },
    destination: {
      iata: "LAX",
      city: "Los Angeles",
      country: "USA",
      lat: 33.9416,
      lon: -118.4085,
    },
    region: "NORTH_AMERICA",
    airline: "Air France / KLM",
    airlineCode: "AF",
    cabin: "ECONOMY",
    pricePln: 1420,
    historicalAvg90dPln: 3490,
    stops: 1,
    layoverAirport: "CDG",
    totalDurationMinutes: 885,
    departureDate: "2027-02-15",
    returnDate: "2027-02-27",
    isPeakSeason: false,
    bookingSource: "Kiwi Tequila Interline",
    providerId: "mock-glitch-stream",
    detectedAtIso: minutesAgoIso(74),
    fareBasisCode: "XLIGHT9",
    seatsLeft: 4,
    priceHistory: buildHistory(3490, 1420, 5),
  },
  {
    id: "lf-wro-icn-06",
    origin: {
      iata: "WRO",
      city: "Wrocław",
      country: "Polska",
      lat: 51.1027,
      lon: 16.8858,
    },
    destination: {
      iata: "ICN",
      city: "Seul Incheon",
      country: "Korea Płd.",
      lat: 37.4602,
      lon: 126.4407,
    },
    region: "ASIA",
    airline: "Lufthansa",
    airlineCode: "LH",
    cabin: "PREMIUM_ECONOMY",
    pricePln: 2390,
    historicalAvg90dPln: 5400,
    stops: 1,
    layoverAirport: "MUC",
    totalDurationMinutes: 790,
    departureDate: "2027-03-02",
    returnDate: "2027-03-13",
    isPeakSeason: false,
    bookingSource: "OTA Glitch Feed #2",
    providerId: "mock-glitch-stream",
    detectedAtIso: minutesAgoIso(135),
    fareBasisCode: "NPREM4",
    seatsLeft: 6,
    priceHistory: buildHistory(5400, 2390, 6),
  },
  {
    id: "lf-ktw-dxb-07",
    origin: {
      iata: "KTW",
      city: "Katowice",
      country: "Polska",
      lat: 50.4743,
      lon: 19.08,
    },
    destination: {
      iata: "DXB",
      city: "Dubaj",
      country: "ZEA",
      lat: 25.2532,
      lon: 55.3657,
    },
    region: "MIDDLE_EAST",
    airline: "Wizz Air / Flydubai",
    airlineCode: "FZ",
    cabin: "ECONOMY",
    pricePln: 590,
    historicalAvg90dPln: 1490,
    stops: 0,
    totalDurationMinutes: 365,
    departureDate: "2027-01-18",
    returnDate: "2027-01-25",
    isPeakSeason: true,
    bookingSource: "Playwright OTA Worker",
    providerId: "mock-glitch-stream",
    detectedAtIso: minutesAgoIso(160),
    fareBasisCode: "WIZZDXB",
    seatsLeft: 7,
    priceHistory: buildHistory(1490, 590, 7),
  },
  {
    id: "lf-waw-gru-08",
    origin: {
      iata: "WAW",
      city: "Warszawa",
      country: "Polska",
      lat: 52.1657,
      lon: 20.9671,
    },
    destination: {
      iata: "GRU",
      city: "São Paulo",
      country: "Brazylia",
      lat: -23.4356,
      lon: -46.4731,
    },
    region: "SOUTH_AMERICA",
    airline: "TAP Air Portugal",
    airlineCode: "TP",
    cabin: "BUSINESS",
    pricePln: 4650,
    historicalAvg90dPln: 11200,
    stops: 1,
    layoverAirport: "LIS",
    totalDurationMinutes: 940,
    departureDate: "2027-05-06",
    returnDate: "2027-05-19",
    isPeakSeason: false,
    bookingSource: "Amadeus Fare Cache",
    providerId: "mock-glitch-stream",
    detectedAtIso: minutesAgoIso(195),
    fareBasisCode: "JEXECPT",
    seatsLeft: 2,
    priceHistory: buildHistory(11200, 4650, 8),
  },
  {
    id: "lf-gdn-rek-09",
    origin: {
      iata: "GDN",
      city: "Gdańsk",
      country: "Polska",
      lat: 54.3776,
      lon: 18.4662,
    },
    destination: {
      iata: "KEF",
      city: "Reykjavik",
      country: "Islandia",
      lat: 63.985,
      lon: -22.6056,
    },
    region: "EUROPE",
    airline: "Play / Wizz",
    airlineCode: "OG",
    cabin: "ECONOMY",
    pricePln: 260,
    historicalAvg90dPln: 780,
    stops: 0,
    totalDurationMinutes: 230,
    departureDate: "2027-01-29",
    returnDate: "2027-02-02",
    isPeakSeason: false,
    bookingSource: "Playwright OTA Worker",
    providerId: "mock-glitch-stream",
    detectedAtIso: minutesAgoIso(45),
    fareBasisCode: "KEFDROP",
    seatsLeft: 9,
    priceHistory: buildHistory(780, 260, 9),
  },
];

/**
 * Deterministic mock glitch provider that works out-of-the-box without API keys.
 */
export class MockGlitchProvider implements FlightProviderAdapter {
  readonly id = "mock-glitch-stream";
  readonly name = "LootFlight Glitch Stream";
  readonly kind = "MOCK" as const;

  async fetchDeals(options?: FetchDealsOptions): Promise<RawFlightQuote[]> {
    return MOCK_QUOTES.filter((q) => {
      if (
        options?.origins &&
        options.origins.length > 0 &&
        !options.origins.includes(q.origin.iata)
      ) {
        return false;
      }
      if (options?.region && q.region !== options.region) {
        return false;
      }
      if (options?.maxPricePln && q.pricePln > options.maxPricePln) {
        return false;
      }
      return true;
    });
  }

  getStatus(): ProviderStatus {
    return {
      id: this.id,
      name: this.name,
      kind: this.kind,
      health: "ONLINE",
      latencyMs: 38,
      proxiesActive: 16,
      requestsPerMin: 120,
    };
  }
}
