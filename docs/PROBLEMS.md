# Problem register

Every known problem: cause, impact, fix, and how we test it. Status: Fixed, Partial, Open, Accepted. Updated for v0.3.0.

| # | Problem | Cause | Impact | Fix | Test | Status |
|---|---|---|---|---|---|---|
| 1 | No APK on iPhone | iOS allows App Store apps only | iPhone users can't sideload | PWA: installable, offline cache, install-guide screen with Safari steps | e2e offline test; manual iPhone check | Fixed |
| 2 | iOS may clear PWA storage | WebKit evicts storage under pressure; `persist()` not dependable | Settings and names lost | Store nothing important; app works with empty storage; guide warns | Unit: storage fails soft; manual | Fixed |
| 3 | APK outside Play shows warnings | Unknown-sources and Play Protect prompts | Users scared off | Signed release APK, clear install guide, Play path | Manual on 2 phones | Partial |
| 4 | Android developer verification (new) | Google requires apps on certified devices to come from verified developers; global rollout from 2027 | Unverified APK may not install for new users | Owner registers on Android Developer Console / Play Console before 2027 | Manual install on a certified device after rollout | Open (owner) |
| 5 | Next player sees the card early | One phone passed around | Spoils the surprise, pressure | Card is drawn only after the answerer picks Truth or Dare; big text; "read it to" line | e2e: no Truth button during eye pause | Fixed |
| 6 | Mixed groups (kids, elders, adults) | One room for everyone | Adult card in front of a child | mixed_room = all-ages only; kids/elders toggles lock couples and spicy; filter in engine | Unit `pool` tests; e2e lock test | Fixed |
| 7 | Peer pressure vs consent | "Must be done" contract | Someone pushed past their line | Contract + Safe Stop on every game screen + hard content limits + kind wording | e2e Safe Stop; user tests | Fixed |
| 8 | Minors reaching spicy | Age gate cannot verify age | Legal and harm risk | Off by default; explicit gate; honest text; locked with kids present; cards never explicit | e2e gate test; content check | Partial (cannot verify age) |
| 9 | Kinyarwanda errors | Machine-drafted text | Cringe or wrong meaning | `needs_review=true` on all; REVIEW.md; CSV sheet; in-app note | Review sign-off | Open |
| 10 | Repeats and boredom | Small pool, naive random | Players quit | Shuffle bag; seen cards remembered across sessions (cap 6,000, Settings can forget); levels deepen; 3,234 cards | Unit deck tests; 400-round simulation per room mode in CI | Fixed |
| 11 | Spinner unfair or boring | Math.random bias, instant pick | Distrust | crypto RNG with rejection sampling; chi-square tests; 4-7 s with slow-down; eye-contact pause | Unit distribution tests; e2e timing | Fixed |
| 12 | Phone sleeps mid game | Screen timeout | Game interrupted | Browsers: Wake Lock API (Chrome Android, iOS 18.4+), re-taken on return. Android app: local KeepAwake plugin (FLAG_KEEP_SCREEN_ON), D-019 | Manual on a phone | Partial (needs device check) |
| 13 | Phone rotates mid game | Auto-rotate | Layout jumps | Manifest `orientation: portrait`; APK activity patched to portrait by `scripts/android.ps1` | Manual | Fixed |
| 14 | Old / low-end phones | Small RAM, slow CPU, old WebView | Lag, crash | About 330 KB gzip bundle (cards are most of it, budget 700 KB); no animation libraries; rAF spinner; reduce-motion setting | Size budget in CI; manual on a 2 GB RAM phone | Partial (needs device test) |
| 15 | Loud sounds in public | Sound on by default in most games | Embarrassment | Sound off by default, low volume, toggle | Unit: default settings | Fixed |
| 16 | Diacritics, long and duplicate names | Free text input | Layout breaks, confusion | NFC normalise; 20-char limit; duplicate check ignores case and accents; ellipsis on spinner | Unit `players` tests; e2e duplicate | Fixed |
| 17 | Kids data law (COPPA style) | Children mode | Legal risk | No accounts, analytics, ads or network calls in any mode; CSP blocks third parties | CSP in index.html; code review | Fixed |
| 18 | Piracy and cloned APKs | Open source, sideloading | Fake copies with ads | Accept for MVP; publish official links and signing-cert fingerprint | — | Accepted |
| 19 | Bad cards added later | Contributors | Unsafe content ships | `check:content` in CI; CODEOWNERS on content; guidelines | Unit banned-term tests | Fixed |
| 20 | Banned-word checker false hits / misses | Kinyarwanda joins prefixes; English substrings ("bra" in "brave") | CI noise or leaks | Whole-word match for en/fr/rw nouns; stem match for rw verbs; self-tests | `tests/content/banned.test.ts` | Fixed |
| 21 | Audio blocked on iOS | Autoplay rules | No sound | Audio unlocked on the contract tap | Manual iPhone | Fixed |
| 22 | No vibration on iPhone | Safari has no Vibration API | Less feedback | Setting shows "not supported"; sound still works | Manual | Accepted |
| 23 | Play Store: app has children mode and 18+ mode | Families policy | Rejection if target audience includes children | Owner decision before Play: separate family build without spicy, or 18+ listing without children mode | Policy review | Open (owner) |
| 24 | Stale PWA after update | Service worker cache | Users stuck on old version | Stale-while-revalidate + VERSION bump in release checklist | Manual | Partial |
| 25 | Screen reader users | Visual spinner | Can't follow | aria-live on result, labelled buttons, focus moves to each screen title, hold works with Space/Enter, larger-text setting | e2e: every control named on each screen, large text; manual TalkBack/VoiceOver | Partial (screen-reader pass by a user) |
| 26 | Players who can't read | Text cards | Excluded | Asker reads the card aloud ("read it to ...") | User tests | Partial |
| 27 | Card ids change with English edits | Hash of English text | Editing a card's English text resets its review approval and its "seen" mark | Documented in ADR 0003; `review:apply` lists unknown ids | — | Accepted |
| 28 | Strict Mode double effects | React dev mode | First 2-player spin lost in dev | Turn state kept as pure React state | Code review | Fixed |
| 29 | Touch someone does not want | Dares with touch | Discomfort, pressure | Touch levels per mode; "Is this okay?" before every touch card with Skip that swaps silently; kids/elders cap touch at 1; level 3 only for adults | Unit touch-leak tests; e2e consent Yes/Skip | Fixed |
| 30 | Group cards with only two players | "Everyone", "the person on your left" | Cards that make no sense | Builder tags `crew` cards; hidden when 2 players | Unit pool test | Fixed |
| 31 | Talk-only dares | Dares that start with "say" or "tell" | Dares feel like truths | CI refuses them (`TALK_DARE`) | Unit test | Fixed |
| 32 | A boy and a girl are not always a couple | Two players | Romantic cards for siblings or friends | App asks "Are you a couple?" (not gender); No keeps the chosen room | e2e pair test | Fixed |
