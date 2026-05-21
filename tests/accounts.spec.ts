import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { buildServer } from "../src/server.js";
import type { FastifyInstance } from "fastify";

const __dirname = dirname(fileURLToPath(import.meta.url));
const seedsPath = join(__dirname, "..", "seeds", "accounts.json");
const seeds = JSON.parse(readFileSync(seedsPath, "utf-8")) as Array<
  Record<string, unknown>
>;

describe("GET /accounts", () => {
  let server: FastifyInstance;

  beforeAll(async () => {
    server = buildServer();
    await server.ready();
  });

  afterAll(async () => {
    await server.close();
  });

  it("returns the seeded accounts", async () => {
    const response = await server.inject({ method: "GET", url: "/accounts" });

    expect(response.statusCode).toBe(200);
    const body = response.json() as Array<Record<string, unknown>>;

    expect(body).toHaveLength(seeds.length);

    for (const account of body) {
      expect(account).toHaveProperty("id");
      expect(account).toHaveProperty("name");
      expect(account).toHaveProperty("industry");
      expect(account).toHaveProperty("contacts");
      expect(Array.isArray(account.contacts)).toBe(true);
    }

    const seedIds = new Set(seeds.map((s) => s.id));
    const responseIds = new Set(body.map((a) => a.id));
    expect(responseIds).toEqual(seedIds);
  });

  it("returns contacts: [] (never null) for an account with no contacts", async () => {
    const response = await server.inject({ method: "GET", url: "/accounts" });
    const body = response.json() as Array<Record<string, unknown>>;

    const cetus = body.find((a) => a.name === "Cetus Agri Co-op");
    expect(cetus).toBeDefined();
    expect(cetus!.contacts).toEqual([]);
    expect(cetus!.contacts).not.toBeNull();
  });

  it("preserves renewalDate: null as JSON null", async () => {
    const response = await server.inject({ method: "GET", url: "/accounts" });
    const body = response.json() as Array<Record<string, unknown>>;

    const cetus = body.find((a) => a.name === "Cetus Agri Co-op");
    expect(cetus).toBeDefined();
    expect(cetus!.renewalDate).toBeNull();
    expect(Object.prototype.hasOwnProperty.call(cetus, "renewalDate")).toBe(true);
  });

  it("does not leak forbidden fields (invoiceAmount, top-level value)", async () => {
    const response = await server.inject({ method: "GET", url: "/accounts" });
    expect(response.body).not.toContain("invoiceAmount");

    const body = response.json() as Array<Record<string, unknown>>;
    for (const account of body) {
      expect(account).not.toHaveProperty("value");
    }
  });

  it("every embedded contact's accountId points back to its parent account", async () => {
    const response = await server.inject({ method: "GET", url: "/accounts" });
    const body = response.json() as Array<{
      id: string;
      contacts: Array<{ id: string; accountId: string }>;
    }>;

    const contactIds = new Set<string>();
    for (const account of body) {
      for (const contact of account.contacts) {
        expect(contact.accountId).toBe(account.id);
        expect(contactIds.has(contact.id)).toBe(false);
        contactIds.add(contact.id);
      }
    }
  });
});

describe("GET /accounts/:id", () => {
  let server: FastifyInstance;

  beforeAll(async () => {
    server = buildServer();
    await server.ready();
  });

  afterAll(async () => {
    await server.close();
  });

  it("returns the matching account with embedded contacts", async () => {
    const seed = seeds[1] as Record<string, unknown>;
    const response = await server.inject({
      method: "GET",
      url: `/accounts/${seed.id as string}`,
    });

    expect(response.statusCode).toBe(200);
    const body = response.json() as Record<string, unknown>;
    expect(body.id).toBe(seed.id);
    expect(body.name).toBe(seed.name);
    expect(body.industry).toBe(seed.industry);
    expect(body.renewalDate).toBe(seed.renewalDate);
    expect(Array.isArray(body.contacts)).toBe(true);
    expect(body.contacts).toEqual(seed.contacts);
  });

  it("returns 404 with a JSON body for an unknown id", async () => {
    const response = await server.inject({
      method: "GET",
      url: "/accounts/00000000-0000-0000-0000-000000000000",
    });

    expect(response.statusCode).toBe(404);
    const body = response.json() as Record<string, unknown>;
    expect(body).toBeTypeOf("object");
    expect(body).not.toBeNull();
  });

  it("does not leak forbidden fields on detail response", async () => {
    const seed = seeds[0] as Record<string, unknown>;
    const response = await server.inject({
      method: "GET",
      url: `/accounts/${seed.id as string}`,
    });

    expect(response.body).not.toContain("invoiceAmount");
    const body = response.json() as Record<string, unknown>;
    expect(body).not.toHaveProperty("value");
  });
});
