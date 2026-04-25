import { useAuth } from "@/hooks/useAuth";
import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function TeacherStudentsScreen() {
  const { requestsForTeacher, getUserById } = useAuth();

  const learners = useMemo(() => {
    const ids = [...new Set(requestsForTeacher.map((item) => item.learnerId))];
    return ids
      .map((id) => {
        const user = getUserById(id);
        const sessions = requestsForTeacher.filter(
          (item) => item.learnerId === id,
        );
        return {
          user,
          total: sessions.length,
          completed: sessions.filter((item) => item.status === "completed")
            .length,
        };
      })
      .filter(
        (
          item,
        ): item is {
          user: NonNullable<typeof item.user>;
          total: number;
          completed: number;
        } => Boolean(item.user),
      );
  }, [requestsForTeacher, getUserById]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Daftar Pelajar Mentoring</Text>

      {learners.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>
            Belum ada pelajar yang request mentoring.
          </Text>
        </View>
      ) : (
        learners.map((entry) => (
          <View key={entry.user.id} style={styles.card}>
            <Text style={styles.name}>{entry.user.name}</Text>
            <Text style={styles.meta}>Total sesi: {entry.total}</Text>
            <Text style={styles.meta}>Sesi selesai: {entry.completed}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // flex: layar memenuhi tinggi penuh.
  // backgroundColor: warna dasar halaman pelajar.
  screen: { flex: 1, backgroundColor: "#020617" },

  // padding: ruang konten dari tepi layar.
  // gap: jarak antar card pelajar.
  // paddingBottom: ruang ekstra bawah untuk scroll.
  container: { padding: 14, gap: 12, paddingBottom: 28 },

  // color + fontSize + fontWeight: gaya judul halaman.
  title: { color: "#e2e8f0", fontSize: 18, fontWeight: "800" },

  // backgroundColor: latar empty state.
  // borderRadius: sudut empty card.
  // borderWidth + borderColor: outline empty card.
  // padding: ruang isi card kosong.
  emptyCard: {
    backgroundColor: "#0b1223",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 12,
  },

  // color: gaya teks empty state.
  emptyText: { color: "#94a3b8" },

  // backgroundColor: latar card pelajar.
  // borderRadius: sudut card.
  // borderWidth + borderColor: outline card.
  // padding: ruang isi card.
  // gap: jarak antar informasi pelajar.
  card: {
    backgroundColor: "#0b1223",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 12,
    gap: 4,
  },

  // color + fontWeight + fontSize: gaya nama pelajar.
  name: { color: "#e2e8f0", fontWeight: "700", fontSize: 15 },

  // color + fontSize: gaya metadata sesi pelajar.
  meta: { color: "#94a3b8", fontSize: 12 },
});
