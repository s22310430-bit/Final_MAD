import { useAuth } from "@/hooks/useAuth";
import { generateLearningPath, type GeneratedPath } from "@/lib/ai";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;

export default function LearningPathScreen() {
  const [goal, setGoal] = useState("Menjadi Web Developer");
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("Beginner");
  const [hours, setHours] = useState("8");
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [path, setPath] = useState<GeneratedPath | null>(null);

  const router = useRouter();
  const { recordAiUsage } = useAuth();

  const onGenerate = async () => {
    const parsedHours = Number(hours);

    if (!goal.trim()) {
      setErrorText("Goal wajib diisi.");
      return;
    }
    if (!Number.isFinite(parsedHours) || parsedHours <= 0) {
      setErrorText("Jam belajar harus angka valid.");
      return;
    }

    setLoading(true);
    setErrorText(null);

    try {
      await recordAiUsage("learning-path");
      const result = await generateLearningPath({
        goal: goal.trim(),
        level,
        hoursPerWeek: parsedHours,
      });
      setPath(result);
    } catch (error) {
      setErrorText(
        error instanceof Error ? error.message : "Gagal membuat learning path.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.formCard}>
        <Text style={styles.title}>AI-Powered Personal Learning Path</Text>
        <Text style={styles.subtitle}>
          Kurikulum adaptif berdasarkan tujuan karier dan kapasitas belajar
          kamu.
        </Text>

        <Text style={styles.label}>Goal Karier</Text>
        <TextInput
          style={styles.input}
          value={goal}
          onChangeText={setGoal}
          placeholder="Contoh: Menjadi Data Analyst"
          placeholderTextColor="#64748b"
        />

        <Text style={styles.label}>Level Saat Ini</Text>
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

        <Text style={styles.label}>Jam Belajar / Minggu</Text>
        <TextInput
          style={styles.input}
          value={hours}
          onChangeText={setHours}
          keyboardType="numeric"
          placeholder="Contoh: 10"
          placeholderTextColor="#64748b"
        />

        <Pressable
          style={styles.generateButton}
          onPress={onGenerate}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#082f49" />
          ) : (
            <Text style={styles.generateText}>Generate Path</Text>
          )}
        </Pressable>

        <Pressable
          style={styles.matchButton}
          onPress={() => router.push("/(learner)/study-match" as never)}
        >
          <Text style={styles.matchText}>Cari Study Group Match</Text>
        </Pressable>

        {errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}
      </View>

      {path ? (
        <View style={styles.resultCard}>
          <Text style={styles.pathTitle}>{path.title}</Text>
          <Text style={styles.pathSummary}>{path.summary}</Text>
          <Text style={styles.modelBadge}>Model: {path.modelUsed}</Text>
          <Text style={styles.metaText}>
            Estimasi durasi: {path.estimatedWeeks} minggu
          </Text>

          {path.steps.map((step) => (
            <View key={`${step.week}-${step.focus}`} style={styles.stepCard}>
              <Text style={styles.stepTitle}>
                Week {step.week} • {step.focus}
              </Text>

              {step.goals.map((goalItem, index) => (
                <Text
                  key={`${step.week}-goal-${index}`}
                  style={styles.stepBullet}
                >
                  • {goalItem}
                </Text>
              ))}

              {step.resources.length > 0 ? (
                <>
                  <Text style={styles.stepSection}>Resource</Text>
                  {step.resources.map((resource) => (
                    <Text
                      key={`${step.week}-${resource.url}`}
                      style={styles.resourceItem}
                    >
                      - {resource.title} ({resource.type})
                    </Text>
                  ))}
                </>
              ) : null}

              <Text style={styles.stepSection}>Task</Text>
              <Text style={styles.stepTask}>{step.task}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // flex: layar memenuhi tinggi device.
  // backgroundColor: warna dasar halaman.
  screen: { flex: 1, backgroundColor: "#020617" },

  // padding: ruang konten dari tepi layar.
  // gap: jarak antar section.
  // paddingBottom: ruang ekstra bawah untuk scroll yang nyaman.
  container: { padding: 14, gap: 12, paddingBottom: 28 },

  // backgroundColor: latar card form input.
  // borderRadius: sudut card.
  // borderWidth + borderColor: outline card.
  // padding: ruang isi card.
  // gap: jarak antar field.
  formCard: {
    backgroundColor: "#0f172a",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 14,
    gap: 10,
  },

  // color + fontSize + fontWeight: gaya judul fitur.
  title: { color: "#e2e8f0", fontSize: 18, fontWeight: "800" },

  // color + fontSize: gaya subtitle.
  // lineHeight: jarak baris agar deskripsi nyaman dibaca.
  subtitle: { color: "#94a3b8", fontSize: 13, lineHeight: 18 },

  // color + fontWeight: gaya label field.
  label: { color: "#cbd5e1", fontWeight: "600" },

  // backgroundColor: latar input.
  // borderWidth + borderColor: batas area input.
  // borderRadius: sudut input dibulatkan.
  // color: warna teks yang diketik user.
  // paddingHorizontal + paddingVertical: ruang dalam input.
  input: {
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 10,
    color: "#e2e8f0",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  // flexDirection: chip level berjajar.
  // gap: jarak antar chip.
  // flexWrap: chip pindah baris saat ruang sempit.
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

  // backgroundColor + borderColor: penanda chip aktif.
  levelChipActive: { backgroundColor: "#155e75", borderColor: "#22d3ee" },

  // color + fontWeight + fontSize: gaya label chip.
  levelText: { color: "#cbd5e1", fontWeight: "700", fontSize: 12 },

  // color: warna teks saat chip aktif.
  levelTextActive: { color: "#ecfeff" },

  // backgroundColor: warna CTA generate.
  // borderRadius: sudut tombol.
  // paddingVertical: tinggi area sentuh.
  // alignItems: label ditengah horizontal.
  generateButton: {
    backgroundColor: "#22d3ee",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },

  // color + fontWeight: gaya label tombol generate.
  generateText: { color: "#082f49", fontWeight: "800" },

  // borderRadius: sudut tombol sekunder.
  // borderWidth + borderColor: outline tombol sekunder.
  // paddingVertical: tinggi area sentuh.
  // alignItems: label rata tengah.
  matchButton: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#22d3ee",
    paddingVertical: 10,
    alignItems: "center",
  },

  // color + fontWeight: gaya label tombol sekunder.
  matchText: { color: "#67e8f9", fontWeight: "700" },

  // color + fontSize: gaya teks error validasi/input.
  errorText: { color: "#fca5a5", fontSize: 12 },

  // backgroundColor: latar card hasil.
  // borderRadius: sudut card hasil.
  // borderColor + borderWidth: outline card hasil.
  // padding: ruang isi card.
  // gap: jarak antar blok hasil.
  resultCard: {
    backgroundColor: "#0b1223",
    borderRadius: 14,
    borderColor: "#1f2a44",
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },

  // color + fontSize + fontWeight: gaya judul path.
  pathTitle: { color: "#e2e8f0", fontSize: 17, fontWeight: "800" },

  // color + fontSize: gaya ringkasan path.
  // lineHeight: spasi antarbaris teks.
  pathSummary: { color: "#94a3b8", fontSize: 13, lineHeight: 18 },

  // color + fontSize + fontWeight: gaya badge model.
  modelBadge: { color: "#67e8f9", fontSize: 12, fontWeight: "700" },

  // color + fontSize: gaya metadata durasi.
  metaText: { color: "#cbd5e1", fontSize: 12 },

  // backgroundColor: latar step mingguan.
  // borderRadius: sudut step card.
  // borderWidth + borderColor: outline step card.
  // padding: ruang isi step.
  // gap: jarak antar elemen step.
  stepCard: {
    backgroundColor: "#0f172a",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 10,
    gap: 4,
  },

  // color + fontWeight: gaya judul step.
  stepTitle: { color: "#e2e8f0", fontWeight: "700" },

  // color + fontSize: gaya bullet goal.
  // lineHeight: spasi antarbaris bullet.
  stepBullet: { color: "#cbd5e1", fontSize: 12, lineHeight: 17 },

  // color + fontSize + fontWeight: gaya subjudul section per step.
  // marginTop: jarak dari konten sebelumnya.
  stepSection: {
    color: "#67e8f9",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 3,
  },

  // color + fontSize: gaya item resource.
  resourceItem: { color: "#93c5fd", fontSize: 12 },

  // color + fontSize: gaya deskripsi task.
  // lineHeight: jarak antarbaris task.
  stepTask: { color: "#cbd5e1", fontSize: 12, lineHeight: 17 },
});
