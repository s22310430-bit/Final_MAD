import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

export default function LearnerMentorsScreen() {
  const {
    user,
    teachers,
    requestsForLearner,
    createMentorshipRequest,
    startOrJoinSession,
    getUserById,
  } = useAuth();
  const router = useRouter();

  const [topic, setTopic] = useState("Diskusi roadmap belajar");
  const [note, setNote] = useState(
    "Saya butuh arahan belajar selama 4 minggu ke depan.",
  );

  const onRequest = async (teacherId: string) => {
    const result = await createMentorshipRequest({
      teacherId,
      topic: topic.trim() || "Diskusi belajar",
      note: note.trim() || "Halo kak, saya ingin mentoring.",
    });

    if (!result.ok) {
      Alert.alert("Gagal kirim request", result.message);
      return;
    }

    Alert.alert("Berhasil", "Request mentoring berhasil dikirim.");
  };

  const onCall = async (requestId: string, teacherName: string) => {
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
      <View style={styles.formCard}>
        <Text style={styles.title}>On-Demand Mentorship</Text>
        <Text style={styles.subtitle}>
          Kirim request ke pengajar, lanjut chat, lalu diskusi langsung di
          aplikasi.
        </Text>

        <Text style={styles.label}>Topik Mentoring</Text>
        <TextInput
          style={styles.input}
          value={topic}
          onChangeText={setTopic}
          placeholder="Topik"
          placeholderTextColor="#64748b"
        />

        <Text style={styles.label}>Pesan Awal</Text>
        <TextInput
          style={[styles.input, styles.noteInput]}
          value={note}
          onChangeText={setNote}
          placeholder="Jelaskan kebutuhan belajar kamu"
          placeholderTextColor="#64748b"
          multiline
          textAlignVertical="top"
        />
      </View>

      <Text style={styles.sectionTitle}>Daftar Pengajar</Text>
      {teachers.map((teacher) => (
        <View key={teacher.id} style={styles.teacherCard}>
          <Text style={styles.teacherName}>{teacher.name}</Text>
          <Text style={styles.teacherSkills}>
            Skill: {(teacher.skills ?? []).join(", ") || "General"}
          </Text>

          <Pressable
            style={styles.requestButton}
            onPress={() => void onRequest(teacher.id)}
          >
            <Text style={styles.requestButtonText}>
              Kirim Request Mentoring
            </Text>
          </Pressable>
        </View>
      ))}

      <Text style={styles.sectionTitle}>Request Saya</Text>
      {requestsForLearner.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>
            Belum ada request. Pilih pengajar di atas untuk memulai.
          </Text>
        </View>
      ) : (
        requestsForLearner.map((request) => {
          const teacher = getUserById(request.teacherId);
          const teacherName = teacher?.name ?? "Pengajar";

          return (
            <View key={request.id} style={styles.requestCard}>
              <View style={styles.requestTop}>
                <Text style={styles.requestTopic}>{request.topic}</Text>
                <Text style={styles.requestStatus}>
                  {request.status.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.requestMeta}>Pengajar: {teacherName}</Text>
              <Text style={styles.requestMeta}>Pesan: {request.note}</Text>

              <View style={styles.requestRow}>
                <Pressable
                  style={styles.secondaryButton}
                  onPress={() =>
                    router.push({
                      pathname: "/request-chat",
                      params: { requestId: request.id },
                    } as never)
                  }
                >
                  <Text style={styles.secondaryButtonText}>Buka Chat</Text>
                </Pressable>
                <Pressable
                  style={styles.primaryButton}
                  onPress={() => void onCall(request.id, teacherName)}
                >
                  <Text style={styles.primaryButtonText}>Face-to-Face</Text>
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
  // Area layar mengisi penuh tinggi device.
  // backgroundColor: warna dasar halaman agar konsisten dengan dark theme aplikasi.
  screen: { flex: 1, backgroundColor: "#020617" },

  // padding: jarak isi dari tepi layar.
  // gap: jarak antar section/card secara vertikal.
  // paddingBottom: ruang ekstra bawah supaya konten akhir tidak ketutup gesture bar.
  container: { padding: 14, gap: 12, paddingBottom: 30 },

  // backgroundColor: latar card form agar terpisah dari background utama.
  // borderRadius: sudut card dibulatkan supaya tampilan lebih halus.
  // borderWidth + borderColor: garis tepi tipis untuk membedakan blok konten.
  // padding: jarak konten form dari sisi card.
  // gap: jarak antar elemen dalam card form.
  formCard: {
    backgroundColor: "#0f172a",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 14,
    gap: 8,
  },

  // color: warna teks judul.
  // fontSize: ukuran judul.
  // fontWeight: ketebalan font supaya menonjol sebagai heading.
  title: { color: "#e2e8f0", fontSize: 18, fontWeight: "800" },

  // color: warna deskripsi sekunder.
  // fontSize: ukuran body text.
  // lineHeight: jarak antarbaris supaya paragraf lebih nyaman dibaca.
  subtitle: { color: "#94a3b8", fontSize: 13, lineHeight: 18 },

  // color + fontWeight: penegasan label field input.
  label: { color: "#cbd5e1", fontWeight: "600" },

  // backgroundColor: latar area ketik.
  // borderWidth + borderColor: frame input agar batas field jelas.
  // borderRadius: sudut input dibulatkan.
  // color: warna teks yang diketik user.
  // paddingHorizontal: ruang kiri/kanan teks input.
  // paddingVertical: ruang atas/bawah teks input.
  input: {
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 10,
    color: "#e2e8f0",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  // minHeight: tinggi minimum textarea pesan awal agar cukup untuk multi-line.
  noteInput: { minHeight: 88 },

  // color: warna judul section.
  // fontWeight: ketebalan heading section.
  // fontSize: ukuran heading section.
  sectionTitle: { color: "#e2e8f0", fontWeight: "700", fontSize: 16 },

  // backgroundColor: latar card mentor.
  // borderRadius: sudut card mentor.
  // borderWidth + borderColor: garis pemisah card dari background.
  // padding: ruang konten mentor dalam card.
  // gap: jarak antar teks informasi mentor.
  teacherCard: {
    backgroundColor: "#0b1223",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 12,
    gap: 5,
  },

  // color: warna nama mentor.
  // fontSize: ukuran nama.
  // fontWeight: dibuat tebal untuk elemen utama card.
  teacherName: { color: "#e2e8f0", fontSize: 15, fontWeight: "800" },

  // color + fontSize: teks metadata skill.
  teacherSkills: { color: "#94a3b8", fontSize: 12 },

  // marginTop: jarak tombol dari informasi mentor di atasnya.
  // borderRadius: sudut tombol.
  // backgroundColor: warna aksi utama (CTA).
  // paddingVertical: tinggi area sentuh tombol.
  // alignItems: membuat label tombol rata tengah horizontal.
  requestButton: {
    marginTop: 6,
    borderRadius: 8,
    backgroundColor: "#22d3ee",
    paddingVertical: 10,
    alignItems: "center",
  },

  // color: warna teks tombol kontras dengan background tombol.
  // fontWeight: menonjolkan CTA.
  // fontSize: ukuran label tombol.
  requestButtonText: { color: "#082f49", fontWeight: "800", fontSize: 12 },

  // backgroundColor + border: card pesan kosong.
  // borderRadius: sudut card fallback.
  // padding: ruang konten teks kosong.
  emptyCard: {
    backgroundColor: "#0b1223",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 12,
  },

  // color + fontSize: teks status kosong.
  emptyText: { color: "#94a3b8", fontSize: 13 },

  // backgroundColor: latar card request.
  // borderRadius: sudut card request.
  // borderWidth + borderColor: garis tepi card request.
  // padding: ruang isi request card.
  // gap: jarak antar elemen detail request.
  requestCard: {
    backgroundColor: "#0b1223",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 12,
    gap: 6,
  },

  // flexDirection: susun top bar secara horizontal.
  // justifyContent: pisahkan judul topik dan status ke dua sisi.
  // alignItems: sejajarkan vertikal tengah.
  requestTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  // color: warna topik request.
  // fontWeight: tebal untuk fokus utama.
  // flex: topik mengambil ruang sisa sebelum status.
  // marginRight: jarak aman sebelum status di kanan.
  requestTopic: {
    color: "#e2e8f0",
    fontWeight: "700",
    flex: 1,
    marginRight: 8,
  },

  // color: aksen status.
  // fontSize + fontWeight: mempertegas label status.
  requestStatus: { color: "#67e8f9", fontSize: 11, fontWeight: "800" },

  // color: teks metadata.
  // fontSize: ukuran teks metadata.
  // lineHeight: jarak baris metadata multi-line.
  requestMeta: { color: "#94a3b8", fontSize: 12, lineHeight: 17 },

  // flexDirection: dua tombol action disusun berdampingan.
  // gap: jarak antar tombol.
  // marginTop: ruang dari metadata di atasnya.
  requestRow: { flexDirection: "row", gap: 8, marginTop: 2 },

  // flex: tombol primer berbagi lebar dengan tombol sekunder.
  // borderRadius: sudut tombol primer.
  // backgroundColor: warna CTA primer.
  // alignItems: label ditengah horizontal.
  // paddingVertical: tinggi area sentuh tombol.
  primaryButton: {
    flex: 1,
    borderRadius: 8,
    backgroundColor: "#22d3ee",
    alignItems: "center",
    paddingVertical: 9,
  },

  // color + fontSize + fontWeight: styling label tombol primer.
  primaryButtonText: { color: "#082f49", fontSize: 12, fontWeight: "800" },

  // flex: lebar tombol sekunder setara tombol primer.
  // borderRadius: sudut tombol sekunder.
  // borderWidth + borderColor: gaya outline button.
  // alignItems: label tombol di tengah.
  // paddingVertical: tinggi area sentuh tombol.
  secondaryButton: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#334155",
    alignItems: "center",
    paddingVertical: 9,
  },

  // color + fontSize + fontWeight: styling label tombol sekunder.
  secondaryButtonText: { color: "#cbd5e1", fontSize: 12, fontWeight: "700" },
});
