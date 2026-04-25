// Daftar kategori domain mentor untuk filter/labeling di fitur mentoring.
export const MENTOR_CATEGORIES = [
  "Matematika",
  "Pemrograman",
  "Data Science",
  "UI/UX",
  "Bahasa Inggris",
  "Sains",
  "Seni",
] as const;

export type MentorCategory = (typeof MENTOR_CATEGORIES)[number];
