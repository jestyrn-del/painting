import { chmod, readdir } from "node:fs/promises";
// The demo always uses the same origin for the website and API.
process.env.VITE_API_BASE_URL = "/api";
process.env.GITHUB_ACTIONS = "false";
const { build } = await import("vite");
await build({ base: "/", build: { outDir: "dist", sourcemap: false } });

// The read-only bind mount must also be readable by the nginx worker.
if (process.platform !== "win32") {
  await chmod("dist", 0o755);
  for (const entry of await readdir("dist", { recursive: true, withFileTypes: true })) {
    if (entry.isFile() || entry.isDirectory()) {
      await chmod(entry.parentPath + "/" + entry.name, entry.isDirectory() ? 0o755 : 0o644);
    }
  }
}
