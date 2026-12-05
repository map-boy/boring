# Hosting guide (for the owner)

You host and publish. This guide gives exact steps. Commands are PowerShell on Windows 11.

## Releases on GitHub (automatic APK + web build)

The workflow `.github/workflows/release.yml` builds the web app and the Android APK on GitHub's servers and attaches both to a GitHub Release. You do not need Android Studio for this.

Start a release, either way:

```powershell
# A. From your PC: tag and push
git tag v0.1.1
git push origin v0.1.1
```

B. On GitHub: **Actions > release > Run workflow**, type a version like `0.1.1`, press Run.

After about 10 minutes, **Releases** shows `boring v0.1.1` with:
- `boring-0.1.1.apk` (release-signed), or `boring-0.1.1-debug.apk` if signing secrets are missing
- `boring-web-0.1.1.zip` (upload its contents to any HTTPS static host, section 6)

The Android `versionCode` comes from the version: `1.2.3` becomes `10203`, so every new version installs over the old one.

### Add your signing key to GitHub (do this once, before sharing APKs widely)

Without it, each release is debug-signed with a different throwaway key, so testers must uninstall before installing the next version.

```powershell
# 1. Create the key (section 3, step 1). Keep the .jks and passwords safe, with a backup.
keytool -genkeypair -v -keystore "$HOME\boring-release.jks" -alias boring -keyalg RSA -keysize 2048 -validity 10000

# 2. Store it as encrypted repository secrets (needs GitHub CLI: winget install GitHub.cli; gh auth login)
[Convert]::ToBase64String([IO.File]::ReadAllBytes("$HOME\boring-release.jks")) | gh secret set ANDROID_KEYSTORE_BASE64 -R map-boy/boring
gh secret set ANDROID_KEYSTORE_PASSWORD -R map-boy/boring   # paste the keystore password
gh secret set ANDROID_KEY_PASSWORD -R map-boy/boring        # paste the key password
gh secret set ANDROID_KEY_ALIAS -R map-boy/boring --body boring
```

Or on the website: **Settings > Secrets and variables > Actions > New repository secret**, same four names. For `ANDROID_KEYSTORE_BASE64`, paste the output of the `[Convert]::ToBase64String(...)` line.

The next release is then signed with your key. The release notes show the certificate SHA-256 fingerprint.

## 0. One-time setup (only to build on your own PC)

