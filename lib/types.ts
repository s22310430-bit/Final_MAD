export type UserRole = "learner" | "teacher" | "admin";

// Struktur data akun user lintas peran.
export type AppUser = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  skills?: string[];
  isActive: boolean;
  createdAt: number;
};

// Struktur pesan dalam chat mentoring.
export type MentorshipMessage = {
  id: string;
  senderId: string;
  text: string;
  createdAt: number;
};

export type RequestStatus = "pending" | "accepted" | "ongoing" | "completed";

// Kontrak data request mentoring dari pembuatan hingga selesai.
export type MentorshipRequest = {
  id: string;
  learnerId: string;
  teacherId: string;
  topic: string;
  note: string;
  status: RequestStatus;
  roomCode?: string;
  messages: MentorshipMessage[];
  createdAt: number;
  updatedAt: number;
};

// Jenis log aktivitas platform untuk monitoring admin.
export type AppLogType =
  | "login"
  | "logout"
  | "request_created"
  | "request_updated"
  | "session_started"
  | "session_completed"
  | "ai_used"
  | "user_registered";

// Entitas log tunggal yang disimpan ke state aplikasi.
export type AppLog = {
  id: string;
  type: AppLogType;
  actorId?: string;
  message: string;
  meta?: Record<string, string>;
  createdAt: number;
};

// Bentuk global state app yang diserialisasi ke storage.
export type AppState = {
  users: AppUser[];
  requests: MentorshipRequest[];
  logs: AppLog[];
  sessionUserId: string | null;
};
