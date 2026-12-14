import { getEnkaUid } from "@/server/enka";
export const runtime = "nodejs";
export async function GET(_request: Request, { params }: { params: Promise<{ uid: string }> }) {
  const { uid } = await params;
  if (!/^\d{9,10}$/.test(uid))
    return Response.json({ code: 400, message: "Invalid UID" }, { status: 400 });
  return getEnkaUid(uid);
}
