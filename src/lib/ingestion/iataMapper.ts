import type { AirportPoint, CabinClass, Region } from "../types";

export interface AirportCatalogEntry extends AirportPoint {
  region: Region;
  typicalLongHaulPln: number;
  aliases: string[];
}

export const AIRPORT_CATALOG: AirportCatalogEntry[] = [
  // Polish & European Origins
  {
    iata: "WAW",
    city: "Warszawa",
    country: "Polska",
    lat: 52.1657,
    lon: 20.9671,
    region: "EUROPE",
    typicalLongHaulPln: 900,
    aliases: ["warsaw", "warszawa", "warszawy", "waw", "poland", "polski", "polsce"],
  },
  {
    iata: "GDN",
    city: "Gdańsk",
    country: "Polska",
    lat: 54.3776,
    lon: 18.4662,
    region: "EUROPE",
    typicalLongHaulPln: 900,
    aliases: ["gdansk", "gdańsk", "gdańska", "gdn"],
  },
  {
    iata: "KRK",
    city: "Kraków",
    country: "Polska",
    lat: 50.0777,
    lon: 19.7848,
    region: "EUROPE",
    typicalLongHaulPln: 900,
    aliases: ["krakow", "kraków", "krakowa", "krk"],
  },
  {
    iata: "KTW",
    city: "Katowice",
    country: "Polska",
    lat: 50.4743,
    lon: 19.08,
    region: "EUROPE",
    typicalLongHaulPln: 900,
    aliases: ["katowice", "katowic", "ktw"],
  },
  {
    iata: "WRO",
    city: "Wrocław",
    country: "Polska",
    lat: 51.1027,
    lon: 16.8858,
    region: "EUROPE",
    typicalLongHaulPln: 900,
    aliases: ["wroclaw", "wrocław", "wrocławia", "wro"],
  },
  {
    iata: "FRA",
    city: "Frankfurt",
    country: "Niemcy",
    lat: 50.0379,
    lon: 8.5622,
    region: "EUROPE",
    typicalLongHaulPln: 1100,
    aliases: ["frankfurt", "german", "germany", "niemiec", "fra"],
  },
  {
    iata: "BER",
    city: "Berlin",
    country: "Niemcy",
    lat: 52.3667,
    lon: 13.5033,
    region: "EUROPE",
    typicalLongHaulPln: 950,
    aliases: ["berlin", "ber"],
  },
  {
    iata: "LHR",
    city: "Londyn",
    country: "Wielka Brytania",
    lat: 51.47,
    lon: -0.4543,
    region: "EUROPE",
    typicalLongHaulPln: 1050,
    aliases: ["london", "londyn", "londynu", "lhr"],
  },
  {
    iata: "CDG",
    city: "Paryż",
    country: "Francja",
    lat: 49.0097,
    lon: 2.5479,
    region: "EUROPE",
    typicalLongHaulPln: 1050,
    aliases: ["paris", "paryż", "paryża", "cdg"],
  },
  {
    iata: "ZRH",
    city: "Zurych",
    country: "Szwajcaria",
    lat: 47.4582,
    lon: 8.5555,
    region: "EUROPE",
    typicalLongHaulPln: 1200,
    aliases: ["zurich", "zurych", "zrh"],
  },
  // Global Destinations
  {
    iata: "NRT",
    city: "Tokio",
    country: "Japonia",
    lat: 35.772,
    lon: 140.3929,
    region: "ASIA",
    typicalLongHaulPln: 4150,
    aliases: ["tokyo", "tokio", "japan", "japonia", "japonii", "nrt", "tyo", "osaka"],
  },
  {
    iata: "BKK",
    city: "Bangkok",
    country: "Tajlandia",
    lat: 13.69,
    lon: 100.7501,
    region: "ASIA",
    typicalLongHaulPln: 3680,
    aliases: ["bangkok", "thailand", "tajlandia", "tajlandii", "phuket", "bkk"],
  },
  {
    iata: "DPS",
    city: "Bali",
    country: "Indonezja",
    lat: -8.7482,
    lon: 115.1672,
    region: "ASIA",
    typicalLongHaulPln: 4300,
    aliases: ["bali", "indonesia", "indonezja", "denpasar", "dps"],
  },
  {
    iata: "CMB",
    city: "Kolombo",
    country: "Sri Lanka",
    lat: 7.1808,
    lon: 79.8841,
    region: "ASIA",
    typicalLongHaulPln: 3750,
    aliases: ["sri lanka", "colombo", "kolombo", "cmb"],
  },
  {
    iata: "PNH",
    city: "Phnom Penh",
    country: "Kambodża",
    lat: 11.5466,
    lon: 104.8441,
    region: "ASIA",
    typicalLongHaulPln: 3900,
    aliases: ["cambodia", "kambodża", "laos", "phnom penh", "pnh"],
  },
  {
    iata: "SIN",
    city: "Singapur",
    country: "Singapur",
    lat: 1.3644,
    lon: 103.9915,
    region: "ASIA",
    typicalLongHaulPln: 4100,
    aliases: ["singapore", "singapur", "sin"],
  },
  {
    iata: "ICN",
    city: "Seul",
    country: "Korea Płd.",
    lat: 37.4602,
    lon: 126.4407,
    region: "ASIA",
    typicalLongHaulPln: 3950,
    aliases: ["seoul", "seul", "korea", "icn"],
  },
  {
    iata: "MLE",
    city: "Male",
    country: "Malediwy",
    lat: 4.1918,
    lon: 73.5291,
    region: "ASIA",
    typicalLongHaulPln: 4200,
    aliases: ["maldives", "malediwy", "male", "mle"],
  },
  {
    iata: "JFK",
    city: "Nowy Jork",
    country: "USA",
    lat: 40.6413,
    lon: -73.7781,
    region: "NORTH_AMERICA",
    typicalLongHaulPln: 3200,
    aliases: ["new york", "nowy jork", "nowego jorku", "nyc", "jfk", "usa", "idaho", "chicago", "miami"],
  },
  {
    iata: "LAX",
    city: "Los Angeles",
    country: "USA",
    lat: 33.9416,
    lon: -118.4085,
    region: "NORTH_AMERICA",
    typicalLongHaulPln: 3500,
    aliases: ["los angeles", "kalifornia", "california", "lax"],
  },
  {
    iata: "PUJ",
    city: "Punta Cana",
    country: "Dominikana",
    lat: 18.5674,
    lon: -68.3634,
    region: "NORTH_AMERICA",
    typicalLongHaulPln: 4100,
    aliases: ["dominican", "dominikana", "punta cana", "puj"],
  },
  {
    iata: "GRU",
    city: "São Paulo",
    country: "Brazylia",
    lat: -23.4356,
    lon: -46.4731,
    region: "SOUTH_AMERICA",
    typicalLongHaulPln: 4200,
    aliases: ["brazil", "brazylia", "sao paulo", "são paulo", "rio", "gru"],
  },
  {
    iata: "DXB",
    city: "Dubaj",
    country: "ZEA",
    lat: 25.2532,
    lon: 55.3657,
    region: "MIDDLE_EAST",
    typicalLongHaulPln: 1950,
    aliases: ["dubai", "dubaj", "dubaju", "dxb", "abu dhabi"],
  },
  {
    iata: "SID",
    city: "Sal",
    country: "Rep. Zielonego Przylądka",
    lat: 16.7414,
    lon: -22.9494,
    region: "EUROPE",
    typicalLongHaulPln: 2600,
    aliases: ["cape verde", "zielonego przylądka", "sal", "sid"],
  },
  {
    iata: "MLA",
    city: "Malta",
    country: "Malta",
    lat: 35.8575,
    lon: 14.4775,
    region: "EUROPE",
    typicalLongHaulPln: 980,
    aliases: ["malta", "malcie", "malty", "mla"],
  },
  {
    iata: "FCO",
    city: "Rzym / Włochy",
    country: "Włochy",
    lat: 41.8003,
    lon: 12.2389,
    region: "EUROPE",
    typicalLongHaulPln: 720,
    aliases: ["italy", "włochy", "włoch", "kalabria", "rzym", "mediolan", "fco", "włoska"],
  },
  {
    iata: "FNC",
    city: "Funchal",
    country: "Madera",
    lat: 32.6979,
    lon: -16.7745,
    region: "EUROPE",
    typicalLongHaulPln: 1350,
    aliases: ["madeira", "madera", "maderze", "fnc"],
  },
  {
    iata: "KEF",
    city: "Reykjavik",
    country: "Islandia",
    lat: 63.985,
    lon: -22.6056,
    region: "EUROPE",
    typicalLongHaulPln: 1100,
    aliases: ["iceland", "islandia", "reykjavik", "kef"],
  },
  {
    iata: "RIX",
    city: "Ryga",
    country: "Łotwa",
    lat: 56.9236,
    lon: 23.9711,
    region: "EUROPE",
    typicalLongHaulPln: 550,
    aliases: ["riga", "ryga", "rydze", "rix"],
  },
  {
    iata: "HRG",
    city: "Hurghada",
    country: "Egipt",
    lat: 27.1783,
    lon: 33.7994,
    region: "MIDDLE_EAST",
    typicalLongHaulPln: 1750,
    aliases: ["egypt", "egipt", "egipcie", "hurghada", "hrg"],
  },
  {
    iata: "BJL",
    city: "Bandżul",
    country: "Gambia",
    lat: 13.338,
    lon: -16.6522,
    region: "MIDDLE_EAST",
    typicalLongHaulPln: 3600,
    aliases: ["gambia", "gambii", "banjul", "bjl"],
  },
];

