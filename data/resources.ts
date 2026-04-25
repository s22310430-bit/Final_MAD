export type LearningTrack =
  | "web-development"
  | "mobile-development"
  | "data-science"
  | "ui-ux";

export type LearningResource = {
  id: string;
  title: string;
  track: LearningTrack;
  level: "Beginner" | "Intermediate" | "Advanced";
  type: "Video" | "Course" | "Docs" | "Practice";
  url: string;
  description: string;
};

// Master list resource gratis lintas track untuk library dan learning path.
export const LEARNING_RESOURCES: LearningResource[] = [
  {
    id: "lr-1",
    title: "MDN - Learn HTML",
    track: "web-development",
    level: "Beginner",
    type: "Docs",
    url: "https://developer.mozilla.org/en-US/docs/Learn/HTML",
    description: "Dokumentasi HTML paling lengkap untuk fondasi web.",
  },
  {
    id: "lr-2",
    title: "freeCodeCamp Responsive Web Design",
    track: "web-development",
    level: "Beginner",
    type: "Course",
    url: "https://www.freecodecamp.org/learn/",
    description: "Belajar HTML dan CSS interaktif secara gratis.",
  },
  {
    id: "lr-3",
    title: "JavaScript.info",
    track: "web-development",
    level: "Intermediate",
    type: "Docs",
    url: "https://javascript.info/",
    description: "Materi JavaScript modern dari dasar sampai lanjut.",
  },
  {
    id: "lr-4",
    title: "React Documentation",
    track: "web-development",
    level: "Intermediate",
    type: "Docs",
    url: "https://react.dev/learn",
    description: "Referensi resmi React untuk praktik terbaik.",
  },
  {
    id: "lr-5",
    title: "Expo Tutorial",
    track: "mobile-development",
    level: "Beginner",
    type: "Course",
    url: "https://docs.expo.dev/tutorial/introduction/",
    description: "Tutorial langkah demi langkah membuat app React Native.",
  },
  {
    id: "lr-6",
    title: "React Native Docs",
    track: "mobile-development",
    level: "Intermediate",
    type: "Docs",
    url: "https://reactnative.dev/docs/getting-started",
    description: "Dokumentasi API React Native resmi.",
  },
  {
    id: "lr-7",
    title: "Kaggle Intro to Machine Learning",
    track: "data-science",
    level: "Beginner",
    type: "Course",
    url: "https://www.kaggle.com/learn/intro-to-machine-learning",
    description: "Kursus gratis ML dasar berbasis notebook.",
  },
  {
    id: "lr-8",
    title: "Pandas Documentation",
    track: "data-science",
    level: "Intermediate",
    type: "Docs",
    url: "https://pandas.pydata.org/docs/",
    description: "Belajar manipulasi data tabular menggunakan pandas.",
  },
  {
    id: "lr-9",
    title: "Google UX Design (audit)",
    track: "ui-ux",
    level: "Beginner",
    type: "Course",
    url: "https://www.coursera.org/professional-certificates/google-ux-design",
    description: "Dasar alur UX dari riset sampai prototipe.",
  },
  {
    id: "lr-10",
    title: "Nielsen Norman Group Articles",
    track: "ui-ux",
    level: "Intermediate",
    type: "Docs",
    url: "https://www.nngroup.com/articles/",
    description: "Kumpulan artikel UX terapan.",
  },
  {
    id: "lr-11",
    title: "Frontend Mentor",
    track: "web-development",
    level: "Intermediate",
    type: "Practice",
    url: "https://www.frontendmentor.io/",
    description: "Latihan proyek frontend berbasis brief nyata.",
  },
  {
    id: "lr-12",
    title: "LeetCode Practice",
    track: "data-science",
    level: "Intermediate",
    type: "Practice",
    url: "https://leetcode.com/",
    description: "Latihan problem solving dan algoritma.",
  },
];

// Kata kunci untuk memetakan goal user ke track belajar paling relevan.
const TRACK_KEYWORDS: Record<LearningTrack, string[]> = {
  "web-development": [
    "web",
    "frontend",
    "backend",
    "fullstack",
    "website",
    "javascript",
  ],
  "mobile-development": ["mobile", "android", "ios", "react native", "flutter"],
  "data-science": ["data", "machine learning", "analyst", "ai", "python"],
  "ui-ux": ["ui", "ux", "design", "figma", "desain"],
};

export function inferTrackFromGoal(goal: string): LearningTrack {
  // Normalisasi teks agar pencocokan keyword stabil.
  const normalized = goal.toLowerCase();

  for (const [track, keywords] of Object.entries(TRACK_KEYWORDS) as Array<
    [LearningTrack, string[]]
  >) {
    if (keywords.some((keyword) => normalized.includes(keyword))) {
      return track;
    }
  }

  return "web-development";
}
