import type {
    AppLog,
    AppState,
    AppUser,
    MentorshipRequest,
    RequestStatus,
    UserRole,
} from "@/lib/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";

type AuthResult = { ok: true } | { ok: false; message: string };

type AuthContextType = {
  isReady: boolean;
  user: AppUser | null;
  users: AppUser[];
  requests: MentorshipRequest[];
  logs: AppLog[];
  signIn: (payload: {
    email: string;
    password: string;
    role: UserRole;
  }) => Promise<AuthResult>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: "learner" | "teacher";
  }) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  teachers: AppUser[];
  learners: AppUser[];
  requestsForLearner: MentorshipRequest[];
  requestsForTeacher: MentorshipRequest[];
  createMentorshipRequest: (payload: {
    teacherId: string;
    topic: string;
    note: string;
  }) => Promise<AuthResult>;
  updateRequestStatus: (
    requestId: string,
    status: RequestStatus,
  ) => Promise<AuthResult>;
  startOrJoinSession: (
    requestId: string,
  ) => Promise<{ ok: true; roomCode: string } | { ok: false; message: string }>;
  completeSession: (requestId: string) => Promise<AuthResult>;
  sendRequestMessage: (payload: {
    requestId: string;
    text: string;
  }) => Promise<AuthResult>;
  toggleUserActive: (userId: string) => Promise<AuthResult>;
  recordAiUsage: (scope: string) => Promise<void>;
  resetDemoData: () => Promise<void>;
  getUserById: (userId: string) => AppUser | undefined;
};

const STORAGE_KEY = "opportunity_app_state_v1";

const GUEST_ACCOUNT_NAME_BY_ROLE: Record<UserRole, string> = {
  learner: "Pelajar Tamu",
  teacher: "Pengajar Tamu",
  admin: "Admin Tamu",
};

const GUEST_ACCOUNT_EMAIL_BY_ROLE: Record<UserRole, string> = {
  learner: "learner@opportunity.id",
  teacher: "teacher@opportunity.id",
  admin: "admin@opportunity.id",
};

// Data awal akun tamu untuk 3 role utama aplikasi.
const DEMO_USERS: AppUser[] = [
  {
    id: "usr-learner-demo",
    name: "Pelajar Tamu",
    email: "learner@opportunity.id",
    password: "learner123",
    role: "learner",
    skills: ["HTML", "CSS", "JavaScript"],
    isActive: true,
    createdAt: Date.now(),
  },
  {
    id: "usr-teacher-demo",
    name: "Pengajar Tamu",
    email: "teacher@opportunity.id",
    password: "teacher123",
    role: "teacher",
    skills: ["React", "React Native", "TypeScript"],
    isActive: true,
    createdAt: Date.now(),
  },
  {
    id: "usr-teacher-2",
    name: "Mentor Data",
    email: "data.mentor@opportunity.id",
    password: "teacher123",
    role: "teacher",
    skills: ["Python", "Pandas", "Machine Learning"],
    isActive: true,
    createdAt: Date.now(),
  },
  {
    id: "usr-admin-demo",
    name: "Admin Tamu",
    email: "admin@opportunity.id",
    password: "admin123",
    role: "admin",
    skills: ["Analytics", "Quality Control"],
    isActive: true,
    createdAt: Date.now(),
  },
];

function buildInitialState(): AppState {
  // State default saat storage belum memiliki data.
  return {
    users: DEMO_USERS,
    requests: [],
    logs: [],
    sessionUserId: null,
  };
}

