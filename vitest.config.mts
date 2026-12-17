import { defineConfig } from "vitest/config";

// Pruebas unitarias de la lógica de src/lib. Las E2E (e2e/) las ejecuta
// Playwright sobre el export estático.
export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
  },
});
