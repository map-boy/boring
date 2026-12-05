# Research notes

Searched and read on 5 December 2026. Sources marked UNVERIFIED were seen only in search summaries or secondary sites, not in the official text.

| # | Topic | Source | Date | Idea used |
|---|---|---|---|---|
| 1 | iOS PWA APIs | M. Firtman, "iOS PWA Compatibility", firt.dev/notes/pwa-ios | living doc | Vibration not supported on iOS; Screen Wake Lock in Safari 16.4, in installed PWAs from 18.4 → vibration fallback, wake lock fail-soft |
| 2 | iOS Wake Lock in Home Screen apps | WebKit Bugzilla #254545 | 2023, fixed later | Confirms wake lock failed in standalone mode before the fix → keep it optional |
| 3 | iOS storage eviction | abratabia.com "PWA on iOS" (UNVERIFIED) | 2026 | Installed PWAs can still be evicted when space is low; `persist()` not dependable → store nothing important |
| 4 | Capacitor 8 target SDK | capacitorjs.com/docs/v8/android/setting-target-sdk | 2026 | Capacitor 8 targets SDK 36 |
| 5 | Capacitor 8 requirements | Capawesome, "Upgrade to Capacitor 8"; Capgo troubleshooting guide (UNVERIFIED secondary) | 2026 | minSdk 24, AGP 8.13, Gradle 8.14.3, JDK 21, Node 22, Android Studio Otter 2025.2.1 |
| 6 | Capacitor 8 Android Studio | capacitorjs.com/docs/v8/updating/8-0 | 2026 | Requires Android Studio Otter 2025.2.1+ |
| 7 | Android developer verification | developer.android.com/developer-verification; Android Developers Blog (Mar 2026, updated Sep 2026) | 2026 | From 30 Sep 2026 in 4 countries; global in 2027 → owner must register before sideloading at scale |
| 8 | Play Families policy | support.google.com/googleplay/android-developer/answer/9893335 | 2026 | Apps targeting children must follow Families rules; anonymous chat apps may not target children → target-audience decision needed |
| 9 | Play developer fee | support.google.com/googleplay/android-developer/answer/6112435 | 2026 | US$25 one-time; ID verification |
| 10 | Play 12-tester rule | magora-systems.com, afkarsoftware.com (UNVERIFIED secondary) | 2026 | New personal accounts: closed test with 12 testers for 14 days |
| 11 | Rwanda data law | DLA Piper Data Protection (Rwanda); Hogan Lovells "Key features of the new Rwandan data protection law" | 2021-2026 | Law 058/2021 applies to anyone processing data of people in Rwanda; local storage rules for controllers → no data processing at all in MVP |
| 12 | Rwanda cybercrime law | Council of Europe Octopus (Rwanda profile); Law 60/2018 (MINIJUST PDF) | 2018 | Art. 38 publishing indecent information; art. 34 pornographic images → spicy never explicit |
| 13 | Rwanda child online protection | MINICT Ministerial Instructions on Child Online Protection | — | Children mode collects nothing, shows nothing adult |
| 14 | Competitor complaints | App Store reviews of several Truth or Dare apps; Common Sense Media review of "Truth or Dare - Kids Game"; justuseapp review summaries (UNVERIFIED aggregates) | 2025-2026 | Too many ads, paywalled modes, weekly subscriptions, repeated cards, crude or unsafe dares, no safety rules for kids → no ads, no paywall, shuffle bag, Safe Stop |
| 15 | Accessibility | W3C WCAG 2.1 (w3.org/TR/WCAG21) — from knowledge, not re-read | 2018 | AA contrast, target size, focus, reduced motion |
| 16 | Project structure | Twelve-Factor App (12factor.net); OWASP ASVS 4.0; M. Nygard ADR template — from knowledge, not re-read (UNVERIFIED this session) | — | Config via env names only, no secrets; ADR format; ASVS L1 checks |

Not researched yet (do before scaling): Kinyarwanda font and keyboard issues on low-end phones (manual test instead), Rwanda norms research with real users (covered by group tests), Apple App Store route.
