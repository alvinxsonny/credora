import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const FORBIDDEN_EXACT = new Set([
  "plan.md",
  "AGENTS.md",
  "GEMINI.md",
  "CLAUDE.md",
]);

const FORBIDDEN_PREFIXES = ["docs/"];

const SECRET_PATTERNS = [
  {
    name: "Postgres connection string with password",
    regex: /postgres(?:ql)?:\/\/[^:\s]+:[^@\s]+@[^\s"']+/i,
  },
  {
    name: "Google OAuth client secret (GOCSPX-)",
    regex: /GOCSPX-[A-Za-z0-9_-]+/,
  },
];

function main() {
  let trackedOutput = "";
  try {
    trackedOutput = execSync("git ls-files", { encoding: "utf8" });
  } catch (error) {
    console.error("Failed to run git ls-files:", error);
    process.exit(1);
  }

  const trackedFiles = trackedOutput
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const errors = [];

  for (const file of trackedFiles) {
    const base = path.basename(file);

    if (FORBIDDEN_EXACT.has(file) || FORBIDDEN_EXACT.has(base)) {
      errors.push(`Forbidden file tracked in git: ${file}`);
      continue;
    }

    if (FORBIDDEN_PREFIXES.some((prefix) => file.startsWith(prefix))) {
      errors.push(`Forbidden directory file tracked in git: ${file}`);
      continue;
    }

    if (file.endsWith(".notes.md")) {
      errors.push(`Forbidden notes file tracked in git: ${file}`);
      continue;
    }

    if (base.startsWith(".env") && file !== ".env.example") {
      errors.push(`Forbidden env file tracked in git: ${file}`);
      continue;
    }

    if (base.startsWith("sw") && file.startsWith("public/")) {
      errors.push(`Generated service worker file tracked in git: ${file}`);
      continue;
    }

    if (base.startsWith("swe-worker") && file.startsWith("public/")) {
      errors.push(`Generated service worker file tracked in git: ${file}`);
      continue;
    }

    if (!fs.existsSync(file)) continue;
    const stat = fs.statSync(file);
    if (!stat.isFile() || stat.size > 1024 * 1024) continue;

    const content = fs.readFileSync(file, "utf8");
    for (const pattern of SECRET_PATTERNS) {
      if (pattern.regex.test(content)) {
        errors.push(`Potential secret (${pattern.name}) found in ${file}`);
      }
    }
  }

  if (errors.length > 0) {
    console.error("Repository check failed:");
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(`Repository check passed (${trackedFiles.length} tracked files).`);
}

main();
