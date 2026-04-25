@echo off
REM Setup Android Development Environment for Windows
REM Run as Administrator for best results

echo.
echo ========================================
echo  Android Setup Helper for Windows
echo ========================================
echo.

REM Check if adb exists
echo [1] Checking for Android SDK...
where adb >nul 2>nul
if %errorlevel% neq 0 (
    echo   ❌ Android SDK/ADB not found
    echo   SOLUSI: Klik ANDROID_SETUP.md untuk panduan instalasi Android Studio
    pause
    exit /b 1
) else (
    echo   ✓ Android SDK found
)

REM Check if devices are connected
echo.
echo [2] Scanning for Android devices/emulators...
adb devices > temp_devices.txt
findstr /v "List of" temp_devices.txt > temp_devices_filtered.txt

REM Count devices
for /f %%i in ('find /c /v "" ^< temp_devices_filtered.txt') do set device_count=%%i

if %device_count% leq 1 (
    echo   ⚠ No Android device/emulator detected
    echo.
    echo   OPSI TERBAIK:
    echo   1. Buka Android Studio ^> Tools ^> Virtual Device Manager ^> Click Play
    echo   2. Tunggu emulator boot (2-3 menit)
    echo   3. Jalankan: npx expo run:android
    echo.
) else (
    echo   ✓ Found %device_count% device(s)
    echo.
    type temp_devices_filtered.txt
    echo.
    echo   ✓ Ready to run! Execute:
    echo   npx expo run:android
)

REM Check ANDROID_HOME
echo.
echo [3] Checking ANDROID_HOME...
if "%ANDROID_HOME%"=="" (
    echo   ⚠ ANDROID_HOME not set
    echo   Setting it now...
    setx ANDROID_HOME "%LOCALAPPDATA%\Android\Sdk"
    echo   ✓ ANDROID_HOME set. Restart PowerShell/Terminal to apply.
) else (
    echo   ✓ ANDROID_HOME = %ANDROID_HOME%
)

REM Cleanup
del temp_devices.txt 2>nul
del temp_devices_filtered.txt 2>nul

echo.
echo ========================================
echo  Done!
echo ========================================
echo.
pause
