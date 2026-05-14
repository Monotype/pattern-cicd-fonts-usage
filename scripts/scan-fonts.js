import { readdirSync, statSync } from "fs";
import { join, relative, sep } from "path";

/**
 * Minimal, advisory font usage scanner.
 *
 * - Detects common web font file types
 * - Flags potentially risky locations
 * - Emits warnings only (never fails CI)
 *
 * This script is intentionally conservative and illustrative.
 */

const FONT_EXTENSIONS = [".woff", ".woff2", ".ttf", ".otf", ".eot"];
const RISKY_PATH_SEGMENTS = [
  "dist",
  "build",
  "out",
  "public",
  ".next",
  "storybook-static",
  "coverage",
];
const SKIP_DIRS = new Set(["node_modules", ".git"]);

let findings = [];

function toDisplayPath(fromRoot, fullPath) {
  let rel = relative(fromRoot, fullPath);
  if (!rel) rel = ".";
  return rel.split(sep).join("/");
}

function pathSegmentsForRisk(displayPath) {
  return displayPath.split("/").filter(Boolean);
}

function scanDir(dir, root) {
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const stats = statSync(fullPath);

    if (stats.isDirectory()) {
      if (SKIP_DIRS.has(entry)) continue;
      scanDir(fullPath, root);
    } else {
      if (FONT_EXTENSIONS.some((ext) => entry.endsWith(ext))) {
        const displayPath = toDisplayPath(root, fullPath);
        const segments = pathSegmentsForRisk(displayPath);
        const risky = RISKY_PATH_SEGMENTS.some((seg) =>
          segments.includes(seg)
        );

        findings.push({ path: displayPath, risky });
      }
    }
  }
}

const root = process.cwd();

console.log("Scanning font usage...\n");

scanDir(root, root);

if (findings.length === 0) {
  console.log("[OK] No font files detected.");
} else {
  for (const f of findings) {
    if (f.risky) {
      console.warn(
        `[WARN] Font detected in potentially redistributable path: ${f.path}`
      );
    } else {
      console.log(`[INFO] Font detected: ${f.path}`);
    }
  }

  console.log(
    "\nNote: These warnings are advisory only. Review detected locations for license safety."
  );
}

// Always succeed — this is a guardrail, not enforcement
process.exit(0);
