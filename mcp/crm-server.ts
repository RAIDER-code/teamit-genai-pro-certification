import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { z } from "zod";

const __dirname = dirname(fileURLToPath(import.meta.url));
const seedsPath = join(__dirname, "..", "seeds", "accounts.json");

interface Contact {
  id: string;
  accountId: string;
  name: string;
  role: string;
  email: string;
}

interface Account {
  id: string;
  name: string;
  industry: string;
  renewalDate: string | null;
  contacts: Contact[];
}

const FORBIDDEN_FIELDS = ["invoiceAmount", "value"] as const;

function stripForbidden(row: Record<string, unknown>): Record<string, unknown> {
  const clone: Record<string, unknown> = { ...row };
  for (const field of FORBIDDEN_FIELDS) {
    if (field in clone) {
      delete clone[field];
    }
  }
  return clone;
}

function loadAccounts(): Account[] {
  const raw = JSON.parse(readFileSync(seedsPath, "utf-8")) as Account[];
  return raw.map((account) => {
    const stripped = stripForbidden(
      account as unknown as Record<string, unknown>,
    ) as unknown as Account;
    return {
      ...stripped,
      contacts: account.contacts.map(
        (c) =>
          stripForbidden(
            c as unknown as Record<string, unknown>,
          ) as unknown as Contact,
      ),
    };
  });
}

const server = new McpServer({ name: "crm", version: "0.1.0" });

server.registerTool(
  "list_accounts",
  {
    title: "List CRM Accounts",
    description:
      "Return the seeded CRM accounts (id, name, industry, renewalDate, embedded contacts). Read-only; no input arguments. Mirrors GET /accounts.",
    inputSchema: {},
    annotations: { readOnlyHint: true, idempotentHint: true },
  },
  async () => {
    const accounts = loadAccounts();
    return {
      content: [{ type: "text", text: JSON.stringify(accounts, null, 2) }],
    };
  },
);

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  process.stderr.write(`crm-server failed: ${String(err)}\n`);
  process.exit(1);
});
