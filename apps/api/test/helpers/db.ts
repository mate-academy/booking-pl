import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { Pool } from "pg";
import { createDb, type Db } from "@api/db";
import { runMigrations } from "@api/db/migrate";

export type TestDb = { db: Db; stop: () => Promise<void> };

/** Osobny Postgres w kontenerze dla każdego pliku testowego. Wymaga uruchomionego Dockera. */
export async function startTestDb(): Promise<TestDb> {
  const container: StartedPostgreSqlContainer = await new PostgreSqlContainer("postgres:17-alpine").start();
  const pool = new Pool({ connectionString: container.getConnectionUri() });
  await runMigrations(pool);
  return {
    db: createDb(pool),
    stop: async () => {
      await pool.end();
      await container.stop();
    },
  };
}
