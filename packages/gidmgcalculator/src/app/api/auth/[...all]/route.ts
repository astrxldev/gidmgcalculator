import { accounts, accountsEnabled } from "@/server/accounts";
async function handler(request: Request) {
  if (!accountsEnabled) return new Response(null, { status: 503 });
  return (await accounts()).handler(request);
}
export { handler as GET, handler as POST };
