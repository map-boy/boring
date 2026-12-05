# Security and privacy checklist

Based on OWASP ASVS (level 1 items that apply to a static, offline app), Rwanda Law 058/2021, COPPA, GDPR basics, and WCAG 2.1 AA.

## Data (Rwanda Law 058/2021, GDPR, COPPA)
- [x] No personal data leaves the device (no backend, no network calls)
- [x] No accounts, analytics, ads, or advertising ID
- [x] Only settings and last player names stored locally; fail-soft if storage is missing
- [x] Privacy policy written (docs/PRIVACY.md)
- [ ] Privacy policy hosted at a public URL
- [x] Children mode collects nothing (COPPA: no personal information collected)
- [ ] Re-check obligations (registration, DPO, cross-border rules) before adding ANY online feature

## Content law and culture (Rwanda Law 60/2018 on cybercrimes, art. 38: indecent information)
- [x] Hard content limits and banned-term CI check
- [x] Spicy is flirty, never explicit; behind an age gate; off by default
- [ ] Manual review of all spicy and couples cards by an adult Rwandan reviewer

## App security (OWASP ASVS L1, relevant parts)
- [x] Content-Security-Policy: self only, no inline scripts, no third-party connections
- [x] No secrets in repo; `.env.example` has names only; keystore ignored by Git
- [x] Secret scanning in CI (gitleaks)
- [x] Dependency updates (Dependabot)
- [x] No `dangerouslySetInnerHTML`; card text rendered as text
- [x] Capacitor: mixed content off, WebView debugging off in release
- [ ] Release APK signed; certificate fingerprint published
- [ ] `npm audit` clean at release

## Accessibility (WCAG 2.1 AA)
- [x] Text contrast: light text on dark navy; dark text on yellow and blue buttons
- [x] Tap targets 44-88 px
- [x] Focus visible (yellow outline); focus moves to each screen title
- [x] Reduce motion: system setting respected plus in-app switch
- [x] Hold-to-accept works with keyboard (Space/Enter) and touch
- [x] `lang` attribute follows the chosen language; card text tagged with its language
- [x] Dialogs: role=dialog, Escape closes, focus returns
- [ ] TalkBack (Android) and VoiceOver (iOS) pass on real phones
- [ ] Kinyarwanda renders correctly with system fonts on test phones (Latin script; apostrophes like n')
