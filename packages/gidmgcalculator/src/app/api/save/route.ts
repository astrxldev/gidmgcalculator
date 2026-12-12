import { accounts, accountsEnabled, authURL, db } from "@/server/accounts";
import { check } from "@/cloud/save";
import { sql } from "drizzle-orm";
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
async function session(request: Request) {
  return (await accounts()).api.getSession({ headers: request.headers });
}
export async function GET(request: Request) {
  const user = accountsEnabled ? (await session(request))?.user : null;
  if (!user) return json({ accountsEnabled });
  const backup = new URL(request.url).searchParams.has("backup");
  const { rows } = await db.execute(
    sql`select revision, ${backup ? sql`backup` : sql`data`} as data, backup is not null as recoverable from calculator_saves where user_id=${user.id}`,
  );
  return json({ id: user.id, name: user.name, revision: 0, ...rows[0] });
}
export async function PUT(request: Request) {
  if (!accountsEnabled || request.headers.get("origin") !== new URL(authURL!).origin)
    return json({}, 403);
  const user = (await session(request))?.user;
  if (!user) return json({}, 401);
  const limit = 8 * 1024 * 1024;
  const reader = request.body?.getReader();
  if (!reader) return json({}, 400);
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if ((size += value.length) > limit) {
      await reader.cancel();
      return json({}, 413);
    }
    chunks.push(new Uint8Array(value));
  }
  let input;
  try {
    input = JSON.parse(await new Blob(chunks).text());
    if (input.id !== user.id || !Number.isSafeInteger(input.revision)) return json({}, 409);
    check(input.data);
  } catch {
    return json({}, 400);
  }
  const data = JSON.stringify(input.data);
  const query =
    input.revision === 0
      ? sql`insert into calculator_saves(user_id,revision,data) values(${user.id},1,${data}::jsonb) on conflict do nothing returning revision`
      : sql`update calculator_saves set revision=revision+1, backup=case when ${input.manual === true} or backup is null then data else backup end, data=${data}::jsonb where user_id=${user.id} and revision=${input.revision} returning revision`;
  const { rows } = await db.execute(query);
  return rows.length ? json(rows[0]) : json({}, 409);
}
