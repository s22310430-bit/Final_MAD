import { LEARNING_RESOURCES, inferTrackFromGoal } from "@/data/resources";
import { retrieveRelevantDocs } from "@/lib/rag";

type ChatRole = "user" | "assistant";

export type ChatHistory = {
  role: ChatRole;
  text: string;
};

export type TutorAnswer = {
  text: string;
  modelUsed: string;
  references: string[];
};

export type GeneratedPathStep = {
  week: number;
  focus: string;
  goals: string[];
  resources: Array<{ title: string; url: string; type: string }>;
  task: string;
};

export type GeneratedPath = {
  title: string;
  summary: string;
  estimatedWeeks: number;
  steps: GeneratedPathStep[];
  modelUsed: string;
};

export type ScanResult = {
  detectedText: string;
  summary: string;
  keyPoints: string[];
  quiz: Array<{ question: string; answer: string }>;
  modelUsed: string;
};

type GeminiPart = {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
};

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: GeminiPart[];
    };
  }>;
  promptFeedback?: {
    blockReason?: string;
  };
  error?: {
    message?: string;
  };
};

const ENV = ((
  globalThis as { process?: { env?: Record<string, string | undefined> } }
).process?.env ?? {}) as Record<string, string | undefined>;

// Urutan model default dari kualitas tertinggi ke fallback ringan.
const DEFAULT_MODELS = [
  "gemini-2.5-pro",
  "gemini-2.5-flash",
  "gemini-1.5-flash",
];
const REQUEST_TIMEOUT_MS = 45000;

function getApiKey(): string {
  const key = ENV.EXPO_PUBLIC_GEMINI_API_KEY;
  if (!key || key.includes("replace_with")) {
    throw new Error(
      "API key Gemini belum diset. Isi EXPO_PUBLIC_GEMINI_API_KEY di file .env lalu restart Expo.",
    );
  }
  return key;
}

function getModelCandidates(): string[] {
  // Menggabungkan model env + default sambil menghindari duplikasi.
  const primary = ENV.EXPO_PUBLIC_GEMINI_MODEL_PRIMARY;
  const fallback = ENV.EXPO_PUBLIC_GEMINI_MODEL_FALLBACK;

  return [
    ...new Set([primary, fallback, ...DEFAULT_MODELS].filter(Boolean)),
  ] as string[];
}

function extractTextFromGemini(payload: GeminiResponse): string {
  // Mengambil semua part text dari kandidat pertama respons Gemini.
  const text = payload.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("\n")
    .trim();

  if (!text) {
    if (payload.promptFeedback?.blockReason) {
      throw new Error(
        `Permintaan diblokir oleh safety policy: ${payload.promptFeedback.blockReason}`,
      );
    }
    throw new Error("Model tidak mengembalikan jawaban teks.");
  }

  return text;
}

async function callGemini(options: {
  apiKey: string;
  model: string;
  systemInstruction: string;
  prompt: string;
  history?: ChatHistory[];
  temperature?: number;
  maxOutputTokens?: number;
  image?: { base64Data: string; mimeType: string };
}): Promise<{ text: string; modelUsed: string }> {
  // Satu kali eksekusi ke model spesifik.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const history = (options.history ?? []).map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.text }],
    }));

    const userParts: GeminiPart[] = [{ text: options.prompt }];
    if (options.image) {
      userParts.push({
        inlineData: {
          mimeType: options.image.mimeType,
          data: options.image.base64Data,
        },
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${options.model}:generateContent?key=${options.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: options.systemInstruction }],
          },
          contents: [...history, { role: "user", parts: userParts }],
          generationConfig: {
            temperature: options.temperature ?? 0.3,
            maxOutputTokens: options.maxOutputTokens ?? 1200,
            topP: 0.95,
          },
        }),
        signal: controller.signal,
      },
    );

    const payload = (await response.json()) as GeminiResponse;

    if (!response.ok) {
      throw new Error(payload.error?.message ?? `HTTP ${response.status}`);
    }

    return {
      text: extractTextFromGemini(payload),
      modelUsed: options.model,
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function generateGemini(options: {
  systemInstruction: string;
  prompt: string;
  history?: ChatHistory[];
  temperature?: number;
  maxOutputTokens?: number;
  image?: { base64Data: string; mimeType: string };
}): Promise<{ text: string; modelUsed: string }> {
  // Fail-fast: cek API key sekali di awal agar pesan error tidak berulang.
  const apiKey = getApiKey();

  // Strategi fallback: coba model satu per satu sampai ada yang berhasil.
  const models = getModelCandidates();
  const errors: string[] = [];

  for (const model of models) {
    try {
      return await callGemini({ ...options, apiKey, model });
    } catch (error) {
      errors.push(
        `${model}: ${error instanceof Error ? error.message : "Unknown model error"}`,
      );
    }
  }

  throw new Error(`Semua model Gemini gagal digunakan. ${errors.join(" | ")}`);
}

function extractJsonObject(text: string): unknown | null {
  // Support output JSON murni maupun JSON di dalam code-fence.
  const fenced = text.match(/```json\s*([\s\S]*?)```/i);
  const source = fenced?.[1] ?? text;

  const start = source.indexOf("{");
  const end = source.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    return null;
  }

  try {
    return JSON.parse(source.slice(start, end + 1));
  } catch {
    return null;
  }
}

