import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000,
});
export const db = drizzle(pool);
const env = process.env;

export const authURL = env.BETTER_AUTH_URL;
export const accountsEnabled = Boolean(
  env.DATABASE_URL && authURL && env.BETTER_AUTH_SECRET && env.BETTER_AUTH_SECRET.length >= 32,
);
async function initialize() {
  const auth = betterAuth({
    database: pool,
    emailAndPassword: { enabled: true, minPasswordLength: 8, maxPasswordLength: 128 },
    baseURL: authURL,
    secret: env.BETTER_AUTH_SECRET,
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
