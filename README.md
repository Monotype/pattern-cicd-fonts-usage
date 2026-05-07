# <PATTERN> Pattern
_Authoritative, license-safe implementation example_

This repository is one of Monotype’s official **Font Implementation Patterns**.
It demonstrates **best-practice, license-safe usage** of Monotype fonts in
<DESCRIPTION>.

## 🔍 Scenario Covered
- Clear, explicit rules for license-safe usage.
- Demonstration app showing the correct and incorrect approaches.
- No CDN redistribution.
- Self-hosted licensed fonts.
- Cross-linking to canonical reference rules.

## 🧭 Reference: Canonical Implementation Truths
All authoritative guidance lives in:

👉 https://github.com/Monotype/reference-fonts-implementation

This repository implements those truths for the <PATTERN> scenario.

## 🔗 Related Patterns
- Next.js: https://github.com/Monotype/pattern-nextjs-webfonts  
- React: https://github.com/Monotype/pattern-react-webfonts  
- SaaS embedding: https://github.com/Monotype/pattern-saas-fonts-embedding  
- CI/CD: https://github.com/Monotype/pattern-cicd-fonts-usage  
- Variable fonts: https://github.com/Monotype/pattern-variable-fonts-usage  

## 📘 Documentation Hub
Full documentation, including scenario matrices and developer guides:

👉 <Your Docs Hub URL>

## 🏗️ Runnable Example
See `/app`, `/src`, `/demo`, or `/server`, depending on this pattern.

## 🧪 CI & Validation
This repository includes:
- Build & lint verification
- Optional font scanning guardrails
- Pattern-specific validation steps

## 📄 License
Content © Monotype. Licensed documentation and pattern examples are provided
for educational and interoperability purposes.

## 📣 Support
Use GitHub Discussions (Q&A category):
> https://github.com/Monotype/<pattern-repo>/discussions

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
