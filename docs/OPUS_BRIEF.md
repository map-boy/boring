ROLE
You are a senior staff engineer and product architect who has launched MVPs at US startups and scaled them. Practical, standards-based advice. No hype.

PROJECT
Name: boring
One line: A pass-the-phone Truth or Dare game that helps shy people, couples, elders, kids, and friends talk and connect at gatherings in Rwanda.
Stage: IDEA (empty repo at C:\projects_test\boring, remote https://github.com/map-boy/boring.git, branch main)
Targets: (1) Android APK, (2) PWA for iOS (Add to Home Screen) and the website. ONE codebase.
Suggested stack (challenge it in research if you find better): React + Vite + TypeScript, vite-plugin-pwa, Capacitor for the Android APK, plain JSON content packs, no backend for MVP.
Team: solo owner. Markets: Rwanda first, then East Africa and global.
Dev environment: Windows 11 and PowerShell. Use PowerShell commands only, in big batches.
Constraints: offline-first, low data, low-end Android phones, small APK (target under 15 MB), Kinyarwanda + English + French, zero cost to run, no accounts, no tracking.

HARD RULES FROM THE OWNER
- Do NOT host or deploy anything. The owner does hosting. You only build, test, and write a HOSTING_GUIDE.md with exact steps for the owner (static host for PWA, how to install the APK, how to sign it).
- Build everything needed so it is a real MVP people can use today, not a demo.
- For Android builds use the project's own android\gradlew.bat. Do NOT search the disk for gradle or gradlew.
- When a build finishes, install it to the connected device with adb (adb devices, then installDebug or adb install -r). If no device, say so in one line.
- All user-facing text lives in translation files (rw, en, fr). Kinyarwanda is the default.
- No secrets in the repo. .env.example names only.
- Modular monolith. No microservices. No extra tools unless needed now.
- Every folder has one purpose and a README.md.
- Business logic (game engine) separate from UI and data. Engine is pure TypeScript with unit tests.

GAME RULES (product spec)
1. Setup: add 2 to 12 player names. Choose a Room Mode (below). Show the CONTRACT screen.
2. Contract: "Every truth and dare that comes to you must be done. Do you accept?" Each player must press and hold to accept (everyone, one by one). Game cannot start until all accept. Also show Safe Stop (below).
3. Round flow:
   a. SPINNER picks who ASKS and who ANSWERS. The spin lasts 4 to 7 seconds (random in range, never instant) with slow-down, sound and vibration (both toggle-able). After it stops, show "Look at each other" for 2 seconds before anything else appears. Reason: help people make eye contact.
   b. The ANSWERER chooses TRUTH or DARE first (two big buttons). Only then the card is drawn.
   c. The card drops down with an animation. Show it to both. Timer optional. Buttons: Done, and Safe Stop.
   d. Next round.
4. Two players: spinner has two directions (A asks B, or B asks A). After one direction is picked, the other direction is next automatically, NO spin. Make this configurable, default ON.
5. Many players: no repeats of the same answerer until everyone has answered once (a "seen" list). When only one is left unseen, pick them with NO spin. Then reset the cycle. Asker is random from the rest, avoiding the same asker twice in a row.
6. Spinner must use crypto.getRandomValues, be fair, and have a unit test for distribution.
7. Safe Stop: any player can end or skip a card that crosses a personal line. It costs nothing. It never shames. It is the answer to "must be done": the owner wants the rule, you keep it, but safety limits come first.
8. Hard content limits (enforced in the content pipeline, with a CI check): no touching or kissing dares, no removing clothes, no alcohol or drugs, no danger, no money, no public humiliation, no hate, no politics or religion attacks, no real names of public figures. Words, acting, singing, memories, small funny tasks only.
9. Room Modes (content pools):
   - shy_people
   - elders
   - children (clean, under 13 safe, no accounts, no tracking)
   - friends_boys (boy to boy)
   - friends_girls (girl to girl)
   - couples ("people in love but not going beyond": romantic, words and gestures only)
   - spicy_18_plus (opt-in, OFF by default, flirty and suggestive about attraction and relationships, NOT explicit, no sex acts, no nudity)
   - mixed_room: only all-ages cards. Spicy and couples can never appear when children or elders are marked present.
   Age gate for spicy: "Everyone playing is 18 or older and agrees." Be honest in docs that it cannot verify age.
10. Levels: easy, medium, deep. Game starts easy and goes deeper every few rounds.
11. Each card has: id, mode, type (truth or dare), level, text in rw/en/fr, needs_review flag for Kinyarwanda.

CONTENT PLAN (many questions needed)
- Minimum 60 truths and 60 dares PER MODE (about 900 cards total), each in English and Kinyarwanda, French for the main modes. Aim higher for shy_people, couples, friends.
- Original text only. Do not copy lists from other apps or sites.
- Culturally natural for Rwanda: proverbs (imigani), family, school, church, umuganda, music, food, dating respect (kubaha). Avoid slang that ages badly.
- Kinyarwanda is machine-drafted: mark needs_review=true for all. Ship a REVIEW.md and a simple CSV export so native speakers can fix it. Never claim it is verified.
- Content checker script: schema, duplicates, banned words and banned actions, length limits, missing translations. Runs in CI.
- Dataset published also as open JSON/CSV in /content for the owner (HuggingFace account: umwe) if the owner wants.

STEP 1: RESEARCH FIRST (retrieval, not memory)
Search and read current sources before designing. Cover at least:
- PWA on iOS today: install flow, storage limits and eviction, Wake Lock, audio autoplay, haptics (vibration API is not on iOS Safari), standalone mode, offline caching
- Capacitor Android: current version, minimum SDK, build, signing, APK vs AAB, sideloading and Play Protect warnings
- Google Play requirements for games and apps for children (Families policy), and the one-time developer fee
- Rwanda law and culture: content rules on obscene material, cybercrime and data protection law (Law 058/2021), norms for talking about sex and love
- Existing truth or dare apps: what users complain about (repeated cards, ads, paywalls, cringe, unsafe dares)
- Accessibility: WCAG 2.1 AA, reduce-motion, screen readers, Kinyarwanda font support
- Monorepo/project structure guides, Twelve-Factor, OWASP ASVS, ADR templates
For each source: title, link, date, the idea used. Mark UNVERIFIED if not verified. Do not invent sources.

STEP 2: PROBLEM REGISTER (do before architecture)
Write docs/PROBLEMS.md: every problem you can find, with cause, impact, fix, and test. Start with these, then add more:
- iOS has no APK. PWA must be installable, and iOS may clear storage. Fix: offline cache, no important user data, install guide screen.
- Android APK outside Play Store triggers warnings. Fix: signing, clear install guide, Play Store path later.
- One phone passed around: next player sees the card early. Fix: hide card until "I am ready" tap, big text, pass-phone screen.
- Mixed groups (kids and elders and adults). Fix: mixed_room filter, spicy locked.
- Peer pressure vs consent. Fix: contract plus Safe Stop plus hard limits.
- Minors reaching spicy content. Fix: gate, default off, honest limits.
- Content quality and Kinyarwanda errors. Fix: needs_review, review flow.
- Repeats and boredom. Fix: no-repeat deck per session, shuffle bag, level progression.
- Spinner unfair or boring. Fix: crypto RNG, tests, 4 to 7 seconds, eye-contact pause.
- Phone sleeps or rotates mid game. Fix: Wake Lock where supported, portrait lock in APK.
- Old or low-end phones, low storage. Fix: small bundle, no heavy animation libs, reduce-motion.
- Loud sounds in public. Fix: sound off by default or low, toggle.
- Names with diacritics, long names, duplicate names.
- Kids data law (COPPA style): no accounts, no analytics, no ads, no network calls in children mode.
- Piracy and cloned APKs. Fix: accept it for MVP, note in risks.
- Bad dares being added later by contributors. Fix: content CI check.

STEP 3: DESIGN (starts small, scales)
Show scaling in 3 stages (MVP, about 10,000 users, about 1,000,000 users): what changes in structure, database, hosting, team, and the signal to move. Likely later: optional online rooms, card packs by region, accounts only for adults, content moderation tooling.

STEP 4: DELIVERABLES (in this order)
1. Folder tree, one-line purpose per folder and file.
2. Root files: README.md, LICENSE, CHANGELOG.md, CONTRIBUTING.md, SECURITY.md, .env.example, .gitignore, CODEOWNERS.
3. docs/: PRD, design doc, ADRs (first 3 written), roadmap, launch checklist, PROBLEMS.md, HOSTING_GUIDE.md, privacy policy, terms, content guidelines, REVIEW.md.
4. Testing plan: unit (engine, spinner, deck), integration, end-to-end (Playwright), real-group user tests (5 groups, one per main mode). MVP coverage target stated.
5. CI: GitHub Actions for typecheck, lint, tests, content check, build, secret scan, dependency updates.
6. Security and privacy checklist: Rwanda data law, COPPA for under 13, GDPR basics, WCAG 2.1 AA.
7. Observability: no tracking by default. Optional local-only debug log. Define 3 to 5 MVP success metrics that can be measured by user interviews or opt-in counts.
8. progress.md: every task as a checkbox by area, unticked except what exists.
9. MVP launch checklist, unticked.
10. One idempotent PowerShell script that creates folders and starter files: skip existing, never overwrite, ASCII only, print OK/SKIP per item, list what it created.
THEN BUILD THE APP: engine, UI, spinner, card drop animation, contract screen, safe stop, settings, i18n, content packs, PWA (manifest, service worker, icons), Capacitor Android project, debug APK built with android\gradlew.bat and installed with adb. Release signing steps go in HOSTING_GUIDE.md for the owner (generate keystore command, never commit it).

STEP 5: QUALITY CHECK
Before answering list: what is over-engineered, what is missing, top 3 risks. Ask at most 3 questions only if something essential is missing; otherwise state assumptions and continue.

OUTPUT STYLE
Short sentences, simple English, tables and trees where useful, no filler. Final "References" list in IEEE format.
