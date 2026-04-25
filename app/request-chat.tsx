import { useAuth } from "@/hooks/useAuth";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

export default function RequestChatScreen() {
  const { requestId } = useLocalSearchParams<{ requestId?: string }>();
  const {
    user,
    requests,
    getUserById,
    sendRequestMessage,
    startOrJoinSession,
    completeSession,
  } = useAuth();
  const router = useRouter();

  const [text, setText] = useState("");

  const request = useMemo(
    () => requests.find((item) => item.id === requestId),
    [requests, requestId],
  );

  const canAccess = useMemo(() => {
    if (!user || !request) return false;
    if (user.role === "admin") return true;
    return [request.learnerId, request.teacherId].includes(user.id);
  }, [user, request]);

  if (!request || !canAccess) {
    return (
      <View style={styles.fallbackContainer}>
        <Text style={styles.fallbackText}>
          Request tidak ditemukan atau kamu tidak punya akses.
        </Text>
      </View>
    );
  }

  const learner = getUserById(request.learnerId);
  const teacher = getUserById(request.teacherId);

  const onSend = async () => {
    const payload = text.trim();
    if (!payload) return;

    const result = await sendRequestMessage({
      requestId: request.id,
      text: payload,
    });
    if (!result.ok) {
      Alert.alert("Gagal mengirim pesan", result.message);
      return;
    }

    setText("");
  };

  const onComplete = async () => {
    const result = await completeSession(request.id);
    if (!result.ok) {
      Alert.alert("Gagal menyelesaikan sesi", result.message);
      return;
    }
    Alert.alert("Berhasil", "Sesi ditandai selesai.");
  };

  const onCall = async () => {
    const callResult = await startOrJoinSession(request.id);
    if (!callResult.ok) {
      Alert.alert("Gagal memulai sesi", callResult.message);
      return;
    }

    const peerName =
      user?.id === request.learnerId ? teacher?.name : learner?.name;

    router.push({
      pathname: "/video-call",
      params: {
        room: callResult.roomCode,
        displayName: user?.name ?? "User",
        peerName: peerName ?? "Mentor Partner",
      },
    } as never);
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={undefined}>
      <View style={styles.headerCard}>
        <Text style={styles.topic}>{request.topic}</Text>
        <Text style={styles.meta}>Pelajar: {learner?.name ?? "Unknown"}</Text>
        <Text style={styles.meta}>Pengajar: {teacher?.name ?? "Unknown"}</Text>
        <Text style={styles.meta}>Status: {request.status}</Text>

        <View style={styles.actionRow}>
          <Pressable style={styles.callButton} onPress={onCall}>
            <Text style={styles.callButtonText}>Face-to-Face</Text>
          </Pressable>
          {user?.role !== "admin" ? (
            <Pressable style={styles.completeButton} onPress={onComplete}>
              <Text style={styles.completeButtonText}>Sesi Selesai</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <ScrollView
        style={styles.chatArea}
        contentContainerStyle={styles.chatContent}
      >
        {request.messages.map((message) => {
          const sender = getUserById(message.senderId);
          const isMe = sender?.id === user?.id;

          return (
            <View
              key={message.id}
              style={[
                styles.messageCard,
                isMe ? styles.messageMine : styles.messageOther,
              ]}
            >
              <Text style={styles.senderName}>{sender?.name ?? "User"}</Text>
              <Text style={styles.messageText}>{message.text}</Text>
              <Text style={styles.messageTime}>
                {new Date(message.createdAt).toLocaleString()}
              </Text>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Tulis pesan..."
          placeholderTextColor="#64748b"
          multiline
          textAlignVertical="top"
        />
        <Pressable style={styles.sendButton} onPress={onSend}>
          <Text style={styles.sendButtonText}>Kirim</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  // flex: layar memenuhi tinggi penuh.
  // backgroundColor: warna dasar layar chat.
  // padding: jarak konten dari tepi layar.
  screen: { flex: 1, backgroundColor: "#020617", padding: 14 },

  // flex: fallback memenuhi layar saat akses ditolak.
  // backgroundColor: latar fallback tetap konsisten.
  // alignItems + justifyContent: pesan fallback dipusatkan.
  // padding: ruang agar teks tidak mepet tepi.
  fallbackContainer: {
    flex: 1,
    backgroundColor: "#020617",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },

  // color + textAlign: gaya teks fallback.
  fallbackText: { color: "#94a3b8", textAlign: "center" },

  // backgroundColor: latar header request.
  // borderWidth + borderColor: outline header.
  // borderRadius: sudut header.
  // padding: ruang isi header.
  // gap: jarak antar baris metadata.
  headerCard: {
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },

  // color + fontWeight + fontSize: gaya topik request.
  topic: { color: "#e2e8f0", fontWeight: "800", fontSize: 16 },

  // color + fontSize: gaya metadata request.
  meta: { color: "#94a3b8", fontSize: 12 },

  // flexDirection: tombol aksi berjajar horizontal.
  // gap: jarak antar tombol aksi.
  // marginTop: jarak dari metadata ke tombol.
  actionRow: { flexDirection: "row", gap: 8, marginTop: 6 },

  // flex: tombol berbagi lebar seimbang.
  // borderRadius: sudut tombol primer.
  // backgroundColor: warna CTA call.
  // paddingVertical: tinggi area sentuh.
  // alignItems: label rata tengah.
  callButton: {
    flex: 1,
    borderRadius: 8,
    backgroundColor: "#22d3ee",
    paddingVertical: 9,
    alignItems: "center",
  },

  // color + fontWeight + fontSize: gaya label tombol call.
  callButtonText: { color: "#082f49", fontWeight: "800", fontSize: 12 },

  // flex: tombol sekunder berbagi lebar.
  // borderRadius: sudut tombol.
  // borderWidth + borderColor: outline tombol sekunder.
  // paddingVertical: tinggi area sentuh.
  // alignItems: label rata tengah.
  completeButton: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#22d3ee",
    paddingVertical: 9,
    alignItems: "center",
  },

  // color + fontWeight + fontSize: gaya label tombol complete.
  completeButtonText: { color: "#67e8f9", fontWeight: "700", fontSize: 12 },

  // flex: area chat mengambil ruang utama.
  // marginTop: jarak dari header card.
  chatArea: { flex: 1, marginTop: 10 },

  // gap: jarak antar bubble.
  // paddingBottom: ruang bawah sebelum input bar.
  chatContent: { gap: 8, paddingBottom: 8 },

  // borderRadius: sudut bubble.
  // borderWidth: ketebalan outline bubble.
  // padding: ruang isi bubble.
  // gap: jarak antar nama, pesan, waktu.
  // maxWidth: batasi lebar bubble agar tetap enak dibaca.
  messageCard: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 9,
    gap: 3,
    maxWidth: "92%",
  },

  // alignSelf: bubble user berada di kanan.
  // backgroundColor + borderColor: styling bubble user.
  messageMine: {
    alignSelf: "flex-end",
    backgroundColor: "#155e75",
    borderColor: "#0e7490",
  },

  // alignSelf: bubble lawan bicara di kiri.
  // backgroundColor + borderColor: styling bubble lawan bicara.
  messageOther: {
    alignSelf: "flex-start",
    backgroundColor: "#0f172a",
    borderColor: "#1f2a44",
  },

  // color + fontWeight + fontSize: gaya nama pengirim.
  senderName: { color: "#67e8f9", fontWeight: "700", fontSize: 11 },

  // color + lineHeight: gaya isi pesan.
  messageText: { color: "#e2e8f0", lineHeight: 18 },

  // color + fontSize: gaya timestamp pesan.
  messageTime: { color: "#94a3b8", fontSize: 10 },

  // flexDirection: input dan tombol kirim berjajar.
  // gap: jarak input ke tombol.
  // alignItems: tombol mengikuti bawah input multiline.
  // marginTop: jarak dari area chat.
  inputRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-end",
    marginTop: 8,
  },

  // flex: input mengambil ruang utama.
  // backgroundColor: latar input.
  // borderWidth + borderColor: outline input.
  // borderRadius: sudut input.
  // color: warna teks input.
  // minHeight + maxHeight: batas tinggi textarea.
  // paddingHorizontal + paddingVertical: ruang dalam input.
  input: {
    flex: 1,
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 10,
    color: "#e2e8f0",
    minHeight: 44,
    maxHeight: 110,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  // borderRadius: sudut tombol kirim.
  // backgroundColor: warna CTA kirim.
  // paddingHorizontal + paddingVertical: area sentuh tombol.
  sendButton: {
    borderRadius: 10,
    backgroundColor: "#22d3ee",
    paddingHorizontal: 14,
    paddingVertical: 11,
  },

  // color + fontWeight: gaya label tombol kirim.
  sendButtonText: { color: "#082f49", fontWeight: "800" },
});
