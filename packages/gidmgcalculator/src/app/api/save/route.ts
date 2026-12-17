import { accounts, accountsEnabled, authOrigins } from "@/server/accounts";
import { readSave } from "@/server/save-input";
import { loadSave, writeSave } from "@/server/saves";

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
async function session(request: Request) {
  return (await accounts()).api.getSession({ headers: request.headers });
}
export async function GET(request: Request) {
  const user = accountsEnabled ? (await session(request))?.user : null;
  if (!user) return json({ accountsEnabled });
  const backup = new URL(request.url).searchParams.has("backup");
  const save = await loadSave(user.id, backup);
  return json({ id: user.id, name: user.name, revision: 0, ...save });
}
export async function PUT(request: Request) {
  if (!accountsEnabled || !authOrigins.includes(request.headers.get("origin") ?? ""))
    return json({}, 403);
  const user = (await session(request))?.user;
  if (!user) return json({}, 401);
  const input = await readSave(request, user.id);
  if (typeof input === "number") return json({}, input);
  const result = await writeSave(user.id, input);
  return result ? json(result) : json({}, 409);
}
