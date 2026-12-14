import { getEnkaProfile } from "@/server/enka";
export const runtime = "nodejs";
export async function GET(_request: Request, { params }: { params: Promise<{ profile: string }> }) {
  const { profile } = await params;
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(profile))
    return Response.json({ code: 400, message: "Invalid profile" }, { status: 400 });
  return getEnkaProfile(profile);
}
