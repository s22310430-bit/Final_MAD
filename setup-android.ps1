# Android Development Environment Setup for Windows (PowerShell)
# Run in PowerShell as Administrator

Write-Host ""
Write-Host "========================================"
Write-Host "  Android Setup Helper (PowerShell)" -ForegroundColor Green
Write-Host "========================================"
Write-Host ""

# ====== 1. Check ADB =====
Write-Host "[1] Scanning for Android SDK..." -ForegroundColor Yellow

$adbPath = Get-Command adb -ErrorAction SilentlyContinue

if ($null -eq $adbPath) {
    Write-Host "   ❌ Android SDK/ADB not found" -ForegroundColor Red
    Write-Host ""
    Write-Host "   ACTION: Install Android Studio from https://developer.android.com/studio" -ForegroundColor Cyan
    Write-Host ""
    exit 1
}
else {
    Write-Host "   ✓ Android SDK found" -ForegroundColor Green
    Write-Host "   Location: $($adbPath.Source)" -ForegroundColor Gray
}

# ====== 2. List Devices =====
Write-Host ""
Write-Host "[2] Scanning for Android devices/emulators..." -ForegroundColor Yellow

$devices = adb devices | Select-Object -Skip 1 | Where-Object { $_ -match '\S' }
$deviceCount = ($devices | Measure-Object).Count

if ($deviceCount -eq 0) {
    Write-Host "   ⚠ No Android device/emulator found" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "   QUICK FIX:" -ForegroundColor Cyan
    Write-Host "   1. Open Android Studio"
    Write-Host "   2. Tools → Virtual Device Manager"
    Write-Host "   3. Click the green Play button to start emulator"
    Write-Host "   4. Wait 2-3 minutes for emulator to boot"
    Write-Host "   5. Then run: npx expo run:android"
    Write-Host ""
}
else {
    Write-Host "   ✓ Found $deviceCount device(s)" -ForegroundColor Green
    Write-Host ""
    
    foreach ($device in $devices) {
        $parts = $device -split '\s+'
        if ($parts.Count -ge 2) {
            Write-Host "      Device: $($parts[0]) - $($parts[1])" -ForegroundColor Gray
        }
    }
    
    Write-Host ""
    Write-Host "   ✓ Ready to deploy! Run:" -ForegroundColor Green
    Write-Host "   npx expo run:android" -ForegroundColor Cyan
}

# ====== 3. Check ANDROID_HOME =====
Write-Host ""
Write-Host "[3] Checking ANDROID_HOME environment variable..." -ForegroundColor Yellow

if ([string]::IsNullOrEmpty($env:ANDROID_HOME)) {
    Write-Host "   ⚠ ANDROID_HOME not set" -ForegroundColor Yellow
    
    $defaultPath = "$env:LOCALAPPDATA\Android\Sdk"
    
    if (Test-Path $defaultPath) {
        Write-Host "   Setting ANDROID_HOME to: $defaultPath" -ForegroundColor Cyan
        [Environment]::SetEnvironmentVariable("ANDROID_HOME", $defaultPath, "User")
        Write-Host "   ✓ ANDROID_HOME configured" -ForegroundColor Green
        Write-Host "   📝 Close and reopen PowerShell for changes to take effect" -ForegroundColor Gray
    }
    else {
        Write-Host "   ⚠ Default Android SDK path not found at: $defaultPath" -ForegroundColor Yellow
        Write-Host "   💡 Install Android Studio first" -ForegroundColor Cyan
    }
}
else {
    Write-Host "   ✓ ANDROID_HOME is set" -ForegroundColor Green
    Write-Host "   Value: $env:ANDROID_HOME" -ForegroundColor Gray
}

# ====== 4. Check npm/expo =====
Write-Host ""
Write-Host "[4] Checking Expo CLI..." -ForegroundColor Yellow

$expoCheck = npm list -g expo-cli 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✓ Expo CLI is installed" -ForegroundColor Green
}
else {
    Write-Host "   ⚠ Expo CLI might not be installed globally" -ForegroundColor Yellow
    Write-Host "   💡 Install with: npm install -g expo-cli" -ForegroundColor Cyan
}

# ====== Summary =====
Write-Host ""
Write-Host "========================================"
Write-Host "  Summary" -ForegroundColor Green
Write-Host "========================================"
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "1. If emulator running: npx expo run:android" -ForegroundColor White
Write-Host "2. If no emulator: Start one via Android Studio first" -ForegroundColor White
Write-Host "3. Alternative (no emulator needed): npx expo start --web" -ForegroundColor Gray
Write-Host ""
