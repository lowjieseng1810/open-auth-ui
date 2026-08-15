import { defineConfig } from "vitest/config";

export default defineConfig({
  base: process.env.GITHUB_PAGES === "true" ? "/open-auth-ui/" : "/",
  server: { host: "127.0.0.1", port: 5175 },
  test: { environment: "node" },
});
