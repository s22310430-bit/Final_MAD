# Opportunity — The Mentorship & AI-Learning Hub

Opportunity adalah aplikasi EdTech dengan 3 peran terpisah:

- **Pelajar**: fokus belajar, AI chatbot, learning path, matchmaking, mentoring, OCR scan.
- **Pengajar**: menerima request mentoring, chat dengan pelajar, dan AI assistant mengajar.
- **Admin**: memantau user, sesi, dan log aktivitas platform.

## Fitur yang sudah ada

### 1) Login 3 Peran (Role-based)

- Login **Pelajar**, **Pengajar**, dan **Admin**.
- Setelah login, user diarahkan ke beranda sesuai perannya.
- Beranda tiap peran terpisah penuh.

### 2) Pelajar (Learner Workspace)

- Dashboard progres dan aksi cepat.
- **Smart Ask AI Chatbot** (Gemini, model terbaik + fallback).
- **AI-Powered Learning Path** adaptif berdasarkan goal karier.
- **On-Demand Mentorship** (kirim request ke pengajar).
- **Library** resource gratis terkurasi.
- **Scan to Learn** (OCR + AI summary + mini quiz).
- **AI Study Group Matchmaking** (K-Means clustering).

### 3) Pengajar (Teacher Workspace)

- Dashboard pengajar dengan ringkasan request.
- Kelola request mentoring (accept/ongoing/completed).
- Chat mentoring per request.
- AI Assistant untuk menyusun materi/strategi mengajar.

### 4) Admin (Admin Workspace)

- Monitoring total pengguna, request, dan sesi.
- Manajemen status akun user (aktif/nonaktif, non-admin).
- Monitoring semua sesi mentoring.
- Laporan log aktivitas platform (login, AI usage, request, sesi).

## AI Integration (Best Model Strategy)

Implementasi chatbot memakai **Google Gemini API** dengan strategi model:

1. Primary: `gemini-2.5-pro` (kualitas terbaik)
2. Fallback: `gemini-2.5-flash`
3. Fallback tambahan: `gemini-1.5-flash`

## Setup

### 1) Install dependency

```bash
npm install
```

### 2) Isi environment variable

File `.env` sudah disiapkan. Isi API key Gemini kamu:

```env
EXPO_PUBLIC_GEMINI_API_KEY=your_real_gemini_api_key
EXPO_PUBLIC_GEMINI_MODEL_PRIMARY=gemini-2.5-pro
EXPO_PUBLIC_GEMINI_MODEL_FALLBACK=gemini-2.5-flash
```

### 3) Jalankan app

```bash
npx expo start
```

## Akun demo login

- **Pelajar**
  - Email: `learner@opportunity.id`
  - Password: `learner123`

- **Pengajar**
  - Email: `teacher@opportunity.id`
  - Password: `teacher123`

- **Admin**
  - Email: `admin@opportunity.id`
  - Password: `admin123`

## Catatan Implementasi

- Data aplikasi disimpan lokal menggunakan `AsyncStorage` untuk demo/prototipe kuliah.
- Untuk production, API key sebaiknya dipindah ke backend agar lebih aman.
