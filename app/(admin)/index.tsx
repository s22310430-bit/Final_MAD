import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function AdminOverviewScreen() {
  const { user, users, requests, logs, resetDemoData } = useAuth();
  const [isResetting, setIsResetting] = useState(false);

  const learnerCount = users.filter((item) => item.role === "learner").length;
  const teacherCount = users.filter((item) => item.role === "teacher").length;
  const adminCount = users.filter((item) => item.role === "admin").length;

  const activeUsers = users.filter((item) => item.isActive).length;
  const pendingRequests = requests.filter(
    (item) => item.status === "pending",
  ).length;
  const ongoingRequests = requests.filter(
    (item) => item.status === "ongoing",
  ).length;

  const onResetDemo = async () => {
    if (isResetting) return;

    setIsResetting(true);
    try {
      await resetDemoData();
      Alert.alert(
        "Berhasil",
        "Data akun tamu berhasil direset ke kondisi awal.",
      );
    } catch {
      Alert.alert("Gagal", "Reset data akun tamu gagal. Coba lagi.");
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Halo, {user?.name ?? "Admin"} </Text>
        <Text style={styles.heroSubtitle}>Admin Control Center</Text>
        <Text style={styles.heroDesc}>
          Pantau kesehatan platform, data pengguna, sesi mentoring, dan
          aktivitas AI.
        </Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.value}>{users.length}</Text>
          <Text style={styles.label}>Total Users</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.value}>{activeUsers}</Text>
          <Text style={styles.label}>Active Users</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.value}>{pendingRequests}</Text>
          <Text style={styles.label}>Pending Requests</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.value}>{ongoingRequests}</Text>
          <Text style={styles.label}>Ongoing Sessions</Text>
        </View>
      </View>

      <View style={styles.breakdownCard}>
        <Text style={styles.breakdownTitle}>Breakdown Peran</Text>
        <Text style={styles.breakdownItem}>Pelajar: {learnerCount}</Text>
        <Text style={styles.breakdownItem}>Pengajar: {teacherCount}</Text>
        <Text style={styles.breakdownItem}>Admin: {adminCount}</Text>
        <Text style={styles.breakdownItem}>
          Log aktivitas tersimpan: {logs.length}
        </Text>
      </View>

      <Pressable
        style={[styles.resetButton, isResetting && styles.resetButtonDisabled]}
        onPress={() => void onResetDemo()}
        disabled={isResetting}
      >
        {isResetting ? (
          <ActivityIndicator color="#fecaca" />
        ) : (
          <Text style={styles.resetText}>Reset Data Akun Tamu</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // flex: layar memenuhi tinggi penuh.
  // backgroundColor: warna dasar dashboard admin.
  screen: { flex: 1, backgroundColor: "#020617" },

  // padding: ruang konten dari tepi layar.
  // gap: jarak antar section.
  // paddingBottom: ruang ekstra bawah.
  container: { padding: 14, gap: 12, paddingBottom: 28 },

  // backgroundColor: latar hero card.
  // borderRadius: sudut hero card.
  // borderWidth + borderColor: outline hero.
  // padding: ruang isi hero.
  // gap: jarak antar baris hero.
  heroCard: {
    backgroundColor: "#0f172a",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 14,
    gap: 4,
  },

  // color + fontWeight + fontSize: gaya judul sapaan admin.
  heroTitle: { color: "#e2e8f0", fontWeight: "800", fontSize: 22 },

  // color + fontWeight + fontSize: gaya subtitle hero.
  heroSubtitle: { color: "#67e8f9", fontWeight: "700", fontSize: 13 },

  // color + fontSize: gaya deskripsi hero.
  // lineHeight: spasi antarbaris deskripsi.
  heroDesc: { color: "#94a3b8", fontSize: 13, lineHeight: 18 },

  // flexDirection: stat card berjajar horizontal.
  // flexWrap: card pindah baris bila ruang sempit.
  // gap: jarak antar stat card.
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },

  // width: dua card per baris.
  // backgroundColor: latar stat card.
  // borderRadius: sudut stat card.
  // borderWidth + borderColor: outline stat card.
  // paddingVertical: ruang vertikal isi card.
  // alignItems: angka dan label rata tengah.
  // gap: jarak nilai dan label.
  statCard: {
    width: "48%",
    backgroundColor: "#0b1223",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2a44",
    paddingVertical: 12,
    alignItems: "center",
    gap: 4,
  },

  // color + fontWeight + fontSize: gaya angka metrik.
  value: { color: "#22d3ee", fontWeight: "800", fontSize: 20 },

  // color + fontSize: gaya label metrik.
  label: { color: "#94a3b8", fontSize: 11 },

  // backgroundColor: latar card breakdown.
  // borderRadius: sudut card breakdown.
  // borderWidth + borderColor: outline card.
  // padding: ruang isi card.
  // gap: jarak antar baris breakdown.
  breakdownCard: {
    backgroundColor: "#0b1223",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 12,
    gap: 4,
  },

  // color + fontWeight: gaya judul breakdown.
  breakdownTitle: { color: "#e2e8f0", fontWeight: "700" },

  // color + fontSize: gaya item breakdown.
  breakdownItem: { color: "#cbd5e1", fontSize: 13 },

  // borderRadius: sudut tombol reset.
  // borderWidth + borderColor: outline merah untuk aksi destruktif.
  // alignItems: label tombol rata tengah.
  // paddingVertical: tinggi area sentuh.
  resetButton: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#fca5a5",
    alignItems: "center",
    paddingVertical: 11,
  },

  // opacity: memberi indikasi tombol sedang diproses.
  resetButtonDisabled: { opacity: 0.7 },

  // color + fontWeight: gaya label tombol reset.
  resetText: { color: "#fca5a5", fontWeight: "700" },
});
