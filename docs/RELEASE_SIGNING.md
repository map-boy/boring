# Release signing

Android installs an update only if it is signed with the same key as the installed app. Google Play also needs one stable key. Until you add your key, every GitHub release is **debug-signed with a throwaway key**: testers must uninstall before installing a new version, and Play will not accept the APK.

Do this once, on your Windows PC, in PowerShell. Never commit the key file or passwords (gitleaks in CI blocks common secret formats, and `.gitignore` excludes `*.jks` and `*.keystore`).

## 1. Make the key

```powershell
keytool -genkeypair -v -keystore "$HOME\boring-release.jks" -alias boring -keyalg RSA -keysize 2048 -validity 10000
```

`keytool` comes with the JDK (Android Studio ships one at `C:\Program Files\Android\Android Studio\jbr\bin`). Choose a strong password and write it down. Store the `.jks` file and the password in two safe places (for example a password manager and an encrypted USB stick). **If you lose the key, you can never update the app under the same name.**

## 2. Give it to GitHub as secrets

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("$HOME\boring-release.jks")) | gh secret set ANDROID_KEYSTORE_BASE64 -R map-boy/boring
gh secret set ANDROID_KEYSTORE_PASSWORD -R map-boy/boring   # paste the keystore password
gh secret set ANDROID_KEY_ALIAS -R map-boy/boring           # type: boring
gh secret set ANDROID_KEY_PASSWORD -R map-boy/boring        # the key password (same as keystore if you pressed Enter)
```

Or on github.com: **Settings > Secrets and variables > Actions > New repository secret**, with the same four names.

## 3. Release

**Actions > release > Run workflow**, type the version (for example `0.4.0`). With the secrets present the workflow runs `assembleRelease`, aligns and signs with `apksigner`, verifies the signature, and publishes `boring-<version>.apk`. The release notes show the certificate SHA-256 fingerprint: publish it with your download link so people can check a copy is genuine.

The first release-signed APK cannot update a debug-signed one: testers uninstall the debug build once.

## 4. Google Play

Upload with **Play App Signing** on (default). Your key becomes the *upload key*; Google holds the app-signing key. Play needs an Android App Bundle (`.aab`): run `.\gradlew.bat bundleRelease` in `android\` with the same key, or add a `bundleRelease` step to `release.yml` when you are ready to publish.

## 5. Local release build (optional)

`scripts/android.ps1` builds a debug APK. For a local release build, keep signing settings outside the repo in `%USERPROFILE%\.gradle\gradle.properties` and never in `android/`.
