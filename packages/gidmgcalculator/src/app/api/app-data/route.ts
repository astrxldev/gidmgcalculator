import { createHash } from "node:crypto";
import { gameData } from "@/server/game-data";

// Beta patches can change the payload without changing the dataset version.
const body = JSON.stringify({ code: 200, data: gameData });
const tag = '"' + createHash("sha256").update(body).digest("base64url") + '"';
const headers = {
  "Cache-Control": "public, no-cache",
  "Content-Type": "application/json; charset=utf-8",
  ETag: "W/" + tag,
};

export function GET(request: Request) {
  const candidates = request.headers.get("If-None-Match")?.split(",");
  if (
    candidates?.some((value) => {
      const candidate = value.trim();
      return candidate === "*" || candidate.replace(/^W\//, "") === tag;
    })
  )
    return new Response(null, { status: 304, headers });
  return new Response(body, { headers });
}
