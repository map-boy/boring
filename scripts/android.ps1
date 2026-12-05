# Build the web app, sync Capacitor, build a DEBUG APK with the project's own
# android\gradlew.bat, then install it with adb if a device is connected.
# Usage (from the repo root):  .\scripts\android.ps1
# ASCII only. Safe to run many times.

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

Write-Host '1/5 Building web app...'
npm run build
if ($LASTEXITCODE -ne 0) { throw 'Web build failed.' }

if (-not (Test-Path 'android\gradlew.bat')) {
    Write-Host '2/5 Creating Android project (first time)...'
    npx cap add android
    if ($LASTEXITCODE -ne 0) { throw 'npx cap add android failed.' }
} else {
    Write-Host '2/5 Android project exists.'
}

Write-Host '3/5 Locking app to portrait...'
$manifest = Join-Path $root 'android\app\src\main\AndroidManifest.xml'
$xml = [IO.File]::ReadAllText($manifest)
if ($xml -notmatch 'screenOrientation') {
    $xml = [regex]::Replace($xml, '<activity\b', '<activity android:screenOrientation="portrait"', 1)
    [IO.File]::WriteAllText($manifest, $xml, (New-Object Text.UTF8Encoding $false))
    Write-Host '    OK  portrait added'
} else {
    Write-Host '    SKIP already set'
}

Write-Host '    Copying native code (keep-awake plugin)...'
$javaDir = Join-Path $root 'android\app\src\main\java\rw\boring\app'
New-Item -ItemType Directory -Force -Path $javaDir | Out-Null
Copy-Item -Force (Join-Path $root 'native\android\*.java') $javaDir

Write-Host '4/5 Syncing and building debug APK...'
npx cap sync android
if ($LASTEXITCODE -ne 0) { throw 'npx cap sync failed.' }
Push-Location android
try {
    .\gradlew.bat assembleDebug
    if ($LASTEXITCODE -ne 0) { throw 'Gradle build failed.' }
} finally {
    Pop-Location
}

$apk = Join-Path $root 'android\app\build\outputs\apk\debug\app-debug.apk'
$mb = [math]::Round((Get-Item $apk).Length / 1MB, 2)
Write-Host "    APK: $apk ($mb MB)"
if ($mb -gt 15) { Write-Warning 'APK is over the 15 MB target.' }

Write-Host '5/5 Installing...'
$devices = @(adb devices | Select-String "`tdevice$")
if ($devices.Count -eq 0) {
    Write-Host "No device connected. Later: adb install -r `"$apk`""
    exit 0
}
adb install -r $apk
if ($LASTEXITCODE -ne 0) { throw 'adb install failed.' }
Write-Host 'Done. Open "boring" on your phone.'
