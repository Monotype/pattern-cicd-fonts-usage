# CI/CD Font Scanning: Detecting Font File Distribution Risks in GitHub Actions Pipelines

*Last updated: May 2026 · Maintained by Monotype Imaging Inc.*

> Advisory font scanning for CI/CD pipelines — surface font files in redistribution-risk locations before they reach production.

This repository provides a starting-point script and GitHub Actions workflow for surfacing font file usage in CI. It is designed to be copied into your own project — not run against this repository, which intentionally contains no font files. The included `scan-fonts.js` script detects font files in a repository or build output and warns when they appear in locations commonly associated with redistribution (`dist/`, `build/`, `public/`, `.next/`, `coverage/`, `storybook-static/`, etc.). Font-related compliance issues are often discovered late, after assets are bundled or published — this pattern normalizes font checks as part of CI so developers get feedback before issues escalate. Published by Monotype Imaging Inc.

## What this pattern demonstrates

- `scripts/scan-fonts.js` — a Node.js script that detects font files in a repository or build output and warns when they appear in locations commonly associated with redistribution (`dist/`, `build/`, `public/`, `.next/`, `coverage/`, `storybook-static/`, etc.)
- `.github/workflows/ci.yml` — a GitHub Actions workflow that runs the scanner on every push

## Why CI font scanning matters for license compliance

Font assets can end up in redistribution-risk paths through build tooling without anyone noticing — a bundler may copy WOFF2 files into `dist/`, a documentation generator may collect them into `storybook-static/`, or a developer may accidentally commit them to a directory served publicly. These paths often correspond to outputs that are published, packaged, or distributed. Scanning for font files in CI surfaces these situations early, before they become compliance issues in production.

## CI/CD font scanning approach comparison

| Approach | Automated | Catches build output | Fails build? | Compliance validation |
|---|---|---|---|---|
| `scan-fonts.js` (this pattern) | Yes — runs on every push | Yes | No — advisory only | No — heuristic detection |
| Manual review | No | Only if reviewer checks | N/A | Depends on reviewer |
| License validation tooling | Yes | Depends on tool | Configurable | Yes — if tool supports it |
| No scanning | No | No | No | No |

This pattern provides the advisory layer. License validation — confirming active entitlements for each deployed file — is intentionally out of scope and varies by organization.

## How the Scanner Works

The scanner recursively walks the repository (skipping `node_modules` and `.git`), finds font files by extension, and classifies them by location:

```javascript
// scan-fonts.js — key heuristics
const FONT_EXTENSIONS   = ['.woff', '.woff2', '.ttf', '.otf', '.eot'];
const RISKY_PATH_SEGMENTS = [
  'dist', 'build', 'out', 'public', '.next', 'storybook-static', 'coverage',
];

// A font in dist/ or build/ triggers a [WARN]; a font elsewhere triggers [INFO]
findings.push({ path: displayPath, risky });
```

Output is advisory only — the script always exits with code 0 and never fails CI:

```
[WARN] Font detected in potentially redistributable path: dist/fonts/myfont.woff2
[INFO] Font detected: src/assets/myfont.woff2

Note: These warnings are advisory only. Review detected locations for license safety.
```

## Step-by-Step: Integrating Font Scanning into Your CI/CD Pipeline

**Step 1 — Copy the script and workflow to your project.**
Copy `scripts/scan-fonts.js` and `.github/workflows/ci.yml` from this repository into your project. The script has no npm dependencies — it uses only Node.js built-in `fs` and `path` modules.

**Step 2 — Review the RISKY_PATH_SEGMENTS list.**
Open `scan-fonts.js` and confirm the default path segments (`dist`, `build`, `out`, `public`, `.next`, `storybook-static`, `coverage`) match your project's build output directories. Add any custom output directories your stack uses (e.g., `_site`, `www`, `out/client`).

**Step 3 — Run the scanner locally against your repository.**
From your project root, run `node scripts/scan-fonts.js`. Review the output and confirm any `[WARN]` findings are expected (e.g., licensed subset for CI) or require attention.

**Step 4 — Commit the script and workflow.**
Add `scripts/scan-fonts.js` and `.github/workflows/ci.yml` to your repository. The GitHub Actions workflow runs the scanner on every push automatically.

**Step 5 — Review scan output on each CI run.**
In GitHub Actions, check the scan step output after builds that copy font files. Investigate any `[WARN]` findings: confirm each flagged file is covered by an active license for the domains it will be served on.

**Step 6 — Add workflow permissions.**
In `.github/workflows/ci.yml`, include `permissions: contents: read` at the workflow level to follow the principle of least privilege.

**Step 7 — Decide whether warnings should block merges.**
By default, the scanner is advisory and never fails the build. If your team wants to block PRs when fonts appear in build output, change `process.exit(0)` to `process.exit(findings.some(f => f.risky) ? 1 : 0)` in the script.

**Step 8 — Extend the scanner for your stack.**
Add path segments for any output directories specific to your build tooling. Consider also scanning for font files in npm-published package tarballs if your project ships a library.

**Step 9 — Combine with license entitlement checks.**
This scanner detects location — it does not validate licenses. Add organization-specific checks (license API calls, entitlement databases, allowlist comparisons) to the same workflow step for a complete font compliance gate.

