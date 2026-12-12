import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { githubPagesSpa } from "@sctg/vite-plugin-github-pages-spa";
import svgr from "vite-plugin-svgr";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "API_");
  return {
    server: { proxy: { "/api": env.API_TARGET || "http://127.0.0.1:5080" } },
    base: process.env.GITHUB_ACTIONS === "true" ? "/painting/" : "/",

    plugins: [react(), githubPagesSpa(), svgr()],
  };
});