export async function askTutorAI(
  question: string,
  history: ChatHistory[],
): Promise<TutorAnswer> {
  // Ambil dokumen paling relevan sebagai konteks RAG-lite.
  const docs = retrieveRelevantDocs(question, 4);
  const context = docs
    .map((doc, index) => `${index + 1}. ${doc.title}\n${doc.content}`)
    .join("\n\n");

  const result = await generateGemini({
    systemInstruction:
      "Kamu adalah AI Tutor Opportunity. Jawab dalam Bahasa Indonesia yang jelas, suportif, dan actionable untuk pelajar.",
    prompt: `Gunakan konteks berikut sebagai referensi utama:\n${context}\n\nPertanyaan pelajar:\n${question}\n\nFormat jawaban:\n1) Inti konsep\n2) Contoh sederhana\n3) Langkah praktik berikutnya (3 poin)`,
    history,
    temperature: 0.35,
    maxOutputTokens: 1000,
  });

  return {
    text: result.text,
    modelUsed: result.modelUsed,
    references: docs.map((doc) => doc.title),
  };
}

function fallbackPath(
  goal: string,
  level: "Beginner" | "Intermediate" | "Advanced",
  hours: number,
): GeneratedPath {
  const track = inferTrackFromGoal(goal);
  const resources = LEARNING_RESOURCES.filter((item) => item.track === track);
  const estimatedWeeks = Math.max(4, Math.min(12, Math.round(hours / 2) + 4));

  const steps: GeneratedPathStep[] = Array.from({ length: estimatedWeeks }).map(
    (_, index) => {
      const week = index + 1;
      const picked = resources.slice(
        index % Math.max(1, resources.length),
        (index % Math.max(1, resources.length)) + 2,
      );

      return {
        week,
        focus: `Week ${week} - ${track.replace("-", " ")}`,
        goals: [
          `Pahami materi inti level ${level} pada minggu ini`,
          "Latihan 30-60 menit setiap hari",
          "Review progres di akhir minggu",
        ],
        resources: (picked.length > 0 ? picked : resources.slice(0, 2)).map(
          (item) => ({
            title: item.title,
            url: item.url,
            type: item.type,
          }),
        ),
        task: "Kerjakan mini project yang relevan dengan topik minggu ini.",
      };
    },
  );

  return {
    title: `Adaptive Path untuk ${goal}`,
    summary:
      "Path fallback lokal dibuat karena parsing JSON dari model gagal, namun struktur belajar tetap terjaga.",
    estimatedWeeks,
    steps,
    modelUsed: "fallback-local-planner",
  };
}

