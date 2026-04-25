import { useAuth } from "@/hooks/useAuth";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

type RegisterRole = "learner" | "teacher";

export default function RegisterScreen() {
  const { register } = useAuth();

  const [role, setRole] = useState<RegisterRole>("learner");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const onRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert(
        "Data belum lengkap",
        "Nama, email, dan password wajib diisi.",
      );
      return;
    }

    setLoading(true);
    const result = await register({
      role,
      name: name.trim(),
      email: email.trim(),
      password: password.trim(),
    });
    setLoading(false);

    if (!result.ok) {
      Alert.alert("Gagal daftar", result.message);
      return;
    }

    Alert.alert("Berhasil", "Akun berhasil dibuat dan kamu langsung login.");
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Buat Akun Opportunity</Text>
        <Text style={styles.subtitle}>
          Daftar sebagai pelajar atau pengajar. Role admin dikelola internal.
        </Text>

        <Text style={styles.label}>Peran</Text>
        <View style={styles.roleRow}>
          <Pressable
            style={[
              styles.roleChip,
              role === "learner" && styles.roleChipActive,
            ]}
            onPress={() => setRole("learner")}
          >
            <Text
              style={[
                styles.roleText,
                role === "learner" && styles.roleTextActive,
              ]}
            >
              Pelajar
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.roleChip,
              role === "teacher" && styles.roleChipActive,
            ]}
            onPress={() => setRole("teacher")}
          >
            <Text
              style={[
                styles.roleText,
                role === "teacher" && styles.roleTextActive,
              ]}
            >
              Pengajar
            </Text>
          </Pressable>
        </View>

        <Text style={styles.label}>Nama</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Nama lengkap"
          placeholderTextColor="#64748b"
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="email"
          placeholderTextColor="#64748b"
        />

        <Text style={styles.label}>Password</Text>
        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            placeholder="password"
            placeholderTextColor="#64748b"
          />
          <Pressable
            style={styles.eyeButton}
            onPress={() => setShowPassword(!showPassword)}
          >
            <MaterialCommunityIcons
              name={showPassword ? "eye-off" : "eye"}
              size={20}
              color="#67e8f9"
            />
          </Pressable>
        </View>

        <Pressable
          style={styles.submitButton}
          onPress={onRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#082f49" />
          ) : (
            <Text style={styles.submitText}>Daftar & Login</Text>
          )}
        </Pressable>

        <Link href="/(auth)/login" asChild>
          <Pressable style={styles.backButton}>
            <Text style={styles.backText}>Sudah punya akun? Login</Text>
          </Pressable>
        </Link>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // flex: layar memenuhi tinggi penuh.
  // backgroundColor: warna dasar halaman register.
  screen: { flex: 1, backgroundColor: "#020617" },

  // padding: ruang konten dari tepi layar.
  // paddingBottom: ruang bawah agar tombol tidak mepet.
  container: { padding: 16, paddingBottom: 24 },

  // backgroundColor: latar card form.
  // borderRadius: sudut card.
  // borderWidth + borderColor: outline card.
  // padding: ruang isi card.
  // gap: jarak antar elemen form.
  card: {
    backgroundColor: "#0b1223",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 14,
    gap: 10,
  },

  // color + fontSize + fontWeight: gaya judul register.
  title: { color: "#e2e8f0", fontSize: 20, fontWeight: "800" },

  // color + fontSize: gaya subtitle.
  // lineHeight: spasi antarbaris subtitle.
  subtitle: { color: "#94a3b8", fontSize: 13, lineHeight: 18 },

  // color + fontWeight: gaya label input.
  label: { color: "#cbd5e1", fontWeight: "600" },

  // flexDirection: pilihan role berjajar.
  // gap: jarak antar chip role.
  roleRow: { flexDirection: "row", gap: 8 },

  // flex: dua chip berbagi lebar sama.
  // borderRadius: bentuk kapsul chip.
  // borderWidth + borderColor: outline chip.
  // backgroundColor: latar chip non-aktif.
  // paddingVertical: tinggi area sentuh chip.
  // alignItems: label di tengah.
  roleChip: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#334155",
    backgroundColor: "#0f172a",
    paddingVertical: 10,
    alignItems: "center",
  },

  // backgroundColor + borderColor: styling chip aktif.
  roleChipActive: { backgroundColor: "#155e75", borderColor: "#22d3ee" },

  // color + fontWeight: gaya label chip.
  roleText: { color: "#cbd5e1", fontWeight: "700" },

  // color: teks chip aktif.
  roleTextActive: { color: "#ecfeff" },

  // borderRadius: sudut input.
  // borderWidth + borderColor: outline input.
  // backgroundColor: latar input.
  // color: warna teks input.
  // paddingHorizontal + paddingVertical: ruang dalam input.
  input: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f2a44",
    backgroundColor: "#0f172a",
    color: "#e2e8f0",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  // flexDirection: menempatkan input dan icon mata secara horizontal.
  // alignItems: icon mata rata vertikal tengah.
  // borderRadius: sudut container password.
  // borderWidth + borderColor: outline password container.
  // backgroundColor: latar password container.
  // paddingHorizontal: ruang dalam untuk input dan icon.
  // paddingRight: ruang ekstra untuk icon eye button.
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f2a44",
    backgroundColor: "#0f172a",
    paddingHorizontal: 12,
    paddingRight: 4,
  },

  // flex: input password mengisi sisa ruang horizontal.
  // borderWidth: 0 karena border sudah di container.
  // backgroundColor: transparent karena latar sudah di container.
  // color: warna teks input.
  // paddingVertical: ruang dalam input vertikal.
  passwordInput: {
    flex: 1,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "#e2e8f0",
    paddingVertical: 10,
  },

  // paddingHorizontal + paddingVertical: area sentuh icon.
  // justifyContent + alignItems: icon rata tengah di button.
  eyeButton: {
    paddingHorizontal: 8,
    paddingVertical: 8,
    justifyContent: "center",
    alignItems: "center",
  },

  // backgroundColor: warna CTA daftar.
  // borderRadius: sudut tombol submit.
  // paddingVertical: tinggi area sentuh.
  // alignItems: label tombol rata tengah.
  // marginTop: jarak dari input terakhir.
  submitButton: {
    backgroundColor: "#22d3ee",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 4,
  },

  // color + fontWeight + fontSize: gaya label tombol submit.
  submitText: { color: "#082f49", fontWeight: "800", fontSize: 15 },

  // borderRadius: sudut tombol sekunder.
  // borderWidth + borderColor: outline tombol.
  // paddingVertical: tinggi area sentuh.
  // alignItems: label rata tengah.
  backButton: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#334155",
    paddingVertical: 10,
    alignItems: "center",
  },

  // color + fontWeight: gaya label tombol kembali.
  backText: { color: "#cbd5e1", fontWeight: "600" },
});
