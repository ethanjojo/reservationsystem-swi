import { defineConfig } from "vitest/config";
// C04 measurements run separately from the integration suite: they share the test DB and the outbox dispatcher
// in the integration tests is global, so running both in parallel would let it deliver this suite's confirmations.
export default defineConfig({ test: { include: ["quality/**/*.measure.ts"] } });
