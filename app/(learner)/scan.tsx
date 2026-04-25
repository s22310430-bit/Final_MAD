import { useAuth } from "@/hooks/useAuth";
import { summarizeFromImage, type ScanResult } from "@/lib/ai";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
    ActivityIndicator,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function LearnerScanScreen() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const { recordAiUsage } = useAuth();

  const onScan = async () => {
    setErrorText(null);

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setErrorText("Izin galeri dibutuhkan untuk menggunakan fitur scan.");
      return;
    }

    const picker = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      base64: true,
    });

    if (picker.canceled) return;

    const asset = picker.assets[0];
    if (!asset.base64 || !asset.mimeType) {
      setErrorText(
        "Data gambar tidak lengkap (base64/mimeType). Coba pilih gambar lain.",
      );
      return;
    }

    setImageUri(asset.uri);
    setLoading(true);
    setResult(null);

    try {
      await recordAiUsage("scan-to-learn");
      const response = await summarizeFromImage({
        base64Data: asset.base64,
        mimeType: asset.mimeType,
      });
      setResult(response);
    } catch (error) {
      setErrorText(
        error instanceof Error ? error.message : "Gagal memproses gambar.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.headerCard}>
        <Text style={styles.title}>Upload to Learn</Text>
        <Text style={styles.subtitle}>
          Foto catatan atau halaman buku, lalu AI bantu OCR + ringkas + mini
          kuis.
        </Text>

        <Pressable
          style={styles.scanButton}
          onPress={onScan}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#082f49" />
          ) : (
            <Text style={styles.scanButtonText}>Pilih Gambar & Analisis</Text>
          )}
        </Pressable>

        {errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}
      </View>

      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.previewImage} />
      ) : null}

      {result ? (
        <View style={styles.resultCard}>
          <Text style={styles.sectionTitle}>Ringkasan</Text>
          <Text style={styles.summaryText}>{result.summary}</Text>

          <Text style={styles.sectionTitle}>Teks Terdeteksi</Text>
          <Text style={styles.detectedText}>{result.detectedText}</Text>

          <Text style={styles.sectionTitle}>Poin Penting</Text>
          {result.keyPoints.map((item, index) => (
            <Text key={`point-${index}`} style={styles.bulletText}>
              • {item}
            </Text>
          ))}

          <Text style={styles.sectionTitle}>Mini Quiz</Text>
          {result.quiz.length === 0 ? (
            <Text style={styles.detectedText}>
              Kuis belum tersedia untuk gambar ini.
            </Text>
          ) : (
            result.quiz.map((item, index) => (
              <View key={`quiz-${index}`} style={styles.quizCard}>
                <Text style={styles.quizQuestion}>
                  Q{index + 1}. {item.question}
                </Text>
                <Text style={styles.quizAnswer}>A: {item.answer}</Text>
              </View>
            ))
          )}

          <Text style={styles.modelText}>Model: {result.modelUsed}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // flex: layar memenuhi tinggi penuh.
  // backgroundColor: warna dasar halaman scan.
  screen: { flex: 1, backgroundColor: "#020617" },

  // padding: ruang konten dari tepi layar.
  // gap: jarak antar block fitur.
  // paddingBottom: ruang ekstra bawah untuk scroll.
  container: { padding: 14, gap: 12, paddingBottom: 28 },

  // backgroundColor: latar card kontrol scan.
  // borderWidth + borderColor: outline card.
  // borderRadius: sudut card.
  // padding: ruang isi card.
  // gap: jarak antar elemen di card.
  headerCard: {
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },

  // color + fontSize + fontWeight: gaya judul fitur.
  title: { color: "#e2e8f0", fontSize: 18, fontWeight: "800" },

  // color + fontSize: gaya deskripsi fitur.
  // lineHeight: spasi antarbaris.
  subtitle: { color: "#94a3b8", fontSize: 13, lineHeight: 18 },

  // backgroundColor: warna CTA scan.
  // borderRadius: sudut tombol.
  // paddingVertical: tinggi area sentuh.
  // alignItems: label tombol rata tengah.
  scanButton: {
    backgroundColor: "#22d3ee",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },

  // color + fontWeight: gaya label tombol scan.
  scanButtonText: { color: "#082f49", fontWeight: "800" },

  // color + fontSize: gaya pesan error.
  errorText: { color: "#fca5a5", fontSize: 12 },

  // width: preview mengikuti lebar kontainer.
  // height: tinggi fix area preview.
  // borderRadius: sudut preview.
  // borderWidth + borderColor: outline preview.
  // backgroundColor: latar fallback saat image loading.
  previewImage: {
    width: "100%",
    height: 220,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1f2a44",
    backgroundColor: "#0f172a",
  },

  // backgroundColor: latar hasil analisis.
  // borderWidth + borderColor: outline hasil.
  // borderRadius: sudut card hasil.
  // padding: ruang isi hasil.
  // gap: jarak antar section hasil.
  resultCard: {
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },

  // color + fontWeight: gaya judul section hasil.
  // marginTop: jarak dari blok sebelumnya.
  sectionTitle: { color: "#67e8f9", fontWeight: "700", marginTop: 4 },

  // color + lineHeight: gaya ringkasan utama.
  summaryText: { color: "#e2e8f0", lineHeight: 20 },

  // color + lineHeight: gaya teks OCR mentah.
  detectedText: { color: "#94a3b8", lineHeight: 18 },

  // color + lineHeight: gaya bullet key points.
  bulletText: { color: "#cbd5e1", lineHeight: 18 },

  // backgroundColor: latar item quiz.
  // borderWidth + borderColor: outline quiz item.
  // borderRadius: sudut quiz card.
  // padding: ruang isi quiz.
  // gap: jarak pertanyaan-jawaban.
  quizCard: {
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 10,
    padding: 10,
    gap: 4,
  },

  // color + fontWeight: gaya pertanyaan quiz.
  quizQuestion: { color: "#e2e8f0", fontWeight: "700" },

  // color: gaya jawaban quiz.
  quizAnswer: { color: "#94a3b8" },

  // color + fontSize: gaya teks info model AI.
  // marginTop: jarak dari section sebelumnya.
  modelText: { color: "#93c5fd", fontSize: 12, marginTop: 4 },
});
