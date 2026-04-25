import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "expo-router";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function TeacherRequestsScreen() {
  const {
    user,
    requestsForTeacher,
    getUserById,
    updateRequestStatus,
    startOrJoinSession,
    completeSession,
  } = useAuth();
  const router = useRouter();

  const onUpdateStatus = async (
    requestId: string,
    status: "accepted" | "ongoing" | "completed",
  ) => {
    const result = await updateRequestStatus(requestId, status);
    if (!result.ok) {
      Alert.alert("Gagal update status", result.message);
      return;
    }
    Alert.alert("Berhasil", `Status request menjadi ${status}.`);
  };

  const onComplete = async (requestId: string) => {
    const result = await completeSession(requestId);
    if (!result.ok) {
      Alert.alert("Gagal menyelesaikan sesi", result.message);
      return;
    }
    Alert.alert("Selesai", "Sesi ditandai selesai.");
  };

  const onJoinCall = async (requestId: string, learnerName: string) => {
    const result = await startOrJoinSession(requestId);
    if (!result.ok) {
      Alert.alert("Tidak bisa memulai sesi", result.message);
      return;
    }

    router.push({
      pathname: "/video-call",
      params: {
        room: result.roomCode,
        displayName: user?.name ?? "Pengajar",
        peerName: learnerName,
      },
    });
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.headerTitle}>Request Mentoring Masuk</Text>

      {requestsForTeacher.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>
            Belum ada request mentoring untuk kamu.
          </Text>
        </View>
      ) : (
        requestsForTeacher.map((request) => {
          const learner = getUserById(request.learnerId);
          const learnerName = learner?.name ?? "Pelajar";

          return (
            <View key={request.id} style={styles.requestCard}>
              <View style={styles.topRow}>
                <Text style={styles.topic}>{request.topic}</Text>
                <Text style={styles.status}>
                  {request.status.toUpperCase()}
                </Text>
              </View>

              <Text style={styles.meta}>Pelajar: {learnerName}</Text>
              <Text style={styles.meta}>Catatan: {request.note}</Text>
              <Text style={styles.meta}>
                Jumlah chat: {request.messages.length}
              </Text>

              <View style={styles.row}>
                <Pressable
                  style={styles.outlineBtn}
                  onPress={() =>
                    router.push({
                      pathname: "/request-chat",
                      params: { requestId: request.id },
                    })
                  }
                >
                  <Text style={styles.outlineBtnText}>Chat</Text>
                </Pressable>
                <Pressable
                  style={styles.primaryBtn}
                  onPress={() => void onJoinCall(request.id, learnerName)}
                >
                  <Text style={styles.primaryBtnText}>Face-to-Face</Text>
                </Pressable>
              </View>

              <View style={styles.row}>
                {request.status === "pending" ? (
                  <Pressable
                    style={styles.statusBtn}
                    onPress={() => void onUpdateStatus(request.id, "accepted")}
                  >
                    <Text style={styles.statusBtnText}>Terima Request</Text>
                  </Pressable>
                ) : null}

                {request.status !== "completed" ? (
                  <Pressable
                    style={styles.statusBtn}
                    onPress={() => void onUpdateStatus(request.id, "ongoing")}
                  >
                    <Text style={styles.statusBtnText}>Set Ongoing</Text>
                  </Pressable>
                ) : null}

                {request.status !== "completed" ? (
                  <Pressable
                    style={styles.statusBtnDone}
                    onPress={() => void onComplete(request.id)}
                  >
                    <Text style={styles.statusBtnDoneText}>Selesai</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // flex: layar memenuhi tinggi penuh.
  // backgroundColor: warna dasar daftar request.
  screen: { flex: 1, backgroundColor: "#020617" },

  // padding: ruang konten dari tepi layar.
  // gap: jarak antar request card.
  // paddingBottom: ruang bawah ekstra saat scroll.
  container: { padding: 14, gap: 12, paddingBottom: 28 },

  // color + fontWeight + fontSize: gaya judul halaman.
  headerTitle: { color: "#e2e8f0", fontWeight: "800", fontSize: 18 },

  // backgroundColor: latar empty state.
  // borderWidth + borderColor: outline empty card.
  // borderRadius: sudut empty card.
  // padding: ruang isi empty card.
  emptyCard: {
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 12,
    padding: 12,
  },

  // color: gaya teks empty state.
  emptyText: { color: "#94a3b8" },

  // backgroundColor: latar request card.
  // borderWidth + borderColor: outline request card.
  // borderRadius: sudut card.
  // padding: ruang isi card.
  // gap: jarak antar blok informasi.
  requestCard: {
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },

  // flexDirection: topik dan status sejajar horizontal.
  // justifyContent: pisahkan konten kiri-kanan.
  // alignItems: sejajarkan vertikal tengah.
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  // color + fontWeight: gaya topik request.
  // flex: topik mengambil ruang utama.
  // marginRight: jarak aman ke status.
  topic: { color: "#e2e8f0", fontWeight: "700", flex: 1, marginRight: 8 },

  // color + fontSize + fontWeight: gaya teks status.
  status: { color: "#67e8f9", fontSize: 11, fontWeight: "800" },

  // color + fontSize: gaya metadata request.
  meta: { color: "#94a3b8", fontSize: 12 },

  // flexDirection: tombol aksi berjajar.
  // gap: jarak antar tombol.
  // flexWrap: pindah baris jika ruang sempit.
  row: { flexDirection: "row", gap: 8, flexWrap: "wrap" },

  // flex: tombol berbagi lebar.
  // borderWidth + borderColor: outline tombol chat.
  // borderRadius: sudut tombol.
  // alignItems: label rata tengah.
  // paddingVertical: tinggi area sentuh.
  // minWidth: lebar minimum untuk tampilan stabil.
  outlineBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#334155",
    borderRadius: 8,
    alignItems: "center",
    paddingVertical: 9,
    minWidth: 100,
  },

  // color + fontWeight + fontSize: gaya label tombol outline.
  outlineBtnText: { color: "#cbd5e1", fontWeight: "700", fontSize: 12 },

  // flex: tombol primer berbagi lebar.
  // borderRadius: sudut tombol.
  // backgroundColor: warna CTA primer.
  // alignItems: label rata tengah.
  // paddingVertical: tinggi area sentuh.
  // minWidth: lebar minimum tombol.
  primaryBtn: {
    flex: 1,
    borderRadius: 8,
    backgroundColor: "#22d3ee",
    alignItems: "center",
    paddingVertical: 9,
    minWidth: 100,
  },

  // color + fontWeight + fontSize: gaya label tombol primer.
  primaryBtnText: { color: "#082f49", fontWeight: "800", fontSize: 12 },

  // borderRadius: sudut tombol status.
  // borderWidth + borderColor: outline tombol status.
  // paddingHorizontal + paddingVertical: area sentuh tombol.
  statusBtn: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#22d3ee",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },

  // color + fontWeight + fontSize: gaya label tombol status.
  statusBtnText: { color: "#67e8f9", fontWeight: "700", fontSize: 12 },

  // borderRadius: sudut tombol selesai.
  // backgroundColor: warna CTA selesai.
  // paddingHorizontal + paddingVertical: area sentuh.
  statusBtnDone: {
    borderRadius: 8,
    backgroundColor: "#22d3ee",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },

  // color + fontWeight + fontSize: gaya label tombol selesai.
  statusBtnDoneText: { color: "#082f49", fontWeight: "800", fontSize: 12 },
});
