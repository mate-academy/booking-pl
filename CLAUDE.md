# Rezerwacja noclegów

Monorepo w TypeScript:
- apps/api: Node (Fastify), Postgres przez Drizzle ORM
- apps/web — React
- packages/shared: wspólne typy i obsługa czasu (`@shared/*`)
- apps/api/test/: testy integracyjne i stuby serwisów zewnętrznych

Kwoty są w jednostkach drobnych (grosze, centy). Data i godzina przyjazdu są zapisane w czasie lokalnym obiektu.

## Sprawdzanie zmian
Po zmianach w apps/api uruchamiaj npm run typecheck, npm run lint
i npm run test:unit. Testy integracyjne: npm run test:integration
(wymagają uruchomionego Dockera).
