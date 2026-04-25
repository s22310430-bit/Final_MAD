import { useAuth } from "@/hooks/useAuth";
import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function AdminReportsScreen() {
  const { logs } = useAuth();

  const metrics = useMemo(() => {
    const aiUsage = logs.filter((item) => item.type === "ai_used").length;
    const loginCount = logs.filter((item) => item.type === "login").length;
    const completedSessions = logs.filter(
      (item) => item.type === "session_completed",
    ).length;
    const createdRequests = logs.filter(
      (item) => item.type === "request_created",
    ).length;

    return {
      aiUsage,
      loginCount,
      completedSessions,
      createdRequests,
    };
  }, [logs]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Laporan Aktivitas Platform</Text>

      <View style={styles.metricsCard}>
        <Text style={styles.metricItem}>AI Usage: {metrics.aiUsage}</Text>
        <Text style={styles.metricItem}>Login Count: {metrics.loginCount}</Text>
        <Text style={styles.metricItem}>
          Request Created: {metrics.createdRequests}
        </Text>
        <Text style={styles.metricItem}>
          Session Completed: {metrics.completedSessions}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Log Terbaru</Text>
      {logs.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>Belum ada log aktivitas.</Text>
        </View>
      ) : (
        logs.slice(0, 40).map((log) => (
          <View key={log.id} style={styles.logCard}>
            <Text style={styles.logType}>{log.type.toUpperCase()}</Text>
            <Text style={styles.logMessage}>{log.message}</Text>
            <Text style={styles.logTime}>
              {new Date(log.createdAt).toLocaleString()}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // flex: layar memenuhi tinggi penuh.
  // backgroundColor: warna dasar halaman laporan.
  screen: { flex: 1, backgroundColor: "#020617" },

  // padding: ruang konten dari tepi layar.
  // gap: jarak antar panel.
  // paddingBottom: ruang bawah tambahan.
  container: { padding: 14, gap: 12, paddingBottom: 28 },

  // color + fontWeight + fontSize: gaya judul laporan.
  title: { color: "#e2e8f0", fontWeight: "800", fontSize: 18 },

  // backgroundColor: latar card metrik.
  // borderWidth + borderColor: outline card.
  // borderRadius: sudut card metrik.
  // padding: ruang isi card.
  // gap: jarak antar item metrik.
  metricsCard: {
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },

  // color + fontSize: gaya baris metrik.
  metricItem: { color: "#cbd5e1", fontSize: 13 },

  // color + fontWeight + fontSize: gaya judul section log.
  sectionTitle: { color: "#e2e8f0", fontWeight: "700", fontSize: 16 },

  // backgroundColor: latar empty state.
  // borderWidth + borderColor: outline empty card.
  // borderRadius: sudut empty card.
  // padding: ruang isi card kosong.
  emptyCard: {
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 12,
    padding: 12,
  },

  // color: gaya teks empty state.
  emptyText: { color: "#94a3b8" },

  // backgroundColor: latar log card.
  // borderWidth + borderColor: outline log card.
  // borderRadius: sudut log card.
  // padding: ruang isi log.
  // gap: jarak antar elemen log.
  logCard: {
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },

  // color + fontSize + fontWeight: gaya tipe log.
  logType: { color: "#67e8f9", fontSize: 11, fontWeight: "800" },

  // color + fontSize: gaya isi pesan log.
  logMessage: { color: "#e2e8f0", fontSize: 13 },

  // color + fontSize: gaya timestamp log.
  logTime: { color: "#94a3b8", fontSize: 11 },
});
