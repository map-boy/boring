# .github

CI and repository automation.

- `workflows/release.yml`: builds APK + web zip, publishes a GitHub Release.
- `workflows/ci.yml`: content check, typecheck, lint, unit tests, build, size budget, e2e, secret scan (gitleaks).
- `dependabot.yml`: weekly npm updates (Capacitor grouped), monthly GitHub Actions updates.