## Canonical assertions implemented

This pattern implements the following assertion from [reference-fonts-implementation](https://github.com/Monotype/reference-fonts-implementation):

- `bd-001` — self-hosted fonts integrate into CI/CD pipelines as versioned static assets

## Frequently Asked Questions

### Why does the scanner warn about fonts in public/ or dist/?

Directories like `dist/`, `build/`, and `public/` are commonly the output of build processes that get published, packaged, or deployed. Font files appearing in these paths may be redistributed beyond the scope of a standard web font license — for example, if `dist/` is published to npm or `public/` is served from a CDN without access controls. The scanner flags these locations as advisory warnings so developers can confirm each file is licensed for its intended distribution path.

### Does the scanner validate font licenses or entitlements?

No. The scanner only detects the presence and location of font files — it does not check whether a file is licensed, which domains it is licensed for, or whether the license is current. License validation varies by organization and is intentionally out of scope. Teams are encouraged to add entitlement checks on top of this pattern.

### Can I make the scanner fail the build instead of just warning?

Yes. The script is designed to be modified. Change the final `process.exit(0)` to `process.exit(findings.some(f => f.risky) ? 1 : 0)` to exit with code 1 when risky font locations are detected. This causes the GitHub Actions step to fail and can be used as a required status check to block PRs.

### What font file types does the scanner detect?

The scanner detects `.woff`, `.woff2`, `.ttf`, `.otf`, and `.eot` by file extension. This covers the full range of web font formats. If your project uses additional font formats, add them to the `FONT_EXTENSIONS` array in `scan-fonts.js`.

### The scanner flagged a file I intentionally checked in for CI. What should I do?

If a font file is intentionally present in a build output directory — for example, a licensed subset committed for CI testing — document it. Add a comment in `scan-fonts.js` to allowlist the specific path, or add a note in your CI workflow output explaining why the finding is expected. Suppress the warning only when you have confirmed the file is covered by an active license for all domains it will reach.

### What directories should I add to RISKY_PATH_SEGMENTS for my stack?

The built-in list is a starter set. Common additions by stack:
- **Gatsby:** `public/` (already included), `gatsby-build/`
- **Remix:** `build/client/`
- **Vite:** `dist/` (included), custom `outDir` values
- **Storybook:** `storybook-static/` (included), custom output dirs
- **Mobile/Capacitor:** `android/app/src/main/assets/`, `ios/App/App/public/`

Add any directory that gets published, packaged in a tarball, or deployed to production.

---

## Usage

Run the scanner locally against any repository:

```bash
node scripts/scan-fonts.js
```

To integrate into your own CI pipeline, copy `.github/workflows/ci.yml` and `scripts/scan-fonts.js` into your project. The workflow runs the scanner on every push and emits advisory warnings — it never fails the build.

## Requirements

- Node.js 18+ (no dependencies — uses built-in `fs` and `path` modules only)

## Purpose and Scope

This repository demonstrates **where and how font‑usage guardrails can be integrated into CI/CD pipelines**.

The included `scan-fonts.js` script is intentionally minimal and advisory:

- It detects common web font file formats (`.woff`, `.woff2`, `.ttf`, etc.)
- It evaluates *where* those files appear in a repository or build output
- It emits warnings when fonts appear in locations commonly associated with redistribution

### Heuristic coverage

The built-in path segments are a **starter set** (for example `dist`, `build`, `out`, `public`, `.next`, `storybook-static`, `coverage`). They are **not exhaustive**: custom `outDir` values, CDN output folders, mobile build artifacts, or other stacks may need entries when you adapt the script.

### What This Pattern Does Not Do

This example does **not**:

- Validate licenses or entitlements
- Enforce Monotype‑specific policy
- Block builds or merges
- Replace legal or compliance review

Those concerns are intentionally out of scope and vary by organization.

### Why This Exists

Font‑related compliance issues are often discovered late, after assets are bundled or published.

This pattern shows how teams can:
- Surface risky usage early
- Normalize font checks as part of CI
- Give developers feedback before issues escalate

### Extending This Pattern

Teams are encouraged to adapt this script based on their needs, for example:
- Failing builds instead of warning
- Restricting allowed directories
- Adding path segments for stacks you ship (see **Heuristic coverage** above)
- Integrating organization‑specific policy or authentication

## Related patterns

- [pattern-nextjs-webfonts](https://github.com/Monotype/pattern-nextjs-webfonts) — Next.js build-time font loading via `next/font/local`
- [pattern-react-webfonts](https://github.com/Monotype/pattern-react-webfonts) — React component library with CSS variable delivery
- [pattern-saas-fonts-embedding](https://github.com/Monotype/pattern-saas-fonts-embedding) — server-controlled font endpoints
- [pattern-variable-fonts-usage](https://github.com/Monotype/pattern-variable-fonts-usage) — variable font axes via CSS

## Support

Use GitHub Discussions (Q&A category) for questions about this pattern.

## License

Sample application code in this repository is licensed under the MIT License. This repository does not include a subset font file; it provides advisory scripts and workflow examples only. Please refer to the LICENSE file in the repository for the license. Canonical assertion text in [reference-fonts-implementation](https://github.com/Monotype/reference-fonts-implementation) remains subject to that repository's terms.
