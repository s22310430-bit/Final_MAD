@echo off
REM Quick Start - Run app in Web Browser (No Android Setup Needed!)
REM This is the FASTEST way to test your app

cd /d D:\Final_MAD

echo.
echo ========================================
echo  Running App in Web Browser
echo ========================================
echo.
echo Installing dependencies...
echo.

call npm install

if %errorlevel% neq 0 (
    echo Error during npm install
    pause
    exit /b 1
)

echo.
echo Starting Expo web server...
echo.
echo Browser will open automatically in 10 seconds...
echo Press Ctrl+C to stop.
echo.

npx expo start --web

pause