export async function generateLearningPath(input: {
  goal: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  hoursPerWeek: number;
}): Promise<GeneratedPath> {
  // Pilih resource sesuai track agar rekomendasi tetap kontekstual.
  const track = inferTrackFromGoal(input.goal);
  const resourceList = LEARNING_RESOURCES.filter((item) => item.track === track)
    .slice(0, 6)
    .map((item) => `- ${item.title} (${item.type}) -> ${item.url}`)
    .join("\n");

  const result = await generateGemini({
    systemInstruction:
      "Kamu adalah AI curriculum planner untuk aplikasi edukasi. Keluarkan JSON valid tanpa teks pembuka/penutup.",
    prompt: `Data pengguna:\n- Goal: ${input.goal}\n- Level: ${input.level}\n- Jam belajar/minggu: ${input.hoursPerWeek}\n\nResource gratis yang tersedia:\n${resourceList}\n\nOutput wajib JSON:\n{\n  "title": "string",\n  "summary": "string",\n  "estimatedWeeks": number,\n  "steps": [\n    {\n      "week": number,\n      "focus": "string",\n      "goals": ["string"],\n      "resources": [{"title":"string","url":"string","type":"string"}],\n      "task": "string"\n    }\n  ]\n}`,
    temperature: 0.2,
    maxOutputTokens: 1600,
  });

  const parsed = extractJsonObject(result.text) as {
    title?: string;
    summary?: string;
    estimatedWeeks?: number;
    steps?: Array<{
      week?: number;
      focus?: string;
      goals?: string[];
      resources?: Array<{ title?: string; url?: string; type?: string }>;
      task?: string;
    }>;
  } | null;

  if (!parsed || !Array.isArray(parsed.steps) || parsed.steps.length === 0) {
    // Fallback lokal bila output model tidak valid JSON.
    return fallbackPath(input.goal, input.level, input.hoursPerWeek);
  }

  const steps: GeneratedPathStep[] = parsed.steps.map((step, index) => ({
    week: typeof step.week === "number" ? step.week : index + 1,
    focus: step.focus ?? `Week ${index + 1}`,
    goals: Array.isArray(step.goals)
      ? step.goals.filter((goal) => typeof goal === "string")
      : [],
    resources: Array.isArray(step.resources)
      ? step.resources.map((resource) => ({
          title: resource.title ?? "Resource",
          url: resource.url ?? "https://example.com",
          type: resource.type ?? "Docs",
        }))
      : [],
    task: step.task ?? "Kerjakan latihan mingguan dan catat progres.",
  }));

  return {
    title: parsed.title ?? `Adaptive Path untuk ${input.goal}`,
    summary: parsed.summary ?? "Path belajar berhasil dibuat oleh AI.",
    estimatedWeeks:
      typeof parsed.estimatedWeeks === "number" && parsed.estimatedWeeks > 0
        ? parsed.estimatedWeeks
        : steps.length,
    steps,
    modelUsed: result.modelUsed,
  };
}

export async function summarizeFromImage(input: {
  base64Data: string;
  mimeType: string;
}): Promise<ScanResult> {
  // Gunakan multimodal prompt untuk OCR + ringkasan + mini quiz.
  const result = await generateGemini({
    systemInstruction:
      "Kamu adalah AI OCR + Tutor. Ekstrak teks dari gambar lalu hasilkan ringkasan edukatif. Keluarkan JSON valid tanpa teks lain.",
    prompt:
      "Ekstrak teks dari gambar, berikan ringkasan, 5 poin penting, dan 3 mini quiz (Q/A). Output JSON: {detectedText,summary,keyPoints,quiz}",
    image: {
      base64Data: input.base64Data,
      mimeType: input.mimeType,
    },
    temperature: 0.3,
    maxOutputTokens: 1500,
  });

  const parsed = extractJsonObject(result.text) as {
    detectedText?: string;
    summary?: string;
    keyPoints?: string[];
    quiz?: Array<{ question?: string; answer?: string }>;
  } | null;

  if (!parsed) {
    // Fallback aman bila model tidak mengeluarkan format JSON yang diminta.
    return {
      detectedText: "(Teks tidak terbaca secara terstruktur)",
      summary: result.text,
      keyPoints: [
        "Pastikan gambar terang",
        "Hindari blur",
        "Crop area materi utama",
      ],
      quiz: [],
      modelUsed: result.modelUsed,
    };
  }

  return {
    detectedText: parsed.detectedText ?? "(Tidak ada teks terdeteksi)",
    summary: parsed.summary ?? "Ringkasan belum tersedia.",
    keyPoints: Array.isArray(parsed.keyPoints)
      ? parsed.keyPoints.filter((item) => typeof item === "string")
      : [],
    quiz: Array.isArray(parsed.quiz)
      ? parsed.quiz
          .map((item) => {
            if (!item || typeof item !== "object") {
              return null;
            }

            const question =
              typeof item.question === "string" ? item.question : null;
            const answer = typeof item.answer === "string" ? item.answer : null;

            if (!question || !answer) {
              return null;
            }

            return { question, answer };
          })
          .filter((item): item is { question: string; answer: string } =>
            Boolean(item),
          )
      : [],
    modelUsed: result.modelUsed,
  };
}
