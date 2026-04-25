import { useAuth } from "@/hooks/useAuth";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function AdminUsersScreen() {
  const { users, toggleUserActive } = useAuth();

  const onToggle = async (
    userId: string,
    currentActive: boolean,
    userName: string,
  ) => {
    const action = currentActive ? "menonaktifkan" : "mengaktifkan";
    Alert.alert("Konfirmasi", `Yakin ingin ${action} akun ${userName}?`, [
      { text: "Batal", style: "cancel" },
      {
        text: "Lanjut",
        onPress: async () => {
          const result = await toggleUserActive(userId);
          if (!result.ok) {
            Alert.alert("Gagal", result.message);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Manajemen Pengguna</Text>

      {users.map((user) => (
        <View key={user.id} style={styles.userCard}>
          <View style={styles.userTopRow}>
            <View style={styles.userMain}>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.userRole}>{user.role.toUpperCase()}</Text>
            </View>
            <View
              style={[
                styles.statusChip,
                user.isActive ? styles.statusActive : styles.statusInactive,
              ]}
            >
              <Text style={styles.statusText}>
                {user.isActive ? "ACTIVE" : "INACTIVE"}
              </Text>
            </View>
          </View>

          <Text style={styles.userMeta}>Email: {user.email}</Text>

          <Pressable
            style={[
              styles.toggleButton,
              user.role === "admin" && styles.toggleButtonDisabled,
            ]}
            onPress={() => void onToggle(user.id, user.isActive, user.name)}
            disabled={user.role === "admin"}
          >
            <Text style={styles.toggleButtonText}>
              {user.role === "admin"
                ? "Admin tidak bisa diubah"
                : user.isActive
                  ? "Nonaktifkan Akun"
                  : "Aktifkan Akun"}
            </Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // flex: layar memenuhi tinggi penuh.
  // backgroundColor: warna dasar halaman users.
  screen: { flex: 1, backgroundColor: "#020617" },

  // padding: ruang konten dari tepi.
  // gap: jarak antar user card.
  // paddingBottom: ruang bawah ekstra.
  container: { padding: 14, gap: 12, paddingBottom: 28 },

  // color + fontWeight + fontSize: gaya judul halaman.
  title: { color: "#e2e8f0", fontWeight: "800", fontSize: 18 },

  // backgroundColor: latar card user.
  // borderWidth + borderColor: outline card.
  // borderRadius: sudut card.
  // padding: ruang isi card.
  // gap: jarak antar blok informasi.
  userCard: {
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 12,
    padding: 12,
    gap: 5,
  },

  // flexDirection: info user dan status sejajar horizontal.
  // justifyContent: dorong status ke kanan.
  // alignItems: sejajarkan vertikal tengah.
  userTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  // gap: jarak nama dan role.
  userMain: { gap: 2 },

  // color + fontWeight: gaya nama user.
  userName: { color: "#e2e8f0", fontWeight: "700" },

  // color + fontSize + fontWeight: gaya label role.
  userRole: { color: "#67e8f9", fontSize: 11, fontWeight: "700" },

  // borderRadius: bentuk kapsul chip.
  // paddingHorizontal + paddingVertical: ruang isi chip.
  statusChip: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },

  // backgroundColor: latar status aktif.
  statusActive: { backgroundColor: "#14532d" },

  // backgroundColor: latar status nonaktif.
  statusInactive: { backgroundColor: "#7f1d1d" },

  // color + fontSize + fontWeight: gaya teks status.
  statusText: { color: "#ecfeff", fontSize: 10, fontWeight: "700" },

  // color + fontSize: gaya metadata user.
  userMeta: { color: "#94a3b8", fontSize: 12 },

  // marginTop: jarak dari metadata terakhir.
  // borderRadius: sudut tombol.
  // borderWidth + borderColor: outline tombol aksi.
  // alignItems: label tombol rata tengah.
  // paddingVertical: tinggi area sentuh.
  toggleButton: {
    marginTop: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#22d3ee",
    alignItems: "center",
    paddingVertical: 9,
  },

  // opacity: redupkan tombol saat disabled.
  toggleButtonDisabled: { opacity: 0.5 },

  // color + fontSize + fontWeight: gaya label tombol toggle.
  toggleButtonText: { color: "#67e8f9", fontSize: 12, fontWeight: "700" },
});
