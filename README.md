# LootFlight — Flight Glitch & Error Fare Intelligence SaaS

Zaawansowana platforma SaaS do wykrywania błędów cenowych (*Error Fares*), anomalii taryfowych (*Business Glitch*) oraz błyskawicznych spadków cen lotów (*Flash Drops*).

## Główne moduły

- **Warstwa Scrapingu & Adapterów (`src/lib/providers/`)** — jednolity interfejs `FlightProviderAdapter` obsługujący worker Playwright (z rotacją User-Agent, pulą proxy i rate-limitingiem), adaptery API (Amadeus / Kiwi / Skyscanner) oraz deterministyczny `MockGlitchProvider`.
- **Silnik Wykrywania Perełek (`src/lib/glitchEngine.ts`)** — algorytm scoringu `LootScore (0–100)` analizujący odchylenie od 90-dniowej średniej, pomyłki klas taryfowych (Business/First w cenie Economy), czas przesiadek oraz sezonowość.
- **Sniper Alerts (`src/lib/alerts.ts`)** — reguły użytkownika z filtrowaniem po lotniskach wylotu, regionie docelowym, klasie kabiny i progu cenowym.
- **Plany Subskrypcyjne (`src/lib/subscriptions.ts`)** — obsługa poziomów `Free`, `Plus` i `Premium` z opóźnieniem feedu, limitami detali oraz interaktywnym symulatorem w nagłówku.

## Uruchomienie lokalne

```bash
npm install
npm run dev
```

## Testy jednostkowe

```bash
npm test
```
