import { readdirSync, statSync } from "fs";
import { join } from "path";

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
const RISKY_PATH_SEGMENTS = ["dist", "build", "out", "public"];

let findings = [];

function scanDir(dir, root = dir) {
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const stats = statSync(fullPath);

    if (stats.isDirectory()) {
      scanDir(fullPath, root);
    } else {
      if (FONT_EXTENSIONS.some(ext => entry.endsWith(ext))) {
        const relativePath = fullPath.replace(root, ".");
        const risky = RISKY_PATH_SEGMENTS.some(seg =>
          relativePath.split("/").includes(seg)
        );

        findings.push({ path: relativePath, risky });
      }
    }
  }
}

console.log("Scanning font usage...\n");

scanDir(process.cwd());

if (findings.length === 0) {
  console.log("✓ No font files detected.");
} else {
  for (const f of findings) {
    if (f.risky) {
      console.warn(`⚠️  Font detected in potentially redistributable path: ${f.path}`);
    } else {
      console.log(`ℹ️  Font detected: ${f.path}`);
    }
  }

  console.log(
    "\nNote: These warnings are advisory only. Review detected locations for license safety."
  );
}

// Always succeed — this is a guardrail, not enforcement
process.exit(0);