const CURRENCY_RATES_TO_PLN: Record<string, number> = {
  PLN: 1,
  ZL: 1,
  EUR: 4.3,
  USD: 4.05,
  GBP: 5.15,
};

export interface ParsedPrice {
  pricePln: number;
  currency: string;
  originalAmount: number;
}

/**
 * Extract price and convert EUR/USD/GBP/PLN into PLN.
 */
export function parsePriceToPln(text: string): ParsedPrice | null {
  const patterns: Array<{ regex: RegExp; currency: string }> = [
    { regex: /(\d[\d\s]{1,6})\s*(?:PLN|zł)/i, currency: "PLN" },
    { regex: /€\s*(\d[\d,.]{1,6})/i, currency: "EUR" },
    { regex: /(\d[\d,.]{1,6})\s*EUR/i, currency: "EUR" },
    { regex: /\$\s*(\d[\d,.]{1,6})/i, currency: "USD" },
    { regex: /(\d[\d,.]{1,6})\s*USD/i, currency: "USD" },
    { regex: /£\s*(\d[\d,.]{1,6})/i, currency: "GBP" },
  ];

  for (const { regex, currency } of patterns) {
    const match = text.match(regex);
    if (match) {
      const cleaned = match[1].replace(/[\s,]/g, "");
      const amount = Number(cleaned);
      if (Number.isFinite(amount) && amount >= 40 && amount <= 40000) {
        const rate = CURRENCY_RATES_TO_PLN[currency] ?? 1;
        return {
          pricePln: Math.round(amount * rate),
          currency,
          originalAmount: amount,
        };
      }
    }
  }
  return null;
}

