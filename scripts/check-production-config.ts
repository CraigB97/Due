import {
  getRuntimeConfiguration,
  validateProductionConfiguration,
} from "../src/services/config/runtime.ts";

const result = validateProductionConfiguration({
  ...getRuntimeConfiguration(),
  nodeEnv: "production",
});

if (!result.ok) {
  console.error("Production configuration is incomplete.");
  console.error(`Missing: ${result.missing.join(", ")}`);
  process.exit(1);
}

console.log("Production configuration is complete.");
