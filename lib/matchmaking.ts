import { inferTrackFromGoal, type LearningTrack } from "@/data/resources";

export type LearnerLevel = "Beginner" | "Intermediate" | "Advanced";

export type LearnerProfile = {
  id: string;
  name: string;
  goal: string;
  level: LearnerLevel;
  hoursPerWeek: number;
  availability: string;
};

export type MatchResult = {
  clusterName: string;
  confidence: number;
  peers: LearnerProfile[];
  sprintPlan: string[];
};

const TRACKS: LearningTrack[] = [
  "web-development",
  "mobile-development",
  "data-science",
  "ui-ux",
];

const LEVEL_VALUE: Record<LearnerLevel, number> = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

// Data simulasi learner sebagai basis clustering demo.
const SAMPLE_LEARNERS: LearnerProfile[] = [
  {
    id: "learner-1",
    name: "Nadia",
    goal: "Menjadi frontend web developer",
    level: "Beginner",
    hoursPerWeek: 8,
    availability: "Senin, Rabu, Jumat malam",
  },
  {
    id: "learner-2",
    name: "Raka",
    goal: "Belajar React Native untuk internship",
    level: "Intermediate",
    hoursPerWeek: 10,
    availability: "Selasa, Kamis malam",
  },
  {
    id: "learner-3",
    name: "Sinta",
    goal: "Karier data analyst",
    level: "Beginner",
    hoursPerWeek: 6,
    availability: "Akhir pekan pagi",
  },
  {
    id: "learner-4",
    name: "Arif",
    goal: "Meningkatkan UI/UX portfolio",
    level: "Intermediate",
    hoursPerWeek: 7,
    availability: "Senin dan Kamis sore",
  },
  {
    id: "learner-5",
    name: "Mira",
    goal: "Menjadi fullstack web developer",
    level: "Intermediate",
    hoursPerWeek: 12,
    availability: "Hampir setiap malam",
  },
];

function toOneHotTrack(track: LearningTrack): number[] {
  // Encode track menjadi vector one-hot agar bisa diproses numerik.
  return TRACKS.map((item) => (item === track ? 1 : 0));
}

function toVector(profile: LearnerProfile): number[] {
  // Konversi profil learner ke feature vector [level, hours, track one-hot].
  const level = LEVEL_VALUE[profile.level] / 3;
  const hours = Math.min(profile.hoursPerWeek / 20, 1);
  const track = inferTrackFromGoal(profile.goal);

  return [level, hours, ...toOneHotTrack(track)];
}

function distance(a: number[], b: number[]): number {
  // Euclidean distance untuk mengukur kemiripan antar profil.
  return Math.sqrt(a.reduce((sum, value, i) => sum + (value - b[i]) ** 2, 0));
}

function centroid(vectors: number[][]): number[] {
  if (vectors.length === 0) {
    return [];
  }

  const dim = vectors[0].length;
  const sums = Array(dim).fill(0) as number[];

  for (const vector of vectors) {
    for (let i = 0; i < dim; i += 1) {
      sums[i] += vector[i];
    }
  }

  return sums.map((item) => item / vectors.length);
}

function kMeans(vectors: number[][], k: number, maxIteration = 12): number[] {
  // Inisialisasi centroid awal dari beberapa vector terdepan.
  const centers = vectors.slice(0, k).map((vector) => [...vector]);
  const assignments = Array(vectors.length).fill(0) as number[];

  for (let iteration = 0; iteration < maxIteration; iteration += 1) {
    let changed = false;

    for (let i = 0; i < vectors.length; i += 1) {
      let bestCluster = 0;
      let bestDistance = Number.POSITIVE_INFINITY;

      for (let c = 0; c < centers.length; c += 1) {
        const currentDistance = distance(vectors[i], centers[c]);
        if (currentDistance < bestDistance) {
          bestDistance = currentDistance;
          bestCluster = c;
        }
      }

      if (assignments[i] !== bestCluster) {
        assignments[i] = bestCluster;
        changed = true;
      }
    }

    if (!changed && iteration > 0) {
      break;
    }

    for (let c = 0; c < k; c += 1) {
      // Update centroid berdasarkan rata-rata anggota cluster terbaru.
      const clusterVectors = vectors.filter((_, i) => assignments[i] === c);
      if (clusterVectors.length > 0) {
        centers[c] = centroid(clusterVectors);
      }
    }
  }

  return assignments;
}

function clusterTitle(track: LearningTrack): string {
  switch (track) {
    case "web-development":
      return "Web Builders Circle";
    case "mobile-development":
      return "Mobile Makers Squad";
    case "data-science":
      return "Data Explorers Pod";
    case "ui-ux":
      return "Design Thinkers Guild";
    default:
      return "Opportunity Study Group";
  }
}

export function findStudyGroup(input: {
  goal: string;
  level: LearnerLevel;
  hoursPerWeek: number;
}): MatchResult {
  // Profil user aktif yang ingin dicocokkan ke cluster belajar.
  const you: LearnerProfile = {
    id: "you",
    name: "You",
    goal: input.goal,
    level: input.level,
    hoursPerWeek: input.hoursPerWeek,
    availability: "Atur bersama tim",
  };

  const learners = [...SAMPLE_LEARNERS, you];
  const vectors = learners.map(toVector);
  const assignments = kMeans(vectors, 3);

  const yourIndex = learners.findIndex((item) => item.id === "you");
  const yourCluster = assignments[yourIndex];

  let peers = learners.filter(
    (item, index) => assignments[index] === yourCluster && item.id !== "you",
  );

  if (peers.length === 0) {
    // Fallback nearest-neighbor jika cluster tidak punya peer selain user sendiri.
    peers = SAMPLE_LEARNERS.map((item) => ({
      item,
      d: distance(toVector(item), vectors[yourIndex]),
    }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
      .map((entry) => entry.item);
  }

  const avgDistance =
    peers.length > 0
      ? peers
          .map((item) => distance(toVector(item), vectors[yourIndex]))
          .reduce((sum, value) => sum + value, 0) / peers.length
      : 1;

  const confidence = Math.max(0.4, Math.min(0.98, 1 - avgDistance / 2));

  return {
    clusterName: clusterTitle(inferTrackFromGoal(input.goal)),
    confidence,
    peers,
    sprintPlan: [
      "Minggu 1: selaraskan target belajar dan pembagian topik.",
      "Minggu 2: pair-learning + code review/peer review.",
      "Minggu 3: mini project, presentasi, dan evaluasi progres.",
    ],
  };
}
