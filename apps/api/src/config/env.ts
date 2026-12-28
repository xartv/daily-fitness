import { z } from "zod";
import { dbEnv } from "./db-env";
import { loadEnv } from "./load-env";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  HOST: z.string().default("127.0.0.1"),
  PORT: z.coerce.number().min(1).max(65535).int().default(3000),
  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
    .default("info"),
});

export const env = { ...dbEnv, ...loadEnv(envSchema) };
export const isDev = env.NODE_ENV === "development";
