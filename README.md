# pattern-cicd-fonts-usage runnable scaffold
Minimal runnable implementation placeholder.

## Purpose and Scope

This repository demonstrates **where and how font‑usage guardrails can be integrated into CI/CD pipelines**.

The included `scan-fonts.js` script is intentionally minimal and advisory:

- It detects common web font file formats (`.woff`, `.woff2`, `.ttf`, etc.)
- It evaluates *where* those files appear in a repository or build output
- It emits warnings when fonts appear in locations commonly associated with redistribution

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
- Integrating organization‑specific policy or authentication