| Tool | Version | Check |
|---|---|---|
| Node.js | 22.12 or newer (Capacitor 8 needs Node 22) | `node -v` |
| Android Studio | Otter 2025.2.1 or newer | Help > About |
| JDK | 21 (use Android Studio's bundled JBR) | `java -version` |
| Android SDK | API 36 platform + build tools | Android Studio > SDK Manager |
| adb | platform-tools | `adb version` |

```powershell
# Point tools at Android Studio's JDK and the SDK (adjust paths if yours differ)
[Environment]::SetEnvironmentVariable('JAVA_HOME', 'C:\Program Files\Android\Android Studio\jbr', 'User')
[Environment]::SetEnvironmentVariable('ANDROID_HOME', "$env:LOCALAPPDATA\Android\Sdk", 'User')
# Open a NEW PowerShell window after this, then:
cd C:\projects_test\boring
npm install
npm run ci
```

## 1. Android app id (decide once)

`capacitor.config.ts` has `appId: 'rw.boring.app'`. Google Play never lets you change it after the first upload. Change it now if you own a domain (for example `rw.yourdomain.boring`). Then:

```powershell
npx cap add android   # creates the android\ folder (first time only), then commit it
```

## 2. Debug APK and install on your phone

```powershell
# Phone: Settings > About > tap Build number 7 times > Developer options > USB debugging ON. Plug in.
.\scripts\android.ps1
```

The script builds the web app, syncs Capacitor, locks the app to portrait, runs `android\gradlew.bat assembleDebug`, prints the APK size, and installs with `adb install -r` if a device is connected. If no device is connected it says so in one line.

APK: `android\app\build\outputs\apk\debug\app-debug.apk`

## 3. Release signing (never commit the key)

```powershell
# 1. Create a key ONCE. Store the .jks and passwords outside the repo, with a backup.
#    If you lose this key you cannot update the app on Play.
keytool -genkeypair -v -keystore "$HOME\boring-release.jks" -alias boring -keyalg RSA -keysize 2048 -validity 10000

# 2. Build a signed release APK (for sideloading)
npm run cap:sync
npx cap build android --keystorepath "$HOME\boring-release.jks" --keystorealias boring --androidreleasetype APK
# Capacitor asks for the passwords. Or pass --keystorepass and --keystorealiaspass from env vars:
#   --keystorepass $env:BORING_KEYSTORE_PASSWORD --keystorealiaspass $env:BORING_KEY_PASSWORD

# 3. For Google Play use an AAB instead of an APK
npx cap build android --keystorepath "$HOME\boring-release.jks" --keystorealias boring --androidreleasetype AAB

# 4. Print the certificate fingerprint. Publish it so users can spot fake copies.
keytool -list -v -keystore "$HOME\boring-release.jks" -alias boring
```

## 4. Sharing the APK (sideloading)

1. Upload the signed APK where people can download it (your website, a GitHub Release).
2. Tell users: open the file, allow "Install unknown apps" for the browser or Files app when asked, then Install. Play Protect may warn about an unknown developer.
3. **Android developer verification.** Google is rolling out a rule that apps on certified Android phones must come from a verified developer. It started in four countries on 30 September 2026 and goes global in 2027. Register as a developer (Play Console or Android Developer Console) and register the app before then, or new users may be unable to install the APK. Check developer.android.com/developer-verification for the current date in Rwanda.

## 5. Google Play (later)

- Account: US$25 one-time fee, ID verification. New personal accounts must run a closed test with 12 testers for 14 days before production.
- Upload the AAB, not the APK.
- **Target audience decision (needed before upload).** The app has a children mode and an 18+ mode. If the Play listing's target audience includes children, the Families policy applies. Options:
  1. Two listings: "boring Family" (no spicy pack) and "boring" (13+ or 18+ audience, children mode removed).
  2. One listing for 13+ with spicy behind the gate and children mode removed.
  Decide with the policy text open: support.google.com/googleplay/android-developer/answer/9893335
- Privacy policy URL: host `docs/PRIVACY.md` as a web page.
- Data safety form: "No data collected, no data shared."

## 6. PWA hosting (iPhone and web)

Any static host with HTTPS works. The build is `dist\`.

```powershell
npm run build
# dist\ now contains index.html, assets\, sw.js, manifest.webmanifest, icons\
```

Free options: Cloudflare Pages, Netlify, GitHub Pages. Drag and drop `dist\` or connect the repo with build command `npm run build` and output folder `dist`.

Host settings:
- HTTPS is required (service workers only run on HTTPS).
- `sw.js`: `Cache-Control: no-cache` so updates are found.
- `manifest.webmanifest`: content type `application/manifest+json`.
- `assets/*`: long cache is fine (file names change each build).
- Works under a sub-path (for example `/boring/`) because the build uses relative paths.

Netlify `dist\_headers` example (create in `public\_headers` so it is copied):
```
/sw.js
  Cache-Control: no-cache
/manifest.webmanifest
  Content-Type: application/manifest+json
```

## 7. Releasing an update

1. Bump `version` in `package.json` and `APP_VERSION` in `src/ui/screens/Settings.tsx`.
2. Bump `VERSION` in `public/sw.js` (forces fresh caches).
3. Update `CHANGELOG.md`.
4. Android: bump `versionCode` and `versionName` in `android\app\build.gradle`.
5. `npm run ci`, then build and upload as above.

## 8. Optional: publish the card dataset

`content\dist\cards.json` and `cards.csv` are the open dataset (CC BY 4.0). To publish on HuggingFace (account `umwe`): create a dataset repo, upload both files and `content\README.md` as the dataset card. State that Kinyarwanda is machine-drafted and under review.
