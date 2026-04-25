export type KnowledgeDoc = {
  id: string;
  title: string;
  tags: string[];
  content: string;
};

// Dataset dokumen yang jadi referensi konteks chatbot (retrieval source).
export const KNOWLEDGE_BASE: KnowledgeDoc[] = [
  {
    id: "kb-1",
    title: "Active Recall dan Spaced Repetition",
    tags: ["study", "memory", "learning"],
    content:
      "Active recall adalah metode belajar dengan memanggil informasi dari memori tanpa melihat catatan. Gabungkan dengan spaced repetition agar materi dipelajari ulang pada interval terjadwal.",
  },
  {
    id: "kb-2",
    title: "Dasar Roadmap Web Developer",
    tags: ["web", "html", "css", "javascript", "react"],
    content:
      "Urutan belajar web developer yang efektif: HTML, CSS, JavaScript, Git/GitHub, HTTP dan API, framework frontend seperti React, lalu backend dan database.",
  },
  {
    id: "kb-3",
    title: "Teknik Debugging untuk Pemula",
    tags: ["debugging", "coding", "programming"],
    content:
      "Mulai dari reproduksi bug, baca error message sampai akhir, cek input-output, tambahkan logging terarah, dan ubah kode sedikit demi sedikit untuk menguji hipotesis.",
  },
  {
    id: "kb-4",
    title: "Belajar Data Science dari Nol",
    tags: ["data", "python", "statistics", "machine learning"],
    content:
      "Fondasi data science mencakup Python, manipulasi data dengan pandas, visualisasi data, statistik dasar, dan machine learning dasar seperti regresi dan klasifikasi.",
  },
  {
    id: "kb-5",
    title: "Prinsip UI/UX untuk Produk Edukasi",
    tags: ["ui", "ux", "design", "edtech"],
    content:
      "Produk edukasi sebaiknya memiliki navigasi sederhana, tujuan belajar yang jelas, indikator progres, dan feedback cepat agar pengguna tetap termotivasi.",
  },
  {
    id: "kb-6",
    title: "Cara Menyiapkan Portofolio Pelajar TI",
    tags: ["portfolio", "career", "project"],
    content:
      "Portofolio yang kuat harus menampilkan masalah yang diselesaikan, arsitektur solusi, dampak, dan demo proyek. Sertakan dokumentasi dan lesson learned.",
  },
  {
    id: "kb-7",
    title: "Etika Penggunaan AI dalam Belajar",
    tags: ["ai", "ethics", "education"],
    content:
      "AI sebaiknya dipakai untuk memahami konsep, mengecek pemahaman, dan mempercepat eksplorasi, bukan untuk menyalin jawaban tanpa proses belajar.",
  },
  {
    id: "kb-8",
    title: "Dasar K-Means Clustering",
    tags: ["kmeans", "clustering", "ml"],
    content:
      "K-Means membagi data ke dalam K kelompok berdasarkan jarak terdekat ke centroid. Algoritma berjalan iteratif: assign cluster lalu update centroid hingga stabil.",
  },
];
