# 📋 Quick Reference Card

## 🚀 Fastest Way to Test (30 seconds)

```bash
cd D:\Final_MAD
npx expo start --web
```

**That's it!** Browser opens automatically. No Android setup needed.

---

## 🎯 For Android Testing

### Option A: Emulator (Recommended)

1. Open Android Studio
2. Device Manager → Click green Play button
3. Wait 2-3 minutes
4. Run:
   ```bash
   npx expo run:android
   ```

### Option B: Physical Phone

1. Enable USB Debugging (Settings → Developer Options → USB Debugging ✓)
2. Plug in via USB
3. Run:
   ```bash
   npx expo run:android
   ```

### Option C: Web (No Android needed)

```bash
npx expo start --web
```

---

## 📂 Helper Scripts

**Windows:**

- `start-web.bat` - Launch app in browser
- `setup-android.bat` - Check Android setup

**PowerShell:**

- `start-web.ps1` - Launch app in browser
- `setup-android.ps1` - Check Android setup (recommended)

**Documentation:**

- `ANDROID_SETUP.md` - Detailed Android setup guide
- `TROUBLESHOOTING.md` - Common errors & solutions

---

## 🔑 Environment Setup

**Replace placeholders in `.env`:**

```
EXPO_PUBLIC_GEMINI_API_KEY=your-actual-api-key-here
EXPO_PUBLIC_GEMINI_MODEL_PRIMARY=gemini-2.5-pro
EXPO_PUBLIC_GEMINI_MODEL_FALLBACK=gemini-2.5-flash
```

Get API key: https://console.cloud.google.com

---

## 🧪 Test Credentials

| Role    | Email                  | Password   |
| ------- | ---------------------- | ---------- |
| Learner | learner@opportunity.id | learner123 |
| Teacher | teacher@opportunity.id | teacher123 |
| Admin   | admin@opportunity.id   | admin123   |

---

## 💡 Tips

- **Slow emulator?** Enable GPU in Device Manager
- **Hot reload?** Press `r` during `npx expo start`
- **All commands?** Press `?` during `npx expo start`
- **Stuck?** Read `TROUBLESHOOTING.md`

---

## ✅ Pre-Launch Checklist

- [ ] Node.js 16+ installed
- [ ] Android Studio installed (for Android testing)
- [ ] `.env` file configured with Gemini API key
- [ ] `npm install` completed
- [ ] Emulator running (if testing Android)
- [ ] Browser ready (if testing web)

---

## 🎬 Start Now!

**Web (fastest):**

```bash
cd D:\Final_MAD && npx expo start --web
```

**Android:**

```bash
cd D:\Final_MAD && npx expo run:android
```

**Physical Phone:**

```bash
cd D:\Final_MAD && npx expo run:android
```

Good luck! 🚀
