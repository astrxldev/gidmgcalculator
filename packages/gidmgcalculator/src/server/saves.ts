import { sql } from "drizzle-orm";
import { db } from "./accounts";
import type { SaveInput } from "./save-input";

export async function loadSave(userId: string, backup: boolean) {
  const { rows } = await db.execute(sql`
    select revision, ${backup ? sql`backup` : sql`data`} as data, backup is not null as recoverable
    from calculator_saves where user_id = ${userId}
  `);
  return rows[0];
}

export async function writeSave(userId: string, input: SaveInput) {
  const data = JSON.stringify(input.data);
  const query = input.revision === 0
    ? sql`
        insert into calculator_saves(user_id, revision, data)
        values (${userId}, 1, ${data}::jsonb)
        on conflict do nothing returning revision
      `
    : sql`
        update calculator_saves
        set revision = revision + 1,
            backup = case when ${input.manual} or backup is null then data else backup end,
            data = ${data}::jsonb
        where user_id = ${userId} and revision = ${input.revision}
        returning revision
      `;
  const { rows } = await db.execute(query);
  return rows[0];
}
