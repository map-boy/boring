# .github/workflows

- `ci.yml`: every push and pull request. Same steps as `npm run ci` plus e2e and secret scan.
- `release.yml`: on a `v*` tag or manual run. Builds the APK and the web zip and publishes a GitHub Release.
