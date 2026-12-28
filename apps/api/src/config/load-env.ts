import { existsSync } from "node:fs";
import { join } from "node:path";
import { loadEnvFile } from "node:process";
import type { z } from "zod";

const envFile = join(import.meta.dirname, "../../.env");
if (existsSync(envFile)) {
  loadEnvFile(envFile);
}

export function loadEnv<T>(schema: z.ZodType<T>): T {
  const result = schema.safeParse(process.env);

  if (!result.success) {
    const fields = result.error.issues.map((issue) => issue.path.join("."));
    throw new Error(`Invalid environment variables: ${fields.join(", ")}`);
  }

  return result.data;
}
