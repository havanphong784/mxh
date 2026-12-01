import "dotenv/config";
import postgres from "@prisma/orm-postgres/runtime";
import type { Contract } from "./contract.js";
import contractJson from "./contract.json" with { type: "json" };

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is required");

export const db = postgres<Contract>({
  contractJson,
  url: databaseUrl,
});

// Option mặc định của db
// connectionTimeoutMillis 20000s
// idleTimeoutMillis: 30000s neu mot connection trong pool k co query nao trong hon 30 giay thi se bi close
