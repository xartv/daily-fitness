import { z } from "zod";
import { loadEnv } from "./load-env";

const dbEnvSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
});

export const dbEnv = loadEnv(dbEnvSchema);
