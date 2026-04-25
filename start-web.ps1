#!/usr/bin/env pwsh
# Quick Start - Run app in Web Browser (No Android Setup Needed!)
# Run: .\start-web.ps1

Write-Host ""
Write-Host "========================================"
Write-Host "  Starting App in Web Browser" -ForegroundColor Green
Write-Host "========================================"
Write-Host ""

Set-Location "D:\Final_MAD"

Write-Host "Installing dependencies..." -ForegroundColor Cyan
Write-Host ""

npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "Error during npm install" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "Starting Expo web server..." -ForegroundColor Cyan
Write-Host ""
Write-Host "Browser will open automatically..." -ForegroundColor Gray
Write-Host "Press Ctrl+C to stop" -ForegroundColor Gray
Write-Host ""

npx expo start --web

Read-Host "Press Enter to exit"
