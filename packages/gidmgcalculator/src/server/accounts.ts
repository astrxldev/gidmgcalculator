import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "node:util";
import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";

// Next dev runs in the package directory. Keep root credentials server-side.
function developmentDefaults() {
  if (process.env.NODE_ENV !== "development" || process.env.DATABASE_URL) return {};
  const file = resolve(process.cwd(), "../../.env");
  if (!existsSync(file)) return {};
  const { DATABASE_URL, BETTER_AUTH_SECRET } = parseEnv(readFileSync(file, "utf8")) as NodeJS.ProcessEnv;
  return { DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL: "http://localhost:4201" };
}

const defaults = developmentDefaults();
const connectionString = process.env.DATABASE_URL ?? defaults.DATABASE_URL;
const secret = process.env.BETTER_AUTH_SECRET ?? defaults.BETTER_AUTH_SECRET;
const pool = new Pool({
  connectionString,
  connectionTimeoutMillis: 5000,
});
export const db = drizzle(pool);
export const authURL = process.env.BETTER_AUTH_URL ?? defaults.BETTER_AUTH_URL;
export const authOrigins = authURL ? [new URL(authURL).origin] : [];
if (process.env.NODE_ENV === "development" && authURL === "http://localhost:4201") {
  authOrigins.push("http://127.0.0.1:4201");
}
export const accountsEnabled = Boolean(
  connectionString && authURL && secret && secret.length >= 32,
);
async function initialize() {
  const auth = betterAuth({
    database: pool,
    emailAndPassword: { enabled: true, minPasswordLength: 8, maxPasswordLength: 128 },
    baseURL: authURL,
    trustedOrigins: authOrigins,
    secret,
  });
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(631104)`);
    const migrations = await getMigrations(auth.options);
    await migrations.runMigrations();
    await tx.execute(sql`create table if not exists calculator_saves (
 user_id text primary key references "user"(id) on delete cascade,
 revision integer not null, data jsonb not null, backup jsonb)`);
  });
  return auth;
}
let pending: ReturnType<typeof initialize> | undefined;
export function accounts() {
  if (!accountsEnabled) throw Error("Accounts disabled");
  return (pending ??= initialize().catch((error) => {
    pending = undefined;
    throw error;
  }));
}
