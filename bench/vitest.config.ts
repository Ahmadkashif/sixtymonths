import { resolve } from "node:path";
import { defineConfig } from "vitest/config";
export default defineConfig({ resolve: { alias: { "@config": resolve("product.config.ts"), "@": resolve("src") } }, test: { include: ["bench/**/*.test.ts"] } });