function createId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}-${Date.now().toString(36)}`;
}

function createLog(
  type: AppLog["type"],
  message: string,
  actorId?: string,
  meta?: Record<string, string>,
): AppLog {
  return {
    id: createId("log"),
    type,
    message,
    actorId,
    meta,
    createdAt: Date.now(),
  };
}

function sanitizeState(input: AppState): AppState {
  const legacyUserKey = ["head", "line"].join("");

  return {
    ...input,
    users: input.users.map((user) => {
      const sanitizedUser = (() => {
        const copy = { ...user } as Record<string, unknown>;
        for (const key of Object.keys(copy)) {
          if (key === legacyUserKey) {
            delete copy[key];
          }
        }
        return copy as AppUser;
      })();

      const normalizedEmail = sanitizedUser.email.trim().toLowerCase();
      const isLegacyGuestAccount =
        normalizedEmail === GUEST_ACCOUNT_EMAIL_BY_ROLE[sanitizedUser.role];

      return {
        ...sanitizedUser,
        name: isLegacyGuestAccount
          ? GUEST_ACCOUNT_NAME_BY_ROLE[sanitizedUser.role]
          : sanitizedUser.name,
        isActive: sanitizedUser.isActive ?? true,
        createdAt: sanitizedUser.createdAt ?? Date.now(),
      };
    }),
    requests: input.requests.map((request) => ({
      ...request,
      messages: Array.isArray(request.messages) ? request.messages : [],
    })),
    logs: Array.isArray(input.logs) ? input.logs : [],
    sessionUserId: input.sessionUserId ?? null,
  };
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(buildInitialState);
  const [isReady, setIsReady] = useState(false);
  const stateRef = useRef(state);

  const applyState = useCallback(async (nextState: AppState) => {
    // Sinkronisasi state ke memori + AsyncStorage.
    stateRef.current = nextState;
    setState(nextState);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  }, []);

  const pushLog = useCallback(
    async (log: AppLog) => {
      // Menyimpan log terbaru di depan list dengan batas maksimal item.
      const current = stateRef.current;
      const nextState: AppState = {
        ...current,
        logs: [log, ...current.logs].slice(0, 500),
      };
      await applyState(nextState);
    },
    [applyState],
  );

  useEffect(() => {
    const init = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw) {
          // First-run: isi storage dengan state akun tamu awal.
          const initial = buildInitialState();
          stateRef.current = initial;
          setState(initial);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
          setIsReady(true);
          return;
        }

        const parsed = JSON.parse(raw) as AppState;
        const sanitized = sanitizeState(parsed);
        stateRef.current = sanitized;
        setState(sanitized);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
        setIsReady(true);
      } catch {
        // Jika parsing/IO error, pulihkan ke state default agar app tetap jalan.
        const fallback = buildInitialState();
        stateRef.current = fallback;
        setState(fallback);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
        setIsReady(true);
      }
    };

    void init();
  }, []);

  useEffect(() => {
    if (!isReady) return;

    const shouldNormalizeGuestNames = stateRef.current.users.some((user) => {
      const normalizedEmail = user.email.trim().toLowerCase();
      return (
        normalizedEmail === GUEST_ACCOUNT_EMAIL_BY_ROLE[user.role] &&
        user.name !== GUEST_ACCOUNT_NAME_BY_ROLE[user.role]
      );
    });

    if (!shouldNormalizeGuestNames) return;

    void applyState(sanitizeState(stateRef.current));
  }, [applyState, isReady]);

  const user = useMemo(
    () => state.users.find((item) => item.id === state.sessionUserId) ?? null,
    [state.users, state.sessionUserId],
  );

  const signIn = useCallback(
    async (payload: {
      email: string;
      password: string;
      role: UserRole;
    }): Promise<AuthResult> => {
      // Validasi email-role-password sebelum membuat sesi login.
      const current = stateRef.current;
      const found = current.users.find(
        (item) =>
          item.email.toLowerCase() === payload.email.trim().toLowerCase() &&
          item.role === payload.role,
      );

      if (!found) {
        return { ok: false, message: "Akun tidak ditemukan untuk peran ini." };
      }

      if (!found.isActive) {
        return { ok: false, message: "Akun nonaktif. Hubungi admin." };
      }

      if (found.password !== payload.password) {
        return { ok: false, message: "Password salah." };
      }

      const nextState: AppState = {
        ...current,
        sessionUserId: found.id,
        logs: [
          createLog(
            "login",
            `${found.name} login sebagai ${found.role}.`,
            found.id,
          ),
          ...current.logs,
        ].slice(0, 500),
      };

      await applyState(nextState);
      return { ok: true };
    },
    [applyState],
  );

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      role: "learner" | "teacher";
    }): Promise<AuthResult> => {
      // Registrasi akun baru sekaligus set session user aktif.
      const current = stateRef.current;
      const normalizedEmail = payload.email.trim().toLowerCase();

      if (
        current.users.some(
          (item) => item.email.toLowerCase() === normalizedEmail,
        )
      ) {
        return { ok: false, message: "Email sudah digunakan." };
      }

      const nextUser: AppUser = {
        id: createId("usr"),
        name: payload.name.trim(),
        email: normalizedEmail,
        password: payload.password,
        role: payload.role,
        skills: [],
        isActive: true,
        createdAt: Date.now(),
      };

      const nextState: AppState = {
        ...current,
        users: [...current.users, nextUser],
        sessionUserId: nextUser.id,
        logs: [
          createLog(
            "user_registered",
            `${nextUser.name} mendaftar sebagai ${nextUser.role}.`,
            nextUser.id,
          ),
          ...current.logs,
        ].slice(0, 500),
      };

      await applyState(nextState);
      return { ok: true };
    },
    [applyState],
  );

  const signOut = useCallback(async () => {
    // Logout hanya menghapus sessionUserId, data lain tetap tersimpan.
    const current = stateRef.current;
    const currentUser = current.users.find(
      (item) => item.id === current.sessionUserId,
    );

    const nextState: AppState = {
      ...current,
      sessionUserId: null,
      logs: [
        createLog(
          "logout",
          currentUser ? `${currentUser.name} logout.` : "Unknown user logout.",
          currentUser?.id,
        ),
        ...current.logs,
      ].slice(0, 500),
    };

    await applyState(nextState);
  }, [applyState]);

  const createMentorshipRequest = useCallback(
    async (payload: {
      teacherId: string;
      topic: string;
      note: string;
    }): Promise<AuthResult> => {
      // Membuat request mentoring baru dari learner ke teacher.
      const current = stateRef.current;
      const currentUser = current.users.find(
        (item) => item.id === current.sessionUserId,
      );

      if (!currentUser || currentUser.role !== "learner") {
        return {
          ok: false,
          message: "Hanya pelajar yang bisa membuat request mentoring.",
        };
      }

      const teacher = current.users.find(
        (item) => item.id === payload.teacherId && item.role === "teacher",
      );

      if (!teacher) {
        return { ok: false, message: "Pengajar tidak ditemukan." };
      }

      const nextRequest: MentorshipRequest = {
        id: createId("req"),
        learnerId: currentUser.id,
        teacherId: teacher.id,
        topic: payload.topic.trim(),
        note: payload.note.trim(),
        status: "pending",
        messages: [
          {
            id: createId("msg"),
            senderId: currentUser.id,
            text: payload.note.trim(),
            createdAt: Date.now(),
          },
        ],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const nextState: AppState = {
        ...current,
        requests: [nextRequest, ...current.requests],
        logs: [
          createLog(
            "request_created",
            `${currentUser.name} membuat request mentoring ke ${teacher.name}.`,
            currentUser.id,
            { requestId: nextRequest.id },
          ),
          ...current.logs,
        ].slice(0, 500),
      };

      await applyState(nextState);
      return { ok: true };
    },
    [applyState],
  );

  const updateRequestStatus = useCallback(
    async (requestId: string, status: RequestStatus): Promise<AuthResult> => {
      // Update status request dengan kontrol izin berbasis role.
      const current = stateRef.current;
      const currentUser = current.users.find(
        (item) => item.id === current.sessionUserId,
      );

      if (!currentUser) {
        return { ok: false, message: "Silakan login terlebih dahulu." };
      }

      const request = current.requests.find((item) => item.id === requestId);
      if (!request) {
        return { ok: false, message: "Request tidak ditemukan." };
      }

      const isAllowed =
        currentUser.role === "admin" ||
        (currentUser.role === "teacher" &&
          request.teacherId === currentUser.id) ||
        (currentUser.role === "learner" &&
          request.learnerId === currentUser.id);

      if (!isAllowed) {
        return {
          ok: false,
          message: "Tidak memiliki izin mengubah request ini.",
        };
      }

      const nextRequests = current.requests.map((item) =>
        item.id === requestId
          ? { ...item, status, updatedAt: Date.now() }
          : item,
      );

      const nextState: AppState = {
        ...current,
        requests: nextRequests,
        logs: [
          createLog(
            "request_updated",
            `${currentUser.name} mengubah status request menjadi ${status}.`,
            currentUser.id,
            { requestId },
          ),
          ...current.logs,
        ].slice(0, 500),
      };

      await applyState(nextState);
      return { ok: true };
    },
    [applyState],
  );

  const startOrJoinSession = useCallback(
    async (
      requestId: string,
    ): Promise<
      { ok: true; roomCode: string } | { ok: false; message: string }
    > => {
      // Membuat/ambil roomCode lalu set request ke status ongoing.
      const current = stateRef.current;
      const currentUser = current.users.find(
        (item) => item.id === current.sessionUserId,
      );

      if (!currentUser) {
        return { ok: false, message: "Silakan login terlebih dahulu." };
      }

      const request = current.requests.find((item) => item.id === requestId);
      if (!request) {
        return { ok: false, message: "Request tidak ditemukan." };
      }

      const isParticipant = [request.learnerId, request.teacherId].includes(
        currentUser.id,
      );
      if (!isParticipant && currentUser.role !== "admin") {
        return { ok: false, message: "Bukan peserta sesi ini." };
      }

      const roomCode =
        request.roomCode ??
        `opp-${request.id.slice(-4)}-${Math.random().toString(36).slice(2, 7)}`;

      const nextRequests = current.requests.map((item) =>
        item.id === requestId
          ? {
              ...item,
              roomCode,
              status: item.status === "completed" ? "completed" : "ongoing",
              updatedAt: Date.now(),
            }
          : item,
      );

      const nextState: AppState = {
        ...current,
        requests: nextRequests,
        logs: [
          createLog(
            "session_started",
            `${currentUser.name} memulai/bergabung sesi video ${roomCode}.`,
            currentUser.id,
            { requestId, roomCode },
          ),
          ...current.logs,
        ].slice(0, 500),
      };

      await applyState(nextState);
      return { ok: true, roomCode };
    },
    [applyState],
  );

  const completeSession = useCallback(
    async (requestId: string): Promise<AuthResult> => {
      // Menandai sesi mentoring sebagai selesai.
      const current = stateRef.current;
      const currentUser = current.users.find(
        (item) => item.id === current.sessionUserId,
      );

      if (!currentUser) {
        return { ok: false, message: "Silakan login terlebih dahulu." };
      }

      const targetRequest = current.requests.find(
        (item) => item.id === requestId,
      );
      if (!targetRequest) {
        return { ok: false, message: "Request tidak ditemukan." };
      }

      const nextRequests = current.requests.map((item) =>
        item.id === requestId
          ? { ...item, status: "completed", updatedAt: Date.now() }
          : item,
      );

      const nextState: AppState = {
        ...current,
        requests: nextRequests,
        logs: [
          createLog(
            "session_completed",
            `${currentUser.name} menandai sesi mentoring selesai.`,
            currentUser.id,
            { requestId },
          ),
          ...current.logs,
        ].slice(0, 500),
      };

      await applyState(nextState);
      return { ok: true };
    },
    [applyState],
  );

  const sendRequestMessage = useCallback(
    async (payload: {
      requestId: string;
      text: string;
    }): Promise<AuthResult> => {
      // Menambahkan pesan baru ke thread chat request.
      const current = stateRef.current;
      const currentUser = current.users.find(
        (item) => item.id === current.sessionUserId,
      );

      if (!currentUser) {
        return { ok: false, message: "Silakan login terlebih dahulu." };
      }

      const target = current.requests.find(
        (item) => item.id === payload.requestId,
      );
      if (!target) {
        return { ok: false, message: "Request tidak ditemukan." };
      }

      const isParticipant = [target.learnerId, target.teacherId].includes(
        currentUser.id,
      );
      if (!isParticipant && currentUser.role !== "admin") {
        return {
          ok: false,
          message: "Tidak memiliki akses ke chat request ini.",
        };
      }

      const text = payload.text.trim();
      if (!text) {
        return { ok: false, message: "Pesan tidak boleh kosong." };
      }

      const nextRequests = current.requests.map((item) =>
        item.id === payload.requestId
          ? {
              ...item,
              messages: [
                ...item.messages,
                {
                  id: createId("msg"),
                  senderId: currentUser.id,
                  text,
                  createdAt: Date.now(),
                },
              ],
              updatedAt: Date.now(),
            }
          : item,
      );

      const nextState: AppState = {
        ...current,
        requests: nextRequests,
      };

      await applyState(nextState);
      return { ok: true };
    },
    [applyState],
  );

  const toggleUserActive = useCallback(
    async (userId: string): Promise<AuthResult> => {
      // Admin dapat mengaktifkan/nonaktifkan akun non-admin.
      const current = stateRef.current;
      const currentUser = current.users.find(
        (item) => item.id === current.sessionUserId,
      );

      if (!currentUser || currentUser.role !== "admin") {
        return {
          ok: false,
          message: "Hanya admin yang dapat mengubah status user.",
        };
      }

      const target = current.users.find((item) => item.id === userId);
      if (!target) {
        return { ok: false, message: "User tidak ditemukan." };
      }

      if (target.role === "admin") {
        return { ok: false, message: "Akun admin tidak dapat dinonaktifkan." };
      }

      const nextUsers = current.users.map((item) =>
        item.id === userId ? { ...item, isActive: !item.isActive } : item,
      );

      const nextState: AppState = {
        ...current,
        users: nextUsers,
      };

      await applyState(nextState);
      await pushLog(
        createLog(
          "request_updated",
          `${currentUser.name} mengubah status akun ${target.name}.`,
          currentUser.id,
          { userId },
        ),
      );

      return { ok: true };
    },
    [applyState, pushLog],
  );

  const recordAiUsage = useCallback(
    async (scope: string) => {
      // Mencatat jejak penggunaan AI untuk kebutuhan reporting admin.
      const current = stateRef.current;
      const actor = current.users.find(
        (item) => item.id === current.sessionUserId,
      );

      const nextState: AppState = {
        ...current,
        logs: [
          createLog(
            "ai_used",
            `${actor?.name ?? "Unknown"} menggunakan AI di ${scope}.`,
            actor?.id,
            { scope },
          ),
          ...current.logs,
        ].slice(0, 500),
      };

      await applyState(nextState);
    },
    [applyState],
  );

  const resetDemoData = useCallback(async () => {
    const current = stateRef.current;
    const freshState = buildInitialState();

    // Pertahankan sesi jika ID user masih ada di data akun tamu baru.
    const nextSessionUserId =
      current.sessionUserId &&
      freshState.users.some((item) => item.id === current.sessionUserId)
        ? current.sessionUserId
        : null;

    const nextState: AppState = {
      ...freshState,
      sessionUserId: nextSessionUserId,
      logs: [
        createLog(
          "request_updated",
          "Data akun tamu direset ke kondisi awal.",
          nextSessionUserId ?? undefined,
        ),
      ],
    };

    await applyState(nextState);
  }, [applyState]);

  const getUserById = useCallback(
    (userId: string) => state.users.find((item) => item.id === userId),
    [state.users],
  );

  const value = useMemo<AuthContextType>(
    () => ({
      isReady,
      user,
      users: state.users,
      requests: state.requests,
      logs: state.logs,
      signIn,
      register,
      signOut,
      teachers: state.users.filter((item) => item.role === "teacher"),
      learners: state.users.filter((item) => item.role === "learner"),
      requestsForLearner: user
        ? state.requests.filter((item) => item.learnerId === user.id)
        : [],
      requestsForTeacher: user
        ? state.requests.filter((item) => item.teacherId === user.id)
        : [],
      createMentorshipRequest,
      updateRequestStatus,
      startOrJoinSession,
      completeSession,
      sendRequestMessage,
      toggleUserActive,
      recordAiUsage,
      resetDemoData,
      getUserById,
    }),
    [
      isReady,
      user,
      state.users,
      state.requests,
      state.logs,
      signIn,
      register,
      signOut,
      createMentorshipRequest,
      updateRequestStatus,
      startOrJoinSession,
      completeSession,
      sendRequestMessage,
      toggleUserActive,
      recordAiUsage,
      resetDemoData,
      getUserById,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth harus dipanggil di dalam AuthProvider");
  }
  return context;
}
