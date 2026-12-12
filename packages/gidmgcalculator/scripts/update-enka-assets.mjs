import { EnkaClient } from "enka-network-api";
import path from "node:path";
const client = new EnkaClient({
  cacheDirectory: process.env.ENKA_CACHE_DIRECTORY || path.resolve(".cache/enka"),
  userAgent: "GI-Calculator",
});
await client.cachedAssetsManager.cacheDirectorySetup();
await client.cachedAssetsManager.updateContents();
console.log("Enka assets updated. Restart the application to load the new assets.");
