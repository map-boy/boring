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
- [ ] Coverage report wired into CI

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
- [x] Optional card timer
- [x] Settings (sound off by default, vibration, reverse, motion, wake lock, timer, level speed)
- [x] Install guide (Android prompt, iOS steps)
- [x] End screen
- [ ] "How to play" slides
- [ ] Larger text option

## Content
- [x] Pack format, builder, checker, CSV export
- [x] 420 cards (30 truths + 30 dares x 7 modes), en + fr + rw
- [ ] 900+ cards (60 + 60 per mode; more for shy, couples, friends)
- [ ] Kinyarwanda UI strings reviewed
- [ ] Kinyarwanda cards reviewed
- [ ] needs_review column per card

## Platform
- [x] PWA manifest, icons, offline service worker (e2e offline test passes)
- [x] Wake lock (fail-soft)
- [x] Synthesised sounds; vibration via Capacitor Haptics / navigator.vibrate
- [x] Capacitor config
- [x] Android project generated in the release workflow (`npx cap add android`); commit android/ later only if you customise it natively
- [ ] Debug APK built with android\gradlew.bat and installed with adb (owner machine)
- [x] Android launcher icons and splash generated (release workflow)
- [ ] Verify haptics and wake lock inside the APK WebView

## Quality
- [x] Unit tests (26) passing
- [x] E2E tests (8) passing against a local build
- [x] CI workflow, Dependabot, gitleaks
- [x] Release workflow: builds APK + web zip and publishes a GitHub Release
- [ ] Release signing secrets added (owner) so APKs are release-signed
- [x] First green CI run on GitHub
- [x] v0.1.0 released: debug-signed APK (4.6 MB) + web zip
- [ ] scaffold.ps1 and android.ps1 run on Windows (not runnable in the build environment)
- [ ] Real-group tests (5 groups)
- [ ] TalkBack / VoiceOver pass

## Docs
- [x] PRD, DESIGN, 3 ADRs, PROBLEMS, RESEARCH, REFERENCES
- [x] HOSTING_GUIDE, TESTING, SECURITY_PRIVACY_CHECKLIST, OBSERVABILITY
- [x] CONTENT_GUIDELINES, REVIEW, PRIVACY, TERMS, ROADMAP, LAUNCH_CHECKLIST
- [x] README in every folder

## Launch
- [ ] See docs/LAUNCH_CHECKLIST.md
