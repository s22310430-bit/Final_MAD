import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function AdminSessionsScreen() {
  const { requests, getUserById } = useAuth();
  const router = useRouter();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Monitoring Sesi Mentoring</Text>

      {requests.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>
            Belum ada sesi mentoring tercatat.
          </Text>
        </View>
      ) : (
        requests.map((request) => {
          const learner = getUserById(request.learnerId);
          const teacher = getUserById(request.teacherId);

          return (
            <View key={request.id} style={styles.sessionCard}>
              <Text style={styles.topic}>{request.topic}</Text>
              <Text style={styles.meta}>
                Pelajar: {learner?.name ?? "Unknown"}
              </Text>
              <Text style={styles.meta}>
                Pengajar: {teacher?.name ?? "Unknown"}
              </Text>
              <Text style={styles.meta}>Status: {request.status}</Text>
              <Text style={styles.meta}>
                Room: {request.roomCode ?? "belum dibuat"}
              </Text>
              <Text style={styles.meta}>
                Total chat: {request.messages.length}
              </Text>

              {request.roomCode ? (
                <Pressable
                  style={styles.watchButton}
                  onPress={() =>
                    router.push({
                      pathname: "/video-call",
                      params: {
                        room: request.roomCode,
                        displayName: "Admin Observer",
                        peerName: `${learner?.name ?? "Pelajar"} & ${teacher?.name ?? "Pengajar"}`,
                      },
                    })
                  }
                >
                  <Text style={styles.watchButtonText}>Join as Observer</Text>
                </Pressable>
              ) : null}
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // flex: layar memenuhi tinggi penuh.
  // backgroundColor: warna dasar halaman sesi.
  screen: { flex: 1, backgroundColor: "#020617" },

  // padding: ruang konten dari tepi.
  // gap: jarak antar session card.
  // paddingBottom: ruang bawah ekstra saat scroll.
  container: { padding: 14, gap: 12, paddingBottom: 28 },

  // color + fontSize + fontWeight: gaya judul halaman.
  title: { color: "#e2e8f0", fontSize: 18, fontWeight: "800" },

  // backgroundColor: latar empty state.
  // borderWidth + borderColor: outline empty card.
  // borderRadius: sudut card.
  // padding: ruang isi card.
  emptyCard: {
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 12,
    padding: 12,
  },

  // color: gaya teks empty state.
  emptyText: { color: "#94a3b8" },

  // backgroundColor: latar session card.
  // borderWidth + borderColor: outline session card.
  // borderRadius: sudut card.
  // padding: ruang isi card.
  // gap: jarak antar informasi sesi.
  sessionCard: {
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },

  // color + fontWeight: gaya topik sesi.
  topic: { color: "#e2e8f0", fontWeight: "700" },

  // color + fontSize: gaya metadata sesi.
  meta: { color: "#94a3b8", fontSize: 12 },

  // marginTop: jarak dari metadata terakhir.
  // borderRadius: sudut tombol observer.
  // borderWidth + borderColor: outline tombol observer.
  // alignItems: label rata tengah.
  // paddingVertical: tinggi area sentuh.
  watchButton: {
    marginTop: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#22d3ee",
    alignItems: "center",
    paddingVertical: 9,
  },

  // color + fontWeight + fontSize: gaya label tombol observer.
  watchButtonText: { color: "#67e8f9", fontWeight: "700", fontSize: 12 },
});
