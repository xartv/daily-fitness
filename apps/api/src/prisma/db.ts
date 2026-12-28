import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "./contract.d.js";
import contractJson from "./contract.json" with { type: "json" };
import { dbEnv } from "../config/db-env.js";

const contract = contractFromJson<Contract>(contractJson);

export function createClient(url = dbEnv.DATABASE_URL) {
  return postgres({
    contract,
    url,
  });
}
