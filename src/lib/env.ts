import { getRuntimeConfiguration } from "../services/config/runtime.ts";

const config = getRuntimeConfiguration();

export const env = {
  appUrl: config.appUrl,
  emailApiKey: config.emailApiKey,
  emailFromAddress: config.emailFromAddress,
} as const;
