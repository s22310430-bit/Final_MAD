import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function LearnerHomeScreen() {
  const {
    user,
    teachers,
    requestsForLearner,
    getUserById,
    startOrJoinSession,
  } = useAuth();
  const router = useRouter();

  const summary = useMemo(() => {
    return {
      pending: requestsForLearner.filter((item) => item.status === "pending")
        .length,
      ongoing: requestsForLearner.filter((item) => item.status === "ongoing")
        .length,
      completed: requestsForLearner.filter(
        (item) => item.status === "completed",
      ).length,
    };
  }, [requestsForLearner]);

  const quickActions = [
    { title: "Tanya AI", route: "/(learner)/ai-chat" },
    {
      title: "Buat Learning Path",
      route: "/(learner)/learning-path",
    },
    { title: "Cari Mentor", route: "/(learner)/mentors" },
    {
      title: "Study Group Match",
      route: "/(learner)/study-match",
    },
    {
      title: "Upload to Learn",
      route: "/(learner)/ai-chat",
    },
  ];

  const onStartCall = async (requestId: string, teacherName: string) => {
    const result = await startOrJoinSession(requestId);
    if (!result.ok) {
      Alert.alert("Tidak bisa memulai sesi", result.message);
      return;
    }

    router.push({
      pathname: "/video-call",
      params: {
        room: result.roomCode,
        displayName: user?.name ?? "Pelajar",
        peerName: teacherName,
      },
    } as never);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Halo, {user?.name ?? "Pelajar"}</Text>
        <Text style={styles.heroSubtitle}>Beranda Pelajar Opportunity</Text>
        <Text style={styles.heroDesc}>
          Belajar mandiri dengan AI, lanjut mentoring dengan pengajar, lalu
          evaluasi progresmu.
        </Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{teachers.length}</Text>
          <Text style={styles.statLabel}>Mentor Aktif</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{summary.pending}</Text>
          <Text style={styles.statLabel}>Request Pending</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{summary.ongoing}</Text>
          <Text style={styles.statLabel}>Sesi Ongoing</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Aksi Cepat</Text>
      {quickActions.map((item) => (
        <Pressable
          key={item.title}
          style={styles.actionCard}
          onPress={() => router.push(item.route as never)}
        >
          <Text style={styles.actionTitle}>{item.title}</Text>
          <Text style={styles.actionArrow}>›</Text>
        </Pressable>
      ))}

      <Text style={styles.sectionTitle}>Sesi Mentoring Kamu</Text>
      {requestsForLearner.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>
            Belum ada request mentoring. Yuk mulai dari tab Mentor.
          </Text>
        </View>
      ) : (
        requestsForLearner.slice(0, 5).map((request) => {
          const teacher = getUserById(request.teacherId);
          const teacherName = teacher?.name ?? "Pengajar";

          return (
            <View key={request.id} style={styles.requestCard}>
              <View style={styles.requestTop}>
                <Text style={styles.requestTopic}>{request.topic}</Text>
                <View style={styles.statusChip}>
                  <Text style={styles.statusText}>
                    {request.status.toUpperCase()}
                  </Text>
                </View>
              </View>
              <Text style={styles.requestTeacher}>Dengan: {teacherName}</Text>
              <Text style={styles.requestNote}>{request.note}</Text>

              <View style={styles.requestActionRow}>
                <Pressable
                  style={styles.requestButtonSecondary}
                  onPress={() =>
                    router.push({
                      pathname: "/request-chat",
                      params: { requestId: request.id },
                    } as never)
                  }
                >
                  <Text style={styles.requestButtonSecondaryText}>Chat</Text>
                </Pressable>
                <Pressable
                  style={styles.requestButtonPrimary}
                  onPress={() => void onStartCall(request.id, teacherName)}
                >
                  <Text style={styles.requestButtonPrimaryText}>
                    Face-to-Face
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // flex: layar memenuhi ruang vertikal.
  // backgroundColor: warna dasar halaman beranda.
  screen: { flex: 1, backgroundColor: "#020617" },

  // padding: jarak konten dari tepi layar.
  // gap: jarak antar section utama.
  // paddingBottom: ruang ekstra bawah agar konten terakhir tetap terlihat.
  container: { padding: 14, gap: 12, paddingBottom: 28 },

  // backgroundColor: latar hero card.
  // borderColor + borderWidth: garis tepi hero agar kontras.
  // borderRadius: sudut card dibulatkan.
  // padding: ruang isi card.
  // gap: jarak antar teks di dalam hero card.
  heroCard: {
    backgroundColor: "#0f172a",
    borderColor: "#1f2a44",
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 4,
  },

  // color + fontSize + fontWeight: gaya judul sapaan utama.
  heroTitle: { color: "#e2e8f0", fontSize: 22, fontWeight: "800" },

  // color: aksen judul sekunder.
  // fontWeight + fontSize: penegasan subtitle.
  heroSubtitle: { color: "#67e8f9", fontWeight: "700", fontSize: 13 },

  // color: teks deskripsi.
  // lineHeight: spasi antar baris.
  // fontSize: ukuran teks deskripsi.
  heroDesc: { color: "#94a3b8", lineHeight: 18, fontSize: 13 },

  // flexDirection: item statistik disusun horizontal.
  // gap: jarak antar card statistik.
  statsRow: { flexDirection: "row", gap: 10 },

  // flex: tiap stat card berbagi lebar merata.
  // backgroundColor: latar stat card.
  // borderRadius: sudut card statistik.
  // borderColor + borderWidth: outline card.
  // paddingVertical + paddingHorizontal: ruang isi card.
  // alignItems: konten dirata-tengah horizontal.
  // gap: jarak angka dan label.
  statCard: {
    flex: 1,
    backgroundColor: "#0b1223",
    borderRadius: 12,
    borderColor: "#1f2a44",
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
    gap: 4,
  },

  // color + fontWeight + fontSize: gaya angka statistik utama.
  statValue: { color: "#22d3ee", fontWeight: "800", fontSize: 20 },

  // color + fontSize: gaya label statistik.
  // textAlign: label rata tengah.
  statLabel: { color: "#94a3b8", fontSize: 11, textAlign: "center" },

  // color + fontWeight + fontSize: gaya judul section.
  // marginTop: jarak dari elemen sebelumnya.
  sectionTitle: {
    color: "#e2e8f0",
    fontWeight: "700",
    fontSize: 16,
    marginTop: 4,
  },

  // backgroundColor: latar quick action.
  // borderRadius: sudut card aksi.
  // borderWidth + borderColor: garis tepi card.
  // padding: ruang isi card.
  // flexDirection: emoji, judul, panah disusun horizontal.
  // alignItems: item vertikal rata tengah.
  // gap: jarak antar elemen.
  actionCard: {
    backgroundColor: "#0b1223",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  // color + fontWeight: gaya judul aksi.
  // flex: judul mengambil ruang sisa sebelum panah.
  actionTitle: { color: "#e2e8f0", fontWeight: "700", flex: 1 },

  // color + fontSize + fontWeight: gaya panah navigasi.
  actionArrow: { color: "#67e8f9", fontSize: 22, fontWeight: "700" },

  // backgroundColor: latar state kosong.
  // borderRadius: sudut card fallback.
  // borderWidth + borderColor: outline card fallback.
  // padding: ruang teks fallback.
  emptyCard: {
    backgroundColor: "#0b1223",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 12,
  },

  // color + fontSize: gaya pesan state kosong.
  emptyText: { color: "#94a3b8", fontSize: 13 },

  // backgroundColor: latar tiap request.
  // borderRadius: sudut request card.
  // borderWidth + borderColor: outline card request.
  // padding: ruang isi card request.
  // gap: jarak antar elemen request.
  requestCard: {
    backgroundColor: "#0b1223",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 12,
    gap: 6,
  },

  // flexDirection: judul dan chip status sejajar horizontal.
  // justifyContent: pisahkan kiri-kanan.
  // alignItems: sejajarkan vertikal.
  requestTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  // color + fontWeight: gaya topik request.
  // flex: topik mengambil ruang utama.
  // marginRight: jarak ke chip status.
  requestTopic: {
    color: "#e2e8f0",
    fontWeight: "700",
    flex: 1,
    marginRight: 8,
  },

  // borderRadius: chip jadi kapsul.
  // backgroundColor: warna latar status.
  // paddingHorizontal + paddingVertical: ruang isi chip.
  statusChip: {
    borderRadius: 999,
    backgroundColor: "#164e63",
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  // color + fontSize + fontWeight: gaya teks status.
  statusText: { color: "#ecfeff", fontSize: 10, fontWeight: "700" },

  // color + fontSize + fontWeight: gaya info nama mentor.
  requestTeacher: { color: "#93c5fd", fontSize: 12, fontWeight: "600" },

  // color + fontSize: gaya catatan request.
  // lineHeight: spasi antarbaris agar tetap terbaca.
  requestNote: { color: "#94a3b8", fontSize: 12, lineHeight: 17 },

  // flexDirection: dua tombol aksi berjajar.
  // gap: jarak antar tombol.
  // marginTop: jarak dari teks catatan.
  requestActionRow: { flexDirection: "row", gap: 8, marginTop: 2 },

  // flex: tombol primer berbagi lebar dengan tombol sekunder.
  // backgroundColor: warna CTA primer.
  // borderRadius: sudut tombol.
  // paddingVertical: tinggi area sentuh.
  // alignItems: label tombol rata tengah.
  requestButtonPrimary: {
    flex: 1,
    backgroundColor: "#22d3ee",
    borderRadius: 8,
    paddingVertical: 9,
    alignItems: "center",
  },

  // color + fontSize + fontWeight: gaya label tombol primer.
  requestButtonPrimaryText: {
    color: "#082f49",
    fontSize: 12,
    fontWeight: "800",
  },

  // flex: tombol sekunder berbagi lebar.
  // borderRadius: sudut tombol outline.
  // borderWidth + borderColor: garis tepi tombol.
  // backgroundColor: latar tombol sekunder.
  // paddingVertical: tinggi area sentuh.
  // alignItems: label rata tengah.
  requestButtonSecondary: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#334155",
    backgroundColor: "#0f172a",
    paddingVertical: 9,
    alignItems: "center",
  },

  // color + fontSize + fontWeight: gaya label tombol sekunder.
  requestButtonSecondaryText: {
    color: "#cbd5e1",
    fontSize: 12,
    fontWeight: "700",
  },
});
