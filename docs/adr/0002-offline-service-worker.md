# ADR 0002: Hand-written service worker instead of vite-plugin-pwa

Date: 2026-12-05. Status: Accepted.

## Context

The PWA must work offline after the first visit. The brief suggested vite-plugin-pwa (Workbox).

## Decision

A 60-line `public/sw.js` with stale-while-revalidate. After the worker is ready, the page sends the URLs it already loaded (JS, CSS) so they are cached too.

## Why

- The app is one HTML file, one JS file, one CSS file and a few icons. Workbox's features (routing, expiration, precache manifests) are not needed.
- One less build plugin and its dependency tree. Easier to audit for "no network calls to third parties".
- Tested: the e2e test `works offline after the first visit` passes.

## Consequences

- To force old caches out after a release, bump `VERSION` in `public/sw.js`. This is in the release checklist.
- If the app grows to many files (lazy card packs), switch to vite-plugin-pwa with an injected precache manifest. Write a new ADR then.
- The worker is not registered inside the Capacitor app (files are already local).
