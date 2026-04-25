# 🚀 Android Development Setup - Langkah Cepat

## ⚡ OPSI TERCEPAT: Jalankan di Web Browser (Tanpa Emulator)

```bash
cd D:\Final_MAD
npm install
npx expo start --web
```

Ini akan membuka app di browser Chrome Anda **dalam 30 detik** tanpa setup Android!

---

## ✅ Pilihan 1: Android Emulator (Rekomendasi Penuh)

### Step 1: Install Android Studio

1. Download: https://developer.android.com/studio
2. Jalankan installer `.exe`
3. Pilih **Custom Installation**
4. Centang:
   - Android SDK
   - Android SDK Platform
   - Android Virtual Device

### Step 2: Buka Android Studio

1. **File → Settings → Languages & Frameworks → Android SDK**
2. Tab **SDK Platforms**: Pilih **Android 14** (API 34) ✓
3. Tab **SDK Tools**: Pastikan terinstall:
   - Android SDK Build Tools (latest)
   - Android Emulator
4. Klik **Apply → OK** (tunggu 5-10 menit untuk download)

### Step 3: Buat Virtual Device

1. **File → New → Virtual Device**
2. Pilih **Pixel 6** atau **Pixel 6 Pro**
3. Pilih **API 34** (Android 14)
4. Klik **Next → Finish**

### Step 4: Jalankan Emulator

1. Di Android Studio: **Tools → Virtual Device Manager**
2. Cari device yang baru dibuat, klik tombol **Play** (segitiga hijau)
3. Tunggu 1-2 menit sampai emulator fully booted

### Step 5: Run App

```bash
cd D:\Final_MAD
npx expo run:android
```

Tunggu 2-3 menit, app akan install & launch otomatis di emulator!

---

## ✅ Pilihan 2: Physical Android Device (Cepat)

### Setup Device

1. **Settings → About Phone → Build Number** (tap 7x)
2. Kembali ke Settings → **Developer Options**
3. Centang **USB Debugging**
4. Colok ke laptop via USB → Pilih **"Transfer files / USB Debugging"** saat diminta
5. Buka terminal:
   ```bash
   adb devices
   ```
   Pastikan device muncul dengan label **device** (bukan unauthorized)

### Run App

```bash
cd D:\Final_MAD
npx expo run:android
```

---

## 🛠️ Troubleshooting

### Error: "sdkmanager not found"

**Solusi:** Set ANDROID_HOME environment variable:

**Windows PowerShell:**

```powershell
[Environment]::SetEnvironmentVariable("ANDROID_HOME", "C:\Users\YourUsername\AppData\Local\Android\Sdk", "User")
# Restart PowerShell setelah ini
```

Ganti `YourUsername` dengan username Windows Anda.

### Error: "emulator/emulator not found"

**Solusi:** Update Android SDK:

1. Buka Android Studio
2. **Tools → SDK Manager**
3. Tab SDK Tools → Update **Android Emulator** ke versi terbaru

### Device Offline / Unauthorized

```bash
adb kill-server
adb start-server
adb devices
```

Tekan **Allow** di phone Anda saat diminta.

---

## 📱 Testing Checklist

Setelah app running:

1. ✓ Login dengan: `learner@opportunity.id` / `learner123`
2. ✓ Verifikasi tema dark muncul dengan baik
3. ✓ Test navigation antar tab
4. ✓ Klik salah satu fitur AI (chatbot, learning path)

---

## 💡 Pro Tips

- **Emulator lambat?** Aktifkan GPU acceleration:
  - Buka AVD Manager
  - Edit device → Advanced Settings
  - Graphics: **Hardware** (bukan Software)

- **Hemat SSD space?** Gunakan Genymotion emulator (lebih ringan):
  - Download: https://www.genymotion.com/
  - Free tier tersedia

- **Develop faster:** Pastikan hot reload aktif:
  ```bash
  npx expo start
  # Tekan 'a' untuk Android
  ```

---

## 🚀 Ready?

Pilih salah satu opsi di atas dan jalankan. **Opsi web paling cepat untuk testing!**

Hubungi jika stuck 😊
