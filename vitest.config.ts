import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

// In CI, run test files in worker threads sized to the runner; local runs keep Vitest defaults.
const ciPool = process.env.CI ? { pool: "threads" as const, maxWorkers: availableParallelism() } : {};

const setupUiSource = fileURLToPath(new URL("./ui/setup/src/", import.meta.url));

export default defineConfig({
  // The setup UI imports itself through the "@/" alias declared in ui/setup/tsconfig.json.
  resolve: { alias: [{ find: /^@\//, replacement: setupUiSource }] },
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    ...ciPool,
    projects: [
      { extends: true, test: { name: "service", exclude: [...configDefaults.exclude, "test/setup-ui/**"] } },
      {
        extends: true,
        test: {
          name: "setup-ui",
          include: ["test/setup-ui/**/*.test.{ts,tsx}"],
          environment: "jsdom",
          setupFiles: ["./test/setup-ui/setup.ts"],
        },
      },
    ],
  },
});
