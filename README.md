# Rezerwacja noclegów (studium przypadku C10)

Repozytorium szkoleniowe do studium przypadku (case) C10 kursu (M2T1). Marketplace wynajmu krótkoterminowego z obiektami w kilku strefach czasowych. Płatności obsługuje operator PayLink (fikcyjny). Pieniądze są pobierane przy rezerwacji, a zwrot to częściowy refund do tej samej płatności.

## Gałęzie

| Gałąź | Co zawiera |
|---|---|
| `main` | Stan przed ticketem BookingCancellation: zasady flexible i strict |
| `final` | Po PR agenta ze studium przypadku: zasady moderate, doprecyzowane granice, zdarzenie `booking.cancelled` |
| `theory-2` | `final` + sprawdzenia, które dodaje theory-2: hooki Claude Code, test akceptacyjny, CODEOWNERS |

## Struktura

```
apps/api            Fastify + Postgres (Drizzle ORM)
  src/cancellation  obliczanie zwrotu i serwis anulowania
  src/payments      klient PayLink
  src/webhooks      obsługa webhooków PayLink
  src/events        publikacja zdarzeń (outbox) dla serwisu powiadomień
  test/integration  testy integracyjne: serwis + Postgres w Testcontainers
  test/stubs        stuby serwisów zewnętrznych
apps/web            React (Vite)
packages/shared     wspólne typy, obsługa czasu (@shared/*)
e2e                 Playwright
tools/paylink-sandbox  lokalny zamiennik sandboxa PayLink
ops/datadog         monitor i dashboard Datadog
```

## Uruchomienie

Potrzebne są Node.js 22+ i Docker.

```bash
npm ci
npm run db:up          # Postgres w docker compose (port: POSTGRES_PORT, domyślnie 5432)
npm run db:migrate
npm run db:seed
npm run dev:paylink    # sandbox PayLink na :4010
npm run dev:api        # API na :3000
npm run dev:web        # web na :5173
```

Jeśli Postgres nie nasłuchuje na 5432, ustaw `DATABASE_URL`, np. `postgres://booking:booking@localhost:5433/booking`.

## Sprawdzenia

| Warstwa | Polecenie | Gdzie działa |
|---|---|---|
| Typowanie | `npm run typecheck` | lokalnie, CI przy każdym PR |
| Linter | `npm run lint` | lokalnie, CI przy każdym PR |
| Unit | `npm run test:unit` | lokalnie, CI przy każdym PR |
| Integracyjne | `npm run test:integration` (wymaga Dockera) | CI przy każdym PR, lokalnie, jeśli masz Dockera |
| e2e | `npm run test:e2e` | co noc na stagingu, lokalnie sam uruchamia sandbox, api i web (Postgres: `npm run db:up`) |

Przed pierwszym lokalnym e2e: `npx playwright install chromium`.

CI: `.github/workflows/pr.yml`. Branch protection dla `main` (ustawiany w GitHub): obowiązkowe sprawdzenia `typecheck`, `lint`, `unit`, `integration` i 1 approve. Nocny e2e (`e2e-nightly.yml`) nie wchodzi do bramki.

Monitoring produkcji: Sentry (nieobsłużone wyjątki API, włącza go zmienna `SENTRY_DSN`) i Datadog (`ops/datadog`).
