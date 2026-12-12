import { gameData } from "@/server/game-data";
export function GET() {
  return Response.json({ code: 200, data: gameData });
}
