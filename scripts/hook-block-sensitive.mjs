#!/usr/bin/env node
import { readFileSync } from "node:fs";

const raw = readFileSync(0, "utf-8");
let input;
try {
  input = JSON.parse(raw);
} catch {
  process.exit(0);
}

const filePath = input?.tool_input?.file_path ?? "";
const normalized = String(filePath).replace(/\\/g, "/");
const base = normalized.split("/").pop() ?? "";

const isEnvExample = base === ".env.example";
const isDotEnv = /^\.env(\..+)?$/.test(base) && !isEnvExample;
const inSecrets = /(^|\/)secrets\//.test(normalized);
const isProdSuffix = /\.prod\.[^/]+$/i.test(base);
const isProductionConfig = /(^|\/)config\/production\.[^/]+$/i.test(normalized);

const blocked = isDotEnv || inSecrets || isProdSuffix || isProductionConfig;

if (blocked) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason:
          `Refusing ${input.tool_name} on '${filePath}'. ` +
          `This path is off-limits per CLAUDE.md (sensitive file: .env/secrets/production config). ` +
          `If a real production incident requires touching it, ask the user out of band.`,
      },
    }),
  );
}

process.exit(0);
