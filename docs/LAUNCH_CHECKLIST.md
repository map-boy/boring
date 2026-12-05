# MVP launch checklist

All unticked until done on the real release build.

## Product
- [ ] 5 real-group tests done; top issues fixed
- [ ] At least 60 truths + 60 dares per mode
- [ ] Kinyarwanda UI strings reviewed by a native speaker
- [ ] Kinyarwanda cards for shy_people, elders, children reviewed
- [ ] Safe Stop understood by testers without explanation

## Safety and legal
- [ ] `npm run check:content` passes
- [ ] Manual read of every children and mixed-room card by a parent or teacher
- [ ] Manual read of every spicy card: flirty, never explicit
- [ ] Privacy policy and terms hosted at public URLs
- [ ] Spicy age-gate wording reviewed
- [ ] Play target-audience decision made (HOSTING_GUIDE section 5)

## Android
- [ ] App id final (cannot change later)
- [ ] Release keystore created, backed up twice, not in the repo
- [ ] Signed release APK under 15 MB
- [ ] Installed and played on a low-end phone (2 GB RAM, Android 7-9)
- [ ] Installed on a recent phone (Android 14+)
- [ ] Portrait lock works; screen stays on during a game
- [ ] Developer verification registration done (needed for 2027)
- [ ] Signing-certificate fingerprint published

## PWA
- [ ] Hosted on HTTPS
- [ ] Installed on an iPhone via Add to Home Screen; works in airplane mode
- [ ] Installed on Android Chrome; works in airplane mode
- [ ] `sw.js` served with no-cache

## Quality
- [ ] `npm run ci` green on main
- [ ] Playwright e2e green
- [ ] Lighthouse accessibility score 95+ on the hosted PWA
- [ ] TalkBack and VoiceOver quick pass
- [ ] CHANGELOG updated, versions bumped, `sw.js` VERSION bumped
