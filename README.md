# CI/CD Font Scanning: Detecting Font File Distribution Risks in GitHub Actions Pipelines

*Last updated: May 2026 · Tested with Node.js 20 LTS and GitHub Actions `ubuntu-latest`*

Font scanning in CI/CD is the practice of automatically detecting web font files — such as `.woff2`, `.woff`, and `.ttf` — inside build outputs and flagging them before they are published or redistributed. **Maintained by [Monotype Imaging Inc.](https://www.monotype.com)**, this repository provides a ready-to-use Node.js script (`scripts/scan-fonts.js`) and a [GitHub Actions](https://docs.github.com/en/actions) workflow template that teams copy into any project to surface font-related compliance risks early in the development cycle. The scanner runs on every push, inspects directories commonly associated with redistribution (`dist/`, `build/`, `public/`, `.next/`, and others), and emits advisory warnings without blocking the build by default. Web fonts are declared in CSS via [`@font-face`](https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face) (MDN); the scanner detects those binary files using extensions aligned with [W3C CSS Fonts Level 4](https://www.w3.org/TR/css-fonts-4/) — it does not read font metadata or validate licenses. It requires [Node.js 18+](https://nodejs.org/en/about/releases/) and has zero external npm dependencies.

Font-related compliance issues are often discovered late, after assets are bundled or published; this pattern normalizes font checks as part of CI so developers get feedback before issues escalate. Authoritative context: [reference-fonts-implementation](https://github.com/Monotype/reference-fonts-implementation) and [bd-001](https://github.com/Monotype/reference-fonts-implementation/blob/main/canonical-assertions/build-and-delivery.md#self-hosted-fonts-integrate-into-cicd-pipelines-as-versioned-static-assets).

## What does this CI/CD font scanner detect and report?

- `scripts/scan-fonts.js` — a Node.js script that detects font files in a repository or build output and warns when they appear in locations commonly associated with redistribution (`dist/`, `build/`, `public/`, `.next/`, `coverage/`, `storybook-static/`, etc.)
- `.github/workflows/ci.yml` — a GitHub Actions workflow that runs the scanner on every push and pull request

This repository is designed to be **copied into your own project** — not run against this repo, which intentionally contains no font files.

## Why does font scanning in CI/CD matter for web font license compliance?

Font assets can end up in redistribution-risk paths through build tooling without anyone noticing — a bundler may copy WOFF2 files into `dist/`, a documentation generator may collect them into `storybook-static/`, or a developer may accidentally commit them to a directory served publicly. These paths often correspond to outputs that are published, packaged, or distributed. Scanning for font files in CI surfaces these situations early, before they become compliance issues in production.

## When should you use CI font scanning instead of other approaches?

| Approach | Detects font files in build output | Runs automatically in CI | Requires font metadata access | Blocks builds by default | Best for |
|---|---|---|---|---|---|
| This pattern (`scan-fonts.js`) | Yes | Yes (GitHub Actions) | No | No (advisory) | Teams that want early, zero-dependency font visibility in any Node.js project |
| CSS lint rules (e.g. Stylelint) | No (checks source CSS only) | Yes | No | Yes | Enforcing `@font-face` declaration style in source code |
| Manual audit | Yes (if done) | No | Sometimes | No | One-time compliance reviews; not suitable for continuous delivery |
| Third-party SCA / SBOM tools | Yes | Yes | Yes (license data) | Yes | Enterprises with formal software composition analysis requirements |
| Monotype SaaS font endpoints | N/A (fonts never land in repo) | N/A | Yes (server-side) | N/A | Projects where fonts are served dynamically from an authenticated endpoint — see [pattern-saas-fonts-embedding](https://github.com/Monotype/pattern-saas-fonts-embedding) |

Use this pattern when you need a lightweight, dependency-free first line of defense. Combine it with SCA tooling or server-side font delivery for full coverage.

## How does the scan-fonts.js scanner work?

The scanner recursively walks the repository (skipping `node_modules` and `.git`), finds font files by extension, and classifies them by location:

```javascript
// scan-fonts.js — key heuristics
const FONT_EXTENSIONS = ['.woff', '.woff2', '.ttf', '.otf', '.eot'];
const RISKY_PATH_SEGMENTS = [
  'dist', 'build', 'out', 'public', '.next', 'storybook-static', 'coverage',
];

// A font in dist/ or build/ triggers a [WARN]; a font elsewhere triggers [INFO]
findings.push({ path: displayPath, risky });
```

Output is advisory only — the script always exits with code `0` and never fails CI unless you change that behavior (Step 8 below):

```
[WARN] Font detected in potentially redistributable path: dist/fonts/myfont.woff2
[INFO] Font detected: src/assets/myfont.woff2

Note: These warnings are advisory only. Review detected locations for license safety.
```

## Frequently asked questions about font CI/CD integration

### How do I detect web font files in a CI/CD build output?

Use the `scripts/scan-fonts.js` script in this repository. It recursively walks your repository or build directory, identifies files with font extensions (`.woff2`, `.woff`, `.ttf`, `.otf`, `.eot`), and emits a warning when those files appear in directories commonly associated with redistribution such as `dist/`, `build/`, or `public/`. Run it with `node scripts/scan-fonts.js` as part of any Node.js-compatible CI job. No additional dependencies are required.

### Will the font scanner fail my build if it finds a font file?

No — by default, the scanner is advisory only. It prints warnings to standard output but always exits with code `0`, so it never blocks a push, pull request merge, or deployment. If your team wants to enforce a hard failure, you can modify `scan-fonts.js` to call `process.exit(1)` when flagged fonts are found, or add a conditional step in your GitHub Actions workflow YAML (see Step 8).

### What font file formats does the scanner detect?

The scanner detects the most common web font formats: `.woff2` (the modern compressed format recommended by [MDN](https://developer.mozilla.org/en-US/docs/Web/Guide/WOFF) and [W3C CSS Fonts Level 4](https://www.w3.org/TR/css-fonts-4/)), `.woff`, `.ttf` (TrueType), `.otf` (OpenType), and `.eot` (legacy Internet Explorer format). The list is defined as the `FONT_EXTENSIONS` array in `scan-fonts.js` and can be extended to include proprietary or platform-specific formats.

### How do I integrate font scanning into a GitHub Actions workflow?

Copy `.github/workflows/ci.yml` from this repository into your project's `.github/workflows/` directory. The workflow triggers on `push` and `pull_request` events, checks out the repository with [`actions/checkout`](https://github.com/actions/checkout), runs `node scripts/scan-fonts.js`, and surfaces any advisory output in the Actions run log. No secrets or elevated permissions are required beyond `contents: read` (see Step 4).

### What directories does the font scanner check by default?

The scanner flags font files found inside `dist/`, `build/`, `out/`, `public/`, `.next/`, `storybook-static/`, and `coverage/`. These directories are heuristically associated with build artifacts that may be published or redistributed. The list is a **starter set** — teams using custom `outDir` values, CDN staging folders, or mobile build targets should add those paths when adapting the script (see Step 6).

### Does this pattern check font licenses or enforce Monotype font usage policy?

No. The scanner detects the presence and location of font files; it does not read font metadata, validate license entitlements, or enforce any organization-specific policy. License validation and compliance review are intentionally out of scope and should be handled through separate legal, procurement, or DRM processes appropriate to your organization.

---

## How to add font scanning to your CI/CD pipeline

The following nine steps integrate this pattern into an existing project. The workflow runs on every push and requires only Node.js 18+.

**Step 1 — Clone or download the two key files from this repository.**  
You only need `scripts/scan-fonts.js` and `.github/workflows/ci.yml`. Copy both into the matching paths inside your own project. The scanner has no npm dependencies — it uses only the Node.js built-in `fs` and `path` modules.

```bash
mkdir -p scripts .github/workflows
curl -sSL https://raw.githubusercontent.com/Monotype/pattern-cicd-fonts-usage/main/scripts/scan-fonts.js \
  -o scripts/scan-fonts.js
curl -sSL https://raw.githubusercontent.com/Monotype/pattern-cicd-fonts-usage/main/.github/workflows/ci.yml \
  -o .github/workflows/ci.yml
```

**Step 2 — Place the script at `scripts/scan-fonts.js` in your project root.**  
The script scans from `process.cwd()` — the directory you run `node scripts/scan-fonts.js` from (typically your repository root in CI). If your monorepo needs a narrower scan root, change the `root` constant at the bottom of the script (add `resolve` to the existing `path` import if needed):

```javascript
// Bottom of scan-fonts.js — default:
const root = process.cwd();
scanDir(root, root);

// Monorepo example: scan one package subtree instead of the whole repo
// const root = resolve(process.cwd(), "packages/web-app");
// scanDir(root, root);
```

**Step 3 — Run the scanner locally to establish a baseline.**  
From your project root, walk the repository tree and review any detected font files before committing the workflow:

```bash
node scripts/scan-fonts.js
```

This command exits with code `0` regardless of findings, so it is safe to add to any CI pipeline without risking a broken build. Output is written to standard output and appears in your GitHub Actions run log under the job step that invokes it. Confirm the output matches your expectations — investigate any `[WARN]` lines for paths that will be published or packaged.

**Step 4 — Commit `.github/workflows/ci.yml` to enable the GitHub Actions job.**  
The following workflow runs the font scanner on every push and pull request. Paste this file into `.github/workflows/ci.yml` (or rename to `font-scan.yml`) in your project:

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  font-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6

      - uses: actions/setup-node@v6
        with:
          node-version: "20"

      - name: Scan fonts
        run: node scripts/scan-fonts.js
```

No repository secrets or elevated permissions are required; `permissions: contents: read` follows the principle of least privilege. See [GitHub Actions documentation](https://docs.github.com/en/actions) and [`actions/checkout`](https://github.com/actions/checkout) for workflow syntax. The job passes (exit code `0`) unless you change scanner behavior in Step 8.

**Step 5 — Review the Actions run log after your first push.**  
Navigate to the **Actions** tab in your GitHub repository. Open the `font-scan` job and inspect its output. Warnings appear as plain-text lines identifying the font file path and the flagged directory segment. No output means no font files were detected.

```bash
# Inspect the most recent Actions run from the terminal (requires GitHub CLI)
gh run list --limit 5
gh run view --log | grep -E '\[WARN\]|\[INFO\]'
```

**Step 6 — Extend the heuristic directory list for your stack.**  
Open `scripts/scan-fonts.js` and locate the `RISKY_PATH_SEGMENTS` array. Add any custom output paths specific to your build system — for example `cdn-output`, `release`, or `android/app/src/main/assets` for mobile projects. The scanner treats these as path **segment** matches (directory name equals the string), so add the exact folder name your build emits.

Common additions by stack:

- **Gatsby:** `public/` (included), `gatsby-build/`
- **Remix:** `build/client/`
- **Vite:** `dist/` (included), custom `outDir` values
- **Storybook:** `storybook-static/` (included)
- **Mobile/Capacitor:** `android/app/src/main/assets/`

**Step 7 — Add allowlist exclusions for legitimate font directories if needed.**  
If your project intentionally ships fonts from a specific path (for example, a licensed subset in `public/fonts/` for CI), document it. Add an allowlist branch inside the script to skip known-safe paths, or add a comment in the workflow output explaining why a `[WARN]` is expected. Suppress warnings only when you have confirmed the file is covered by an active license for all domains it will reach.

```javascript
// scan-fonts.js — allowlist for known-safe CI test assets (add near other constants)
const ALLOWLIST = [
  "public/fonts/MyFont.woff2", // licensed CI subset — documented in FONTS.md
];

// Inside scanDir(), in the font-file branch, after displayPath is computed:
if (ALLOWLIST.some((allowed) => displayPath.includes(allowed))) continue;

const segments = pathSegmentsForRisk(displayPath);
const risky = RISKY_PATH_SEGMENTS.some((seg) => segments.includes(seg));
findings.push({ path: displayPath, risky });
```

**Step 8 — Optionally convert warnings to build failures.**  
To block merges when flagged fonts are detected, change the final exit behavior in `scan-fonts.js`. Replace the unconditional success exit with:

```javascript
process.exit(findings.some((f) => f.risky) ? 1 : 0);
```

With this change, any push that introduces a font file into a flagged directory causes the GitHub Actions job to fail, enabling use as a required status check on protected branches via your repository's branch protection rules.

**Step 9 — Connect this pattern to broader font governance.**  
Font scanning in CI is one layer of font asset governance. For complete implementation, pair this pattern with server-controlled font endpoints ([pattern-saas-fonts-embedding](https://github.com/Monotype/pattern-saas-fonts-embedding)), build-time font loading ([pattern-nextjs-webfonts](https://github.com/Monotype/pattern-nextjs-webfonts)), and CSS-variable library patterns that avoid bundling fonts ([pattern-react-webfonts](https://github.com/Monotype/pattern-react-webfonts)). Add a `FONTS.md` registry to document which font assets are licensed, where they are served from, and who is responsible for renewal — see [sr-007](https://github.com/Monotype/reference-fonts-implementation/blob/main/canonical-assertions/safety-risk.md#license-termination-requires-active-removal-of-fonts-from-all-deployments) for removal obligations on license termination.

```bash
# Create a minimal FONTS.md registry to document licensed assets
cat > FONTS.md << 'EOF'
# Font Asset Registry

| File | License | Serving domain | License expiry | Owner |
|---|---|---|---|---|
| public/fonts/MyFont.woff2 | Monotype web font | app.example.com | YYYY-MM-DD | team@example.com |

Scanned in CI by scripts/scan-fonts.js. Review [WARN] findings before merging.
EOF
```

## Canonical assertions implemented

This pattern implements the following assertions from [reference-fonts-implementation](https://github.com/Monotype/reference-fonts-implementation):

- `bd-001` — self-hosted fonts integrate into CI/CD pipelines as versioned static assets
- `lc-005` — embedding involves transferring font data beyond the original user; CI scanning flags the redistribution-risk paths where that transfer is most likely to occur
- `sr-007` — font files must be removed when a license is terminated; scanning surfaces assets that would require removal and a `FONTS.md` registry identifies who is responsible

## Requirements

- [Node.js 18+](https://nodejs.org/en/about/releases/) (no npm dependencies — uses built-in `fs` and `path` modules only)
- [GitHub Actions](https://docs.github.com/en/actions) (or any CI that can run `node scripts/scan-fonts.js`)

The `.woff2` format is supported in all modern browsers as of 2016 ([caniuse: WOFF2](https://caniuse.com/woff2)).

## Related patterns

- [pattern-nextjs-webfonts](https://github.com/Monotype/pattern-nextjs-webfonts) — Next.js build-time font loading via `next/font/local`
- [pattern-react-webfonts](https://github.com/Monotype/pattern-react-webfonts) — React component library with CSS variable delivery
- [pattern-saas-fonts-embedding](https://github.com/Monotype/pattern-saas-fonts-embedding) — server-controlled font endpoints
- [pattern-variable-fonts-usage](https://github.com/Monotype/pattern-variable-fonts-usage) — variable font axes via CSS

## Support

Use GitHub Discussions (Q&A category) for questions about this pattern.

## License

Sample application code in this repository is licensed under the MIT License. This repository does not include a subset font file; it provides advisory scripts and workflow examples only. Please refer to the LICENSE file in the repository for the license. Canonical assertion text in [reference-fonts-implementation](https://github.com/Monotype/reference-fonts-implementation) remains subject to that repository's terms.
