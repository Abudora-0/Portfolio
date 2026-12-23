#!/usr/bin/env node
/**
 * Guards against any AI attribution landing in tracked files or in commit
 * history. This is a personal portfolio and none of it is AI-authored in the
 * sense a reader would care about, so nothing in the repo should say otherwise.
 */

import { readFile, readdir } from "node:fs/promises";
import { join, relative, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

const BANNED_PATTERNS = [
  { re: /claude/i, label: "claude" },
  { re: /anthropic/i, label: "anthropic" },
  { re: /co-authored-by/i, label: "co-authored-by" },
];

const SKIP_DIRS = new Set([
  "node_modules", ".git", ".next", ".output", "dist", "build",
  "out", "coverage", "playwright-report", "test-results", ".vercel", ".netlify", ".archive",
]);

const CHECK_EXT = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs",
  ".css", ".scss", ".html", ".svg",
  ".json", ".jsonc", ".md", ".mdx", ".yml", ".yaml", ".txt",
]);

const ALLOWLIST = new Set([
  join("package-lock.json"),
  join("scripts", "check-clean.mjs"),
  // Carries the literal grep pattern for this same guard, not an attribution.
  join(".github", "workflows", "ci.yml"),
]);

async function walk(dir, out = []) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      await walk(full, out);
    } else if (entry.isFile() && CHECK_EXT.has(extname(entry.name))) {
      out.push(full);
    }
  }
  return out;
}

function scanText(text) {
  const hits = [];
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    for (const { re, label } of BANNED_PATTERNS) {
      if (re.test(lines[i])) hits.push({ line: i + 1, label, text: lines[i].trim() });
    }
  }
  return hits;
}

async function checkTree() {
  const files = await walk(ROOT);
  let failures = 0;
  for (const file of files) {
    const rel = relative(ROOT, file);
    if (ALLOWLIST.has(rel)) continue;
    const text = await readFile(file, "utf8");
    const hits = scanText(text);
    for (const hit of hits) {
      const loc = `${rel.split(sep).join("/")}:${hit.line}`;
      console.error(`\x1b[31m${loc}\x1b[0m  AI attribution (${hit.label}) found in tracked file.`);
      console.error(`    ${hit.text}`);
      failures++;
    }
  }
  return failures;
}

function checkHistory() {
  let log;
  try {
    log = execFileSync("git", ["log", "--format=%an%n%ae%n%B"], { cwd: ROOT, encoding: "utf8" });
  } catch {
    return 0; // no git history yet, nothing to check
  }
  let failures = 0;
  for (const { re, label } of BANNED_PATTERNS) {
    if (re.test(log)) {
      console.error(`\x1b[31mFAIL\x1b[0m  AI attribution (${label}) found in git commit history.`);
      failures++;
    }
  }
  return failures;
}

async function main() {
  const treeFailures = await checkTree();
  const historyFailures = checkHistory();
  const total = treeFailures + historyFailures;

  if (total > 0) {
    console.error("");
    console.error(`\x1b[31mFAIL\x1b[0m  ${total} AI attribution reference(s) found.`);
    process.exit(1);
  }

  console.log("\x1b[32mOK\x1b[0m  no AI attribution in tracked files or commit history.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
