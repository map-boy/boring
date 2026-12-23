# Progress

Ticked = exists in the repo and was tested in the build environment. Unticked = to do.

## Engine
- [x] Crypto RNG with rejection sampling + chi-square tests (2-12 players)
- [x] Spin duration 4-7 s
- [x] Turns: 2-player reverse without spin (setting, default on)
- [x] Turns: no repeat answerer per cycle, last one without spin, no same asker twice
- [x] Shuffle-bag deck, level progression
- [x] Room safety filter (mixed room, kids/elders lock, age gate)
- [x] Name rules (length, duplicates with accents and case)
- [x] Coverage report wired into CI (engine: lines 85%, branches 90%, functions 90%)

## UI
- [x] Home with language switch (rw default)
- [x] Players screen
- [x] Room screen with kids/elders toggles and age gate
- [x] Contract with press-and-hold per player
- [x] Spinner with slow-down, ticks, reduced-motion mode
- [x] "Look at each other" 2 s pause
- [x] Truth/Dare choice before the card is drawn
- [x] Card drop animation
- [x] Safe Stop on every game screen (skip / end / keep playing)
- [x] Timer button on cards with a time, gentle chime
- [x] Settings (sound off by default, vibration, reverse, motion, wake lock, timer, level speed)
- [x] Install guide (Android prompt, iOS steps)
- [x] End screen
- [x] "How to play" slides (shown on first Play)
- [x] Larger text option

## Content
- [x] Pack format, builder, checker, CSV export
- [x] 420 cards (30 truths + 30 dares x 7 modes), en + fr + rw
- [x] 3,234 cards: shy/boys/girls/couples 500+, elders/children/18+ 400+; targets enforced in CI
- [x] 80 two-player challenges with step-by-step instructions (rw, en, fr) with room safety filters
- [ ] Kinyarwanda challenges reviewed
- [ ] Kinyarwanda UI strings reviewed
- [ ] Kinyarwanda cards reviewed
- [x] needs_review per card (from content/review/reviewed.txt), review CSV export and `npm run review:apply` import

## Platform
- [x] PWA manifest, icons, offline service worker (e2e offline test passes)
- [x] Wake lock (fail-soft)
- [x] Synthesised sounds; vibration via Capacitor Haptics / navigator.vibrate
- [x] Capacitor config
- [x] Android project generated in the release workflow (`npx cap add android`); commit android/ later only if you customise it natively
- [ ] Debug APK built with android\gradlew.bat and installed with adb (owner machine)
- [x] Android launcher icons and splash generated (release workflow)
- [x] Android keep-awake via local plugin; Settings > Test vibration (D-019)
- [ ] Verify haptics and keep-awake on a real phone (owner)

## Quality
- [x] Unit tests (56) passing, incl. 400-round simulation per room mode
- [x] E2E tests (13) passing: incl. couple question, consent Yes/Skip, accessibility names, large text
- [x] CI workflow, Dependabot, gitleaks
- [x] Release workflow: builds APK + web zip and publishes a GitHub Release
- [ ] Release signing secrets added (owner) so APKs are release-signed
- [x] First green CI run on GitHub
- [x] v0.1.0 released: debug-signed APK (4.6 MB) + web zip
- [x] v0.2.0 and v0.3.0 released (v0.3.0: full deck, 5.0 MB APK)
- [ ] scaffold.ps1 and android.ps1 run on Windows (not runnable in the build environment)
- [ ] Real-group tests (5 groups)
- [ ] TalkBack / VoiceOver pass

## Docs
- [x] PRD, DESIGN, 3 ADRs, PROBLEMS, RESEARCH, REFERENCES
- [x] HOSTING_GUIDE, TESTING, SECURITY_PRIVACY_CHECKLIST, OBSERVABILITY
- [x] CONTENT_GUIDELINES, REVIEW, PRIVACY, TERMS, ROADMAP, LAUNCH_CHECKLIST
- [x] README in every folder
- [x] RESEARCH_CONTENT, GROUP_TESTING_GUIDE, STORE_LISTING, RELEASE_SIGNING
- [x] CONTENT_GUIDELINES (touch levels, action dares), PROBLEMS (#29-32), DESIGN (consent), PRIVACY (played-card history) updated for v0.3

## Launch
- [ ] See docs/LAUNCH_CHECKLIST.md
