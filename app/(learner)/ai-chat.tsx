import { useAuth } from "@/hooks/useAuth";
import { askTutorAI, summarizeFromImage } from "@/lib/ai";
import * as ImagePicker from "expo-image-picker";
import { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  imageUri?: string;
  modelUsed?: string;
  references?: string[];
};

export default function LearnerChatbotScreen() {
  const { recordAiUsage } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Halo! Aku AI Tutor Opportunity. Tanya konsep, minta ringkasan, atau bantu debugging juga bisa ",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);

  const canSend = useMemo(
    () => input.trim().length > 0 && !loading,
    [input, loading],
  );

  const onScanToLearn = async () => {
    if (loading) return;

    setErrorText(null);

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setErrorText("Izin galeri dibutuhkan untuk menggunakan Upload to Learn.");
      return;
    }

    const picker = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      base64: true,
    });

    if (picker.canceled) return;

    const asset = picker.assets[0];
    if (!asset.base64) {
      setErrorText(
        "Data gambar tidak lengkap (base64). Coba pilih gambar lain.",
      );
      return;
    }

    // Di beberapa perangkat Android (Expo Go), mimeType bisa null.
    const mimeType = asset.mimeType ?? "image/jpeg";

    const scanPromptMessage: ChatMessage = {
      id: `msg-${Date.now()}-scan-user`,
      role: "user",
      text: "Tolong analisis gambar ini dengan mode Upload to Learn.",
      imageUri: asset.uri,
    };

    setMessages((prev) => [...prev, scanPromptMessage]);
    setLoading(true);

    try {
      await recordAiUsage("scan-to-learn");
      const response = await summarizeFromImage({
        base64Data: asset.base64,
        mimeType,
      });

      const quizText =
        response.quiz.length === 0
          ? "- Kuis belum tersedia untuk gambar ini"
          : response.quiz
              .map(
                (item, index) =>
                  `${index + 1}. ${item.question}\n   Jawaban: ${item.answer}`,
              )
              .join("\n");

      const keyPointsText =
        response.keyPoints.length === 0
          ? "- Belum ada poin penting terdeteksi"
          : response.keyPoints.map((item) => `- ${item}`).join("\n");

      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}-scan-assistant`,
          role: "assistant",
          text:
            `📸 Hasil Upload to Learn\n\n` +
            `Ringkasan:\n${response.summary}\n\n` +
            `Poin penting:\n${keyPointsText}\n\n` +
            `Mini kuis:\n${quizText}\n\n` +
            `Teks terdeteksi:\n${response.detectedText}`,
          modelUsed: response.modelUsed,
        },
      ]);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Gagal memproses gambar.";
      setErrorText(message);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}-scan-assistant-error`,
          role: "assistant",
          text: `Maaf, scan gagal diproses: ${message}`,
        },
      ]);
    } finally {
      setLoading(false);
      requestAnimationFrame(() =>
        scrollRef.current?.scrollToEnd({ animated: true }),
      );
    }
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const nextUserMessage: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      role: "user",
      text,
    };

    const nextMessages = [...messages, nextUserMessage];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    setErrorText(null);

    try {
      await recordAiUsage("learner-chatbot");
      const result = await askTutorAI(
        text,
        nextMessages
          .slice(-8)
          .map((item) => ({ role: item.role, text: item.text })),
      );

      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}-assistant`,
          role: "assistant",
          text: result.text,
          modelUsed: result.modelUsed,
          references: result.references,
        },
      ]);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Gagal menghubungi AI.";
      setErrorText(message);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}-assistant-error`,
          role: "assistant",
          text: `Maaf, ada kendala: ${message}`,
        },
      ]);
    } finally {
      setLoading(false);
      requestAnimationFrame(() =>
        scrollRef.current?.scrollToEnd({ animated: true }),
      );
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={undefined}>
      <View style={styles.headerCard}>
        <Text style={styles.title}>Smart Ask Chatbot</Text>
        <Text style={styles.subtitle}>
          Model terbaik: Gemini 2.5 Pro, dengan fallback otomatis jika
          dibutuhkan.
        </Text>
        <Pressable
          style={[styles.scanButton, loading && styles.scanButtonDisabled]}
          onPress={() => void onScanToLearn()}
          disabled={loading}
        >
          <Text style={styles.scanButtonText}>Upload to Learn</Text>
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.chatArea}
        contentContainerStyle={styles.chatContent}
        onContentSizeChange={() =>
          scrollRef.current?.scrollToEnd({ animated: true })
        }
      >
        {messages.map((message) => (
          <View
            key={message.id}
            style={[
              styles.bubble,
              message.role === "user"
                ? styles.bubbleUser
                : styles.bubbleAssistant,
            ]}
          >
            <Text
              style={[
                styles.bubbleText,
                message.role === "user"
                  ? styles.bubbleTextUser
                  : styles.bubbleTextAssistant,
              ]}
            >
              {message.text}
            </Text>

            {message.imageUri ? (
              <Image
                source={{ uri: message.imageUri }}
                style={styles.scanImage}
              />
            ) : null}

            {message.modelUsed ? (
              <Text style={styles.metaText}>Model: {message.modelUsed}</Text>
            ) : null}
            {message.references && message.references.length > 0 ? (
              <Text style={styles.metaText}>
                Referensi: {message.references.join(" • ")}
              </Text>
            ) : null}
          </View>
        ))}

        {loading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color="#22d3ee" />
            <Text style={styles.loadingText}>AI sedang berpikir...</Text>
          </View>
        ) : null}
      </ScrollView>

      {errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Tulis pertanyaan belajar kamu..."
          placeholderTextColor="#64748b"
          multiline
          textAlignVertical="top"
        />
        <Pressable
          style={[styles.sendButton, !canSend && styles.sendButtonDisabled]}
          onPress={sendMessage}
          disabled={!canSend}
        >
          <Text style={styles.sendText}>Kirim</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  // flex: layar memenuhi tinggi penuh.
  // backgroundColor: warna dasar chatbot screen.
  // padding: jarak konten dari tepi layar.
  screen: { flex: 1, backgroundColor: "#020617", padding: 14 },

  // backgroundColor: latar header informasi model.
  // borderWidth + borderColor: outline card header.
  // borderRadius: sudut card header.
  // padding: ruang isi card.
  // gap: jarak antar judul/subjudul.
  headerCard: {
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },

  // color + fontWeight + fontSize: gaya judul chatbot.
  title: { color: "#e2e8f0", fontWeight: "800", fontSize: 16 },

  // color + fontSize: gaya deskripsi model.
  // lineHeight: spasi antarbaris deskripsi.
  subtitle: { color: "#94a3b8", fontSize: 12, lineHeight: 17 },

  // backgroundColor: warna tombol Upload to Learn di area chatbot.
  // borderRadius: sudut tombol scan.
  // alignItems: teks tombol rata tengah.
  // paddingVertical: tinggi area sentuh tombol.
  // marginTop: jarak tombol dari deskripsi model.
  scanButton: {
    backgroundColor: "#22d3ee",
    borderRadius: 10,
    alignItems: "center",
    paddingVertical: 10,
    marginTop: 4,
  },

  // opacity: mengindikasikan tombol scan nonaktif saat loading.
  scanButtonDisabled: { opacity: 0.55 },

  // color + fontWeight: gaya teks tombol scan.
  scanButtonText: { color: "#082f49", fontWeight: "800" },

  // flex: area chat mengambil ruang utama layar.
  // marginTop: jarak dari header card.
  chatArea: { flex: 1, marginTop: 10 },

  // gap: jarak antar bubble pesan.
  // paddingBottom: ruang bawah agar bubble terakhir tidak mepet input.
  chatContent: { gap: 10, paddingBottom: 8 },

  // borderRadius: sudut bubble pesan.
  // borderWidth: ketebalan outline bubble.
  // padding: ruang teks di dalam bubble.
  // gap: jarak antar teks utama dan metadata.
  // maxWidth: membatasi lebar bubble agar mudah dibaca.
  bubble: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    gap: 6,
    maxWidth: "92%",
  },

  // alignSelf: bubble user menempel ke sisi kanan.
  // backgroundColor: latar bubble user.
  // borderColor: outline bubble user.
  bubbleUser: {
    alignSelf: "flex-end",
    backgroundColor: "#155e75",
    borderColor: "#0e7490",
  },

  // alignSelf: bubble assistant menempel ke sisi kiri.
  // backgroundColor: latar bubble assistant.
  // borderColor: outline bubble assistant.
  bubbleAssistant: {
    alignSelf: "flex-start",
    backgroundColor: "#0f172a",
    borderColor: "#1f2a44",
  },

  // fontSize + lineHeight: gaya teks isi bubble.
  bubbleText: { fontSize: 14, lineHeight: 20 },

  // color: warna teks bubble user.
  bubbleTextUser: { color: "#ecfeff" },

  // color: warna teks bubble assistant.
  bubbleTextAssistant: { color: "#dbeafe" },

  // color + fontSize: gaya metadata model/referensi.
  metaText: { color: "#94a3b8", fontSize: 11 },

  // width + height: ukuran preview gambar hasil scan.
  // borderRadius: sudut gambar di bubble.
  // borderWidth + borderColor: outline gambar.
  // marginTop: jarak dari teks bubble.
  scanImage: {
    width: "100%",
    height: 180,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f2a44",
    marginTop: 4,
  },

  // flexDirection: spinner dan teks loading berjajar horizontal.
  // alignItems: spinner dan teks sejajar vertikal.
  // gap: jarak spinner ke teks.
  // paddingHorizontal: ruang kiri/kanan loading row.
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 6,
  },

  // color + fontSize: gaya teks status loading.
  loadingText: { color: "#94a3b8", fontSize: 12 },

  // color + fontSize: gaya pesan error.
  // marginBottom: jarak dari input row di bawahnya.
  errorText: { color: "#fca5a5", fontSize: 12, marginBottom: 6 },

  // flexDirection: input dan tombol kirim berjajar.
  // alignItems: tombol menempel ke bawah input multi-line.
  // gap: jarak input ke tombol.
  // marginTop: jarak dari area chat.
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginTop: 8,
  },

  // flex: input mengambil ruang utama.
  // backgroundColor: latar input.
  // borderRadius: sudut input.
  // borderWidth + borderColor: outline input.
  // color: warna teks input.
  // minHeight + maxHeight: batas tinggi textarea.
  // paddingHorizontal + paddingVertical: ruang dalam input.
  input: {
    flex: 1,
    backgroundColor: "#0b1223",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f2a44",
    color: "#e2e8f0",
    minHeight: 44,
    maxHeight: 110,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  // backgroundColor: warna CTA kirim.
  // borderRadius: sudut tombol.
  // paddingHorizontal + paddingVertical: area sentuh tombol.
  sendButton: {
    backgroundColor: "#22d3ee",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },

  // opacity: menurunkan visibilitas tombol saat tidak aktif.
  sendButtonDisabled: { opacity: 0.45 },

  // color + fontWeight: gaya label tombol kirim.
  sendText: { color: "#082f49", fontWeight: "800" },
});
