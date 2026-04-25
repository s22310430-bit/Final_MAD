# 🔧 Troubleshooting Guide

## ❌ Problem: "No Android connected device found"

### Quick Diagnostic

Run this to see what's missing:

```powershell
# PowerShell (as Admin)
.\setup-android.ps1
```

Or batch:

```batch
setup-android.bat
```

---

## ✅ Solution 1: Start Android Emulator

### Steps:

1. **Open Android Studio** (Desktop icon atau Start Menu)
2. **Wait for it to load** (may take 1-2 min)
3. Click **Device Manager** or **Tools → Device Manager**
4. Find your virtual device (e.g., "Pixel 6 API 34")
5. Click the **Green Play Button** ▶
6. **Wait 2-3 minutes** for emulator to fully boot

### Verification:

```bash
adb devices
```

Should show something like:

```
List of attached devices
emulator-5554          device
```

### Then Run:

```bash
cd D:\Final_MAD
npx expo run:android
```

---

## ✅ Solution 2: Use Physical Phone

### Prerequisites:

- USB cable
- Phone with Android 7.0+

### Enable USB Debugging:

**Android 12+:**

1. Settings → **About Phone**
2. Tap **Build Number** 7x repeatedly
3. A toast "Developer mode enabled" appears
4. Go back to Settings → **Developer Options**
5. Enable **USB Debugging** ✓

**Android 11 and below:**

1. Settings → **Developer Options**
   - If doesn't exist: About Phone → Build Number (tap 7x)
2. Enable **USB Debugging** ✓

### Connect & Test:

```bash
adb devices
```

Should show:

```
List of attached devices
192.168.1.50:5555     device
```

(or similar device ID)

### If shows "unauthorized":

1. Check phone screen - tap **"Allow USB Debugging"** prompt
2. Try again:
   ```bash
   adb devices
   ```

### Run App:

```bash
cd D:\Final_MAD
npx expo run:android
```

---

## ✅ Solution 3: Use Web Browser (FASTEST - No Setup!)

No Android setup needed:

```bash
cd D:\Final_MAD
npx expo start --web
```

**Opens browser in 10 seconds, fully functional!**

---

## 🆘 Common Errors & Fixes

### Error: "Android SDK location not found"

**Fix 1:** Set ANDROID_HOME manually

```powershell
# PowerShell (Run as Admin)
[Environment]::SetEnvironmentVariable("ANDROID_HOME", "C:\Users\YOUR_USERNAME\AppData\Local\Android\Sdk", "User")
```

Replace `YOUR_USERNAME` with your Windows username.

**Fix 2:** Check if SDK exists

```bash
# Check if this path has 'platforms' folder
dir "%LOCALAPPDATA%\Android\Sdk"
```

If empty, reinstall Android Studio.

---

### Error: "sdkmanager not found" or "emulator not found"

**Quick Fix:**

```bash
adb kill-server
adb start-server
```

**Full Fix:** Update Android SDK

1. Open Android Studio
2. **Tools → SDK Manager**
3. Tab **SDK Tools**
4. Check latest:
   - Android SDK Build Tools
   - Android Emulator
   - Platform Tools
5. Click **Apply** and wait

---

### Error: "adb: command not found"

**Fix:** ADB not in PATH

```powershell
# Check if ADB exists
Test-Path "C:\Users\$env:USERNAME\AppData\Local\Android\Sdk\platform-tools"

# If not, add to PATH (PowerShell as Admin)
[Environment]::SetEnvironmentVariable(
    "Path",
    $env:Path + ";C:\Users\$env:USERNAME\AppData\Local\Android\Sdk\platform-tools",
    "User"
)

# Restart PowerShell after this
```

---

### Error: "Device is offline" or "Unauthorized"

**Device offline:**

```bash
adb kill-server
adb start-server
adb devices
```

**Device unauthorized:**

1. Disconnect USB cable
2. On phone: Settings → Developer Options → Revoke USB debugging
3. Reconnect USB
4. Tap **Allow** when prompted
5. Try again:
   ```bash
   adb devices
   ```

---

### Error: "Emulator won't start" (Black screen 5+ min)

**Try:**

```bash
# Kill all emulator processes
taskkill /IM qemu-system-x86_64.exe /F 2>nul
taskkill /IM qemu-system-arm64.exe /F 2>nul

# Restart from Android Studio Device Manager
```

**If still broken:**

1. Android Studio → **Device Manager**
2. Right-click emulator → **Wipe Data**
3. Click Play again

---

### Error: "Gradle build failed"

```bash
# Clean build
cd D:\Final_MAD
npx expo prebuild --clean
npx expo run:android
```

---

### Slow Emulator?

**Enable GPU Acceleration:**

1. Android Studio → **Device Manager**
2. Right-click device → **Edit**
3. Under Graphics: Select **Hardware** (not Software)
4. Restart emulator

---

## ⚡ Quick Commands Reference

```bash
# List connected devices
adb devices

# Clear app cache
adb shell pm clear com.anonymous.Latihan_MADE

# View app logs
adb logcat

# Restart ADB server
adb kill-server && adb start-server

# Run in web (no emulator needed!)
npx expo start --web

# Run on Android (with emulator/device)
npx expo run:android

# Run on specific device
npx expo run:android --device

# Clear Expo cache
npx expo start --clear
```

---

## 🆘 Still Stuck?

1. **Check Android Studio is installed:**

   ```bash
   where javac
   ```

2. **Java version (need Java 11+):**

   ```bash
   java -version
   ```

3. **NodeJS version (need 16+):**

   ```bash
   node --version
   ```

4. **Expo version:**

   ```bash
   npx expo --version
   ```

5. **Try clean slate:**
   ```bash
   cd D:\Final_MAD
   rm -r node_modules
   rm package-lock.json
   npm install
   npx expo start --web
   ```

---

## 📞 Support

If nothing works:

1. **Web version working?** `npx expo start --web`
2. **Screenshot of error** with full command output
3. **Your setup:**
   - Windows version: `winver`
   - Android Studio version: Help → About
   - Node version: `node --version`

Then you can debug systematically! 💪
