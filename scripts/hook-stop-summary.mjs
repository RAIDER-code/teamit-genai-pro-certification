#!/usr/bin/env node
import { execSync } from "node:child_process";

function run(cmd) {
  try {
    return execSync(cmd, { encoding: "utf-8", stdio: ["ignore", "pipe", "ignore"] }).trimEnd();
  } catch {
    return "";
  }
}

const status = run("git status --short");
const recentCommits = run('git log --oneline -5');
const unstaged = run("git diff");
const staged = run("git diff --cached");

const markerRe = /\b(TODO|FIXME|XXX)\b/;
const addedMarkers = [];
for (const block of [unstaged, staged]) {
  let currentFile = "";
  for (const line of block.split("\n")) {
    const fileMatch = line.match(/^\+\+\+ b\/(.+)$/);
    if (fileMatch) {
      currentFile = fileMatch[1];
      continue;
    }
    if (line.startsWith("+") && !line.startsWith("+++") && markerRe.test(line)) {
      addedMarkers.push(`${currentFile}: ${line.slice(1).trim()}`);
    }
  }
}

const parts = ["## Session summary"];
parts.push("", "### Changed files (uncommitted)");
parts.push(status || "(working tree clean)");
parts.push("", "### Recent commits");
parts.push(recentCommits || "(no commits)");
parts.push("", "### Unresolved risks (TODO/FIXME/XXX added in working tree)");
parts.push(addedMarkers.length ? addedMarkers.map((m) => `- ${m}`).join("\n") : "(none)");

process.stdout.write(JSON.stringify({ systemMessage: parts.join("\n") }));
