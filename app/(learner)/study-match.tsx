import {
    findStudyGroup,
    type LearnerLevel,
    type MatchResult,
} from "@/lib/matchmaking";
import { useState } from "react";
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

const LEVELS: LearnerLevel[] = ["Beginner", "Intermediate", "Advanced"];

export default function StudyMatchScreen() {
  const [goal, setGoal] = useState("Belajar React Native untuk internship");
  const [hours, setHours] = useState("8");
  const [level, setLevel] = useState<LearnerLevel>("Beginner");
  const [result, setResult] = useState<MatchResult | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  const onMatch = () => {
    const parsedHours = Number(hours);
    if (!goal.trim()) {
      setErrorText("Goal belajar wajib diisi.");
      return;
    }
    if (!Number.isFinite(parsedHours) || parsedHours <= 0) {
      setErrorText("Jam belajar harus angka valid.");
      return;
    }

    setErrorText(null);
    setResult(
      findStudyGroup({
        goal: goal.trim(),
        level,
        hoursPerWeek: parsedHours,
      }),
    );
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.formCard}>
        <Text style={styles.title}>AI Study Group Matchmaking</Text>
        <Text style={styles.subtitle}>
          Algoritma clustering mencocokkan kamu dengan teman belajar berprofil
          serupa.
        </Text>

        <Text style={styles.label}>Goal Belajar</Text>
        <TextInput
          style={styles.input}
          value={goal}
          onChangeText={setGoal}
          placeholder="Contoh: Menjadi Data Scientist"
          placeholderTextColor="#64748b"
        />

        <Text style={styles.label}>Jam Belajar / Minggu</Text>
        <TextInput
          style={styles.input}
          value={hours}
          onChangeText={setHours}
          keyboardType="numeric"
          placeholder="Contoh: 10"
          placeholderTextColor="#64748b"
        />

        <Text style={styles.label}>Level</Text>
        <View style={styles.levelRow}>
          {LEVELS.map((item) => (
            <Pressable
              key={item}
              style={[
                styles.levelChip,
                level === item && styles.levelChipActive,
              ]}
              onPress={() => setLevel(item)}
            >
              <Text
                style={[
                  styles.levelText,
                  level === item && styles.levelTextActive,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable style={styles.matchButton} onPress={onMatch}>
          <Text style={styles.matchButtonText}>Cari Group</Text>
        </Pressable>

        {errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}
      </View>

      {result ? (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>{result.clusterName}</Text>
          <Text style={styles.resultMeta}>
            Confidence: {(result.confidence * 100).toFixed(0)}%
          </Text>

          <Text style={styles.sectionTitle}>Peer yang Direkomendasikan</Text>
          {result.peers.map((peer) => (
            <View key={peer.id} style={styles.peerCard}>
              <Text style={styles.peerName}>{peer.name}</Text>
              <Text style={styles.peerInfo}>Goal: {peer.goal}</Text>
              <Text style={styles.peerInfo}>
                Level: {peer.level} • {peer.hoursPerWeek} jam/minggu
              </Text>
              <Text style={styles.peerInfo}>
                Availability: {peer.availability}
              </Text>
            </View>
          ))}

          <Text style={styles.sectionTitle}>3-Week Sprint Plan</Text>
          {result.sprintPlan.map((plan, index) => (
            <Text key={`plan-${index}`} style={styles.planText}>
              • {plan}
            </Text>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // flex: layar penuh secara vertikal.
  // backgroundColor: warna dasar halaman.
  screen: { flex: 1, backgroundColor: "#020617" },

  // padding: ruang konten dari tepi layar.
  // gap: jarak antar block utama.
  // paddingBottom: ruang ekstra untuk block terakhir.
  container: { padding: 14, gap: 12, paddingBottom: 26 },

  // backgroundColor: latar card form.
  // borderWidth + borderColor: outline card form.
  // borderRadius: sudut card.
  // padding: ruang isi card.
  // gap: jarak antar field.
  formCard: {
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },

  // color + fontWeight + fontSize: gaya judul fitur.
  title: { color: "#e2e8f0", fontWeight: "800", fontSize: 18 },

  // color + fontSize: gaya subjudul.
  // lineHeight: spasi antarbaris teks.
  subtitle: { color: "#94a3b8", fontSize: 13, lineHeight: 18 },

  // color + fontWeight: gaya label field.
  label: { color: "#cbd5e1", fontWeight: "600" },

  // backgroundColor: latar input.
  // borderRadius: sudut input.
  // borderWidth + borderColor: outline input.
  // color: warna teks input.
  // paddingHorizontal + paddingVertical: ruang dalam input.
  input: {
    backgroundColor: "#0b1223",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f2a44",
    color: "#e2e8f0",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  // flexDirection: chip level berjajar horizontal.
  // gap: jarak antar chip.
  // flexWrap: pindah baris jika ruang sempit.
  levelRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },

  // borderRadius: bentuk kapsul chip.
  // borderWidth + borderColor: outline chip.
  // backgroundColor: latar chip non-aktif.
  // paddingHorizontal + paddingVertical: area sentuh chip.
  levelChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#334155",
    backgroundColor: "#0b1223",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },

  // borderColor + backgroundColor: penanda visual chip aktif.
  levelChipActive: { borderColor: "#22d3ee", backgroundColor: "#155e75" },

  // color + fontSize + fontWeight: gaya label chip.
  levelText: { color: "#cbd5e1", fontSize: 12, fontWeight: "700" },

  // color: warna teks chip saat aktif.
  levelTextActive: { color: "#ecfeff" },

  // backgroundColor: warna CTA matchmaking.
  // borderRadius: sudut tombol.
  // alignItems: label dirata-tengah.
  // paddingVertical: tinggi area sentuh.
  matchButton: {
    backgroundColor: "#22d3ee",
    borderRadius: 10,
    alignItems: "center",
    paddingVertical: 12,
  },

  // color + fontWeight: gaya label tombol utama.
  matchButtonText: { color: "#082f49", fontWeight: "800" },

  // color + fontSize: gaya pesan error validasi.
  errorText: { color: "#fca5a5", fontSize: 12 },

  // backgroundColor: latar card hasil.
  // borderWidth + borderColor: outline card hasil.
  // borderRadius: sudut card hasil.
  // padding: ruang isi card.
  // gap: jarak antar sub-section hasil.
  resultCard: {
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },

  // color + fontSize + fontWeight: gaya judul hasil cluster.
  resultTitle: { color: "#e2e8f0", fontSize: 17, fontWeight: "800" },

  // color + fontSize + fontWeight: gaya meta confidence.
  resultMeta: { color: "#93c5fd", fontSize: 12, fontWeight: "700" },

  // color + marginTop + fontWeight: gaya judul sub-section.
  sectionTitle: { color: "#67e8f9", marginTop: 6, fontWeight: "700" },

  // backgroundColor: latar card peer.
  // borderRadius: sudut card peer.
  // borderWidth + borderColor: outline card peer.
  // padding: ruang isi card peer.
  // gap: jarak antar baris informasi peer.
  peerCard: {
    backgroundColor: "#0f172a",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 10,
    gap: 3,
  },

  // color + fontWeight: gaya nama peer.
  peerName: { color: "#e2e8f0", fontWeight: "700" },

  // color + fontSize: gaya metadata peer.
  peerInfo: { color: "#94a3b8", fontSize: 12 },

  // color + lineHeight: gaya bullet sprint plan.
  planText: { color: "#cbd5e1", lineHeight: 18 },
});
