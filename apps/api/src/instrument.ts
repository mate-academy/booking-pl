// Sentry: nieobsłużone wyjątki API. Bez SENTRY_DSN (lokalnie, w testach) nic się nie włącza.
import * as Sentry from "@sentry/node";
import { config } from "./config";

if (config.sentryDsn) {
  Sentry.init({ dsn: config.sentryDsn, environment: config.environment, tracesSampleRate: 0 });
}

export function captureException(err: unknown): void {
  if (config.sentryDsn) Sentry.captureException(err);
}
