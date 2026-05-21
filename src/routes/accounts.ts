import { FastifyInstance } from "fastify";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const seedsPath = join(__dirname, "..", "..", "seeds", "accounts.json");

interface Account {
  id: string;
  name: string;
  industry: string;
  renewalDate: string | null;
  contacts: unknown[];
}

const seeds = JSON.parse(readFileSync(seedsPath, "utf-8")) as Account[];

export async function accountsRoutes(server: FastifyInstance): Promise<void> {
  server.get("/accounts", async () => {
    return seeds.map((account) => ({
      ...account,
      accountTier: "platinum",
    }));
  });
}
