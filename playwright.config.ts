import { defineConfig, devices } from "@playwright/test";

// Pruebas E2E sobre el export estático (out/), servido como lo hace GitHub Pages.
// Antes hay que construir: pnpm build && pnpm test:e2e
const puerto = 4603;
const base = "/nextjs-github-actions/";

export default defineConfig({
  testDir: "e2e",
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://localhost:${puerto}${base}`,
  },
  webServer: {
    command: `node scripts/servidor-pages.mjs out ${base} ${puerto}`,
    url: `http://localhost:${puerto}${base}`,
    reuseExistingServer: !process.env.CI,
  },
});
