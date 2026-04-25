import { useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import {
    Linking,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

function hashRoomSeed(seed: string) {
  let hash = 0;

  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }

  return hash;
}

function toGoogleMeetCode(seed: string) {
  const alphabet = "abcdefghijklmnopqrstuvwxyz";
  let value = hashRoomSeed(seed || "room-demo");
  let raw = "";

  for (let i = 0; i < 10; i += 1) {
    value = (value * 1664525 + 1013904223) >>> 0;
    raw += alphabet[value % alphabet.length];
  }

  return `${raw.slice(0, 3)}-${raw.slice(3, 7)}-${raw.slice(7, 10)}`;
}

export default function VideoCallScreen() {
  const { room, displayName, peerName } = useLocalSearchParams<{
    room?: string;
    displayName?: string;
    peerName?: string;
  }>();

  const meetingUrl = useMemo(() => {
    const meetCode = toGoogleMeetCode(room ?? "room-demo");
    return `https://meet.google.com/${meetCode}`;
  }, [room]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.headerCard}>
        <Text style={styles.title}>Face-to-Face via Google Meet</Text>
        <Text style={styles.meta}>You: {displayName ?? "User"}</Text>
        <Text style={styles.meta}>Peer: {peerName ?? "Partner"}</Text>
        <Text style={styles.meta}>Room: {room ?? "demo-room"}</Text>

        <Pressable
          style={styles.actionButton}
          onPress={() => void Linking.openURL(meetingUrl)}
        >
          <Text style={styles.actionButtonText}>Buka di Browser</Text>
        </Pressable>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoText}>
          Google Meet akan dibuka di browser. Pastikan akun Google sudah login
          agar kamera dan mikrofon bisa dipakai dengan lancar.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#020617" },
  container: { padding: 14, gap: 12, paddingBottom: 28 },
  headerCard: {
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  title: { color: "#e2e8f0", fontWeight: "800", fontSize: 16 },
  meta: { color: "#94a3b8", fontSize: 12 },
  actionButton: {
    marginTop: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#22d3ee",
    alignItems: "center",
    paddingVertical: 9,
  },
  actionButtonText: { color: "#67e8f9", fontWeight: "700", fontSize: 12 },
  infoCard: {
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 12,
    padding: 12,
  },
  infoText: { color: "#cbd5e1", fontSize: 12, lineHeight: 18 },
});