export function findAirportByText(
  text: string,
  excludeIata?: string
): AirportCatalogEntry | undefined {
  const lower = text.toLowerCase();
  for (const entry of AIRPORT_CATALOG) {
    if (excludeIata && entry.iata === excludeIata) continue;
    for (const alias of entry.aliases) {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(`(^|[^a-ząćęłńóśźż])${escaped}([^a-ząćęłńóśźż]|$)`, "i");
      if (re.test(lower)) {
        return entry;
      }
    }
  }
  return undefined;
}

const KNOWN_AIRLINES: Array<{ keyword: string; name: string; code: string }> = [
  { keyword: "etihad", name: "Etihad Airways", code: "EY" },
  { keyword: "turkish", name: "Turkish Airlines", code: "TK" },
  { keyword: "qatar", name: "Qatar Airways", code: "QR" },
  { keyword: "lufthansa", name: "Lufthansa", code: "LH" },
  { keyword: "lot", name: "LOT Polish Airlines", code: "LO" },
  { keyword: "wizz", name: "Wizz Air", code: "W6" },
  { keyword: "ryanair", name: "Ryanair", code: "FR" },
  { keyword: "emirates", name: "Emirates", code: "EK" },
  { keyword: "klm", name: "KLM", code: "KL" },
  { keyword: "air france", name: "Air France", code: "AF" },
  { keyword: "ana", name: "ANA", code: "NH" },
  { keyword: "swiss", name: "Swiss", code: "LX" },
  { keyword: "singapore", name: "Singapore Airlines", code: "SQ" },
];

