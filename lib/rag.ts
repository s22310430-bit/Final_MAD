import { KNOWLEDGE_BASE, type KnowledgeDoc } from "@/data/knowledgeBase";

// Daftar kata umum yang diabaikan agar scoring lebih fokus ke kata kunci penting.
const STOP_WORDS = new Set([
  "dan",
  "atau",
  "yang",
  "dengan",
  "untuk",
  "dari",
  "ke",
  "di",
  "ini",
  "itu",
  "apa",
  "bagaimana",
  "the",
  "is",
  "are",
  "to",
  "of",
  "a",
  "an",
]);

function normalize(text: string): string {
  // Membersihkan simbol/kapitalisasi agar proses tokenisasi konsisten.
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(text: string): string[] {
  // Membentuk token query dan membuang stop words.
  return normalize(text)
    .split(" ")
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token));
}

function scoreDocument(queryTokens: string[], doc: KnowledgeDoc): number {
  // Menggabungkan title/tag/content sebagai ruang pencarian dokumen.
  const docText = normalize(
    `${doc.title} ${doc.tags.join(" ")} ${doc.content}`,
  );
  let score = 0;

  for (const token of queryTokens) {
    if (docText.includes(token)) {
      score += 2;
    }

    if (doc.tags.some((tag) => normalize(tag).includes(token))) {
      score += 1;
    }
  }

  return score;
}

export function retrieveRelevantDocs(query: string, limit = 4): KnowledgeDoc[] {
  const tokens = tokenize(query);

  if (tokens.length === 0) {
    // Fallback awal jika query terlalu umum/tidak mengandung token kuat.
    return KNOWLEDGE_BASE.slice(0, limit);
  }

  // Urutkan dokumen berdasarkan skor relevansi tertinggi.
  return [...KNOWLEDGE_BASE]
    .map((doc) => ({ doc, score: scoreDocument(tokens, doc) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((row) => row.doc);
}
