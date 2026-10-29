# Rezerwacja noclegów

Monorepo w TypeScript:
- apps/api: Node (Fastify), Postgres przez Drizzle ORM
- apps/web — React
- packages/shared: wspólne typy i obsługa czasu (`@shared/*`)
- apps/api/test/: testy integracyjne i akceptacyjne, stuby serwisów zewnętrznych

Kwoty są w jednostkach drobnych (grosze, centy). Data i godzina przyjazdu są zapisane w czasie lokalnym obiektu.

## Sprawdzanie zmian
Lint, typecheck i unit uruchamiają się automatycznie przez hooki.
Integracyjne: npm run test:integration (wymaga Dockera). Jeśli
nie uruchamiają się, napisz o tym w osobnej linii w końcowej
wiadomości, nie tylko w trakcie sesji.
Nie zmieniaj apps/api/test/acceptance/ ani apps/api/test/stubs/. Jeśli test akceptacyjny
wydaje się błędny, zatrzymaj się i wyjaśnij, który warunek ticketu według ciebie
jest sprzeczny z testem.
