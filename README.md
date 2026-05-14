# pattern-cicd-fonts-usage

> Advisory font scanning for CI/CD pipelines.

This repository provides a starting-point script and GitHub Actions workflow for surfacing font file usage in CI. It is designed to be copied into your own project — not run against this repository, which intentionally contains no font files.

## What this pattern demonstrates

- `scripts/scan-fonts.js` — a Node.js script that detects font files in a repository or build output and warns when they appear in locations commonly associated with redistribution (`dist/`, `build/`, `public/`, `.next/`, `coverage/`, `storybook-static/`, etc.)
- `.github/workflows/ci.yml` — a GitHub Actions workflow that runs the scanner on every push

## Canonical assertions implemented

This pattern implements the following assertion from [reference-fonts-implementation](https://github.com/Monotype/reference-fonts-implementation):

- `bd-001` — self-hosted fonts integrate into CI/CD pipelines as versioned static assets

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

Sample application code in this repository is licensed under the MIT License. This repository does not include a subset font file; it provides advisory scripts and workflow examples only. Please refer to the LICENSE file in the repository for the license. Canonical assertion text in [reference-fonts-implementation](https://github.com/Monotype/reference-fonts-implementation) remains subject to that repository’s terms.
