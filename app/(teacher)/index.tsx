import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function TeacherHomeScreen() {
  const { user, requestsForTeacher, getUserById } = useAuth();
  const router = useRouter();

  const stats = useMemo(() => {
    const pending = requestsForTeacher.filter(
      (item) => item.status === "pending",
    ).length;
    const ongoing = requestsForTeacher.filter(
      (item) => item.status === "ongoing",
    ).length;
    const completed = requestsForTeacher.filter(
      (item) => item.status === "completed",
    ).length;
    return { pending, ongoing, completed };
  }, [requestsForTeacher]);

  const recentLearners = useMemo(() => {
    const uniqueLearnerIds = [
      ...new Set(requestsForTeacher.map((item) => item.learnerId)),
    ];
    return uniqueLearnerIds
      .map((id) => getUserById(id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .slice(0, 4);
  }, [requestsForTeacher, getUserById]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Halo, {user?.name ?? "Pengajar"}</Text>
        <Text style={styles.heroSubtitle}>Beranda Pengajar Opportunity</Text>
        <Text style={styles.heroDesc}>
          Bantu pelajar lewat chat mentoring dan pantau progress.
        </Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.pending}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.ongoing}</Text>
          <Text style={styles.statLabel}>Ongoing</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.completed}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Aksi Pengajar</Text>
      <Pressable
        style={styles.actionCard}
        onPress={() => router.push("/(teacher)/requests")}
      >
        <Text style={styles.actionTitle}>Kelola Request Mentoring</Text>
        <Text style={styles.actionDesc}>
          Terima request, chat, lalu tandai selesai.
        </Text>
      </Pressable>

      <Text style={styles.sectionTitle}>Pelajar Terbaru</Text>
      {recentLearners.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>
            Belum ada request masuk dari pelajar.
          </Text>
        </View>
      ) : (
        recentLearners.map((learner) => (
          <View key={learner.id} style={styles.learnerCard}>
            <Text style={styles.learnerName}>{learner.name}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // flex: layar mengisi tinggi penuh.
  // backgroundColor: warna dasar beranda pengajar.
  screen: { flex: 1, backgroundColor: "#020617" },

  // padding: ruang konten dari tepi.
  // gap: jarak antar section.
  // paddingBottom: ruang bawah ekstra saat scroll.
  container: { padding: 14, gap: 12, paddingBottom: 28 },

  // backgroundColor: latar hero card.
  // borderRadius: sudut hero card.
  // borderWidth + borderColor: outline hero.
  // padding: ruang isi hero.
  // gap: jarak antar teks hero.
  heroCard: {
    backgroundColor: "#0f172a",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 14,
    gap: 4,
  },

  // color + fontWeight + fontSize: gaya judul sapaan.
  heroTitle: { color: "#e2e8f0", fontWeight: "800", fontSize: 22 },

  // color + fontWeight + fontSize: gaya subtitle hero.
  heroSubtitle: { color: "#67e8f9", fontWeight: "700", fontSize: 13 },

  // color + fontSize: gaya deskripsi hero.
  // lineHeight: spasi antarbaris deskripsi.
  heroDesc: { color: "#94a3b8", fontSize: 13, lineHeight: 18 },

  // flexDirection: stat card berjajar horizontal.
  // gap: jarak antar stat card.
  statsRow: { flexDirection: "row", gap: 10 },

  // flex: tiap card berbagi lebar merata.
  // backgroundColor: latar stat card.
  // borderRadius: sudut card.
  // borderWidth + borderColor: outline card.
  // paddingVertical: ruang vertikal isi card.
  // alignItems: konten dirata tengah.
  // gap: jarak angka dan label.
  statCard: {
    flex: 1,
    backgroundColor: "#0b1223",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2a44",
    paddingVertical: 12,
    alignItems: "center",
    gap: 4,
  },

  // color + fontWeight + fontSize: gaya nilai statistik.
  statValue: { color: "#22d3ee", fontWeight: "800", fontSize: 20 },

  // color + fontSize: gaya label statistik.
  statLabel: { color: "#94a3b8", fontSize: 11 },

  // color + fontWeight + fontSize: gaya judul section.
  sectionTitle: { color: "#e2e8f0", fontWeight: "700", fontSize: 16 },

  // backgroundColor: latar card aksi.
  // borderWidth + borderColor: outline card aksi.
  // borderRadius: sudut card aksi.
  // padding: ruang isi card.
  // gap: jarak judul dan deskripsi aksi.
  actionCard: {
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 12,
    padding: 12,
    gap: 3,
  },

  // color + fontWeight: gaya judul aksi.
  actionTitle: { color: "#e2e8f0", fontWeight: "700" },

  // color + fontSize: gaya deskripsi aksi.
  // lineHeight: jarak baris deskripsi.
  actionDesc: { color: "#94a3b8", fontSize: 12, lineHeight: 17 },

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

  // color + fontSize: gaya teks empty state.
  emptyText: { color: "#94a3b8", fontSize: 13 },

  // backgroundColor: latar card learner.
  // borderWidth + borderColor: outline card learner.
  // borderRadius: sudut card learner.
  // padding: ruang isi card.
  learnerCard: {
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 12,
    padding: 12,
  },

  // color + fontWeight: gaya nama learner.
  learnerName: { color: "#e2e8f0", fontWeight: "700" },
});