export interface ExtractedFeedDeal {
  origin: AirportCatalogEntry;
  destination: AirportCatalogEntry;
  pricePln: number;
  airline: string;
  airlineCode: string;
  cabin: CabinClass;
}

/**
 * Extract structured flight deal fields from an RSS/HTML deal title + summary.
 */
export function extractFeedDealMetadata(
  title: string,
  description = ""
): ExtractedFeedDeal | null {
  const combined = `${title} ${description}`;
  const price = parsePriceToPln(title) ?? parsePriceToPln(combined);
  if (!price) return null;

  // Reject package holidays/hotels when title explicitly centers on hotel+all-inclusive > 1500 PLN unless it says "loty" / "flights"
  const lower = combined.toLowerCase();
  const mentionsFlight =
    lower.includes("flight") ||
    lower.includes("lot") ||
    lower.includes("airways") ||
    lower.includes("airlines") ||
    lower.includes("charter") ||
    lower.includes("error fare") ||
    lower.includes("business class");

  if (!mentionsFlight && price.pricePln > 1200) {
    return null;
  }

  // Try to split "from X to Y" / "z X do Y"
  const fromToMatch = title.match(
    /(?:from|z)\s+([a-ząćęłńóśźż\s]+?)\s+(?:to|do|na)\s+([a-ząćęłńóśźż\s,&]+)/i
  );

  let origin: AirportCatalogEntry | undefined;
  let destination: AirportCatalogEntry | undefined;

  if (fromToMatch) {
    origin = findAirportByText(fromToMatch[1]);
    destination = findAirportByText(fromToMatch[2], origin?.iata);
  }

  if (!destination) {
    destination = findAirportByText(title);
  }
  if (!origin) {
    origin =
      findAirportByText(combined, destination?.iata) ??
      AIRPORT_CATALOG.find((a) => a.iata === "WAW");
  }

  if (!origin || !destination || origin.iata === destination.iata) {
    return null;
  }

  let cabin: CabinClass = "ECONOMY";
  if (lower.includes("first class")) cabin = "FIRST";
  else if (lower.includes("business class") || lower.includes("klasa biznes"))
    cabin = "BUSINESS";
  else if (lower.includes("premium economy")) cabin = "PREMIUM_ECONOMY";

  const matchedAirline = KNOWN_AIRLINES.find((a) => lower.includes(a.keyword));

  return {
    origin,
    destination,
    pricePln: price.pricePln,
    airline: matchedAirline?.name ?? "Multi-Carrier OTA",
    airlineCode: matchedAirline?.code ?? "LF",
    cabin,
  };
}
