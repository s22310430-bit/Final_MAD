import { useAuth } from "@/hooks/useAuth";
import type { UserRole } from "@/lib/types";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Link, Redirect } from "expo-router";
import { useMemo, useState } from "react";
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

const ROLE_OPTIONS: { key: UserRole; label: string }[] = [
  { key: "learner", label: "Pelajar" },
  { key: "teacher", label: "Pengajar" },
  { key: "admin", label: "Admin" },
];

const GUEST_CREDENTIALS: Record<UserRole, { email: string; password: string }> =
  {
    learner: { email: "learner@opportunity.id", password: "learner123" },
    teacher: { email: "teacher@opportunity.id", password: "teacher123" },
    admin: { email: "admin@opportunity.id", password: "admin123" },
  };

function roleRoute(role: UserRole) {
  if (role === "learner") return "/(learner)";
  if (role === "teacher") return "/(teacher)";
  return "/(admin)";
}

export default function LoginScreen() {
  const { user, signIn } = useAuth();

  const [role, setRole] = useState<UserRole>("learner");
  const [email, setEmail] = useState(GUEST_CREDENTIALS.learner.email);
  const [password, setPassword] = useState(GUEST_CREDENTIALS.learner.password);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const currentGuest = useMemo(() => GUEST_CREDENTIALS[role], [role]);

  if (user) {
    return <Redirect href={roleRoute(user.role)} />;
  }

  const useGuestCredential = () => {
    setEmail(currentGuest.email);
    setPassword(currentGuest.password);
  };

  const onLogin = async () => {
    setLoading(true);
    const result = await signIn({ email, password, role });
    setLoading(false);

    if (!result.ok) {
      Alert.alert("Login gagal", result.message);
      return;
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.title}>Opportunity</Text>
        <Text style={styles.subtitle}>
          Belajar tanpa batas, Kesempatan untuk semua
        </Text>
        <Text style={styles.description}>
          Login sesuai peran untuk membuka beranda khusus Pelajar atau Pengajar
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Pilih Peran</Text>
        <View style={styles.roleRow}>
          {ROLE_OPTIONS.map((option) => (
            <Pressable
              key={option.key}
              style={[
                styles.roleChip,
                role === option.key && styles.roleChipActive,
              ]}
              onPress={() => {
                setRole(option.key);
                setEmail(GUEST_CREDENTIALS[option.key].email);
                setPassword(GUEST_CREDENTIALS[option.key].password);
              }}
            >
              <Text
                style={[
                  styles.roleChipText,
                  role === option.key && styles.roleChipTextActive,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          placeholder="email"
          placeholderTextColor="#64748b"
          keyboardType="email-address"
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

        <Pressable style={styles.demoButton} onPress={useGuestCredential}>
          <Text style={styles.demoButtonText}>Isi otomatis akun tamu</Text>
        </Pressable>

        <Pressable
          style={styles.loginButton}
          onPress={onLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#082f49" />
          ) : (
            <Text style={styles.loginButtonText}>Login</Text>
          )}
        </Pressable>

        <Link href="/(auth)/register" asChild>
          <Pressable style={styles.registerButton}>
            <Text style={styles.registerButtonText}>
              Belum punya akun? Daftar
            </Text>
          </Pressable>
        </Link>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // flex: layar memenuhi tinggi device.
  // backgroundColor: warna dasar halaman login.
  screen: { flex: 1, backgroundColor: "#020617" },

  // padding: ruang konten dari sisi layar.
  // gap: jarak antar hero dan card form.
  // paddingBottom: ruang bawah saat scroll di layar kecil.
  container: { padding: 16, gap: 14, paddingBottom: 24 },

  // backgroundColor: latar hero branding.
  // borderWidth + borderColor: outline hero card.
  // borderRadius: sudut hero card.
  // padding: ruang isi hero.
  // gap: jarak antar teks branding.
  hero: {
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 16,
    padding: 16,
    gap: 4,
  },

  // color + fontSize + fontWeight: gaya judul brand.
  title: { color: "#e2e8f0", fontSize: 24, fontWeight: "800" },

  // color + fontWeight: gaya subtitle hero.
  subtitle: { color: "#67e8f9", fontWeight: "700" },

  // color + fontSize: gaya deskripsi hero.
  // lineHeight: jarak antarbaris deskripsi.
  description: { color: "#94a3b8", fontSize: 13, lineHeight: 18 },

  // backgroundColor: latar card form login.
  // borderWidth + borderColor: outline card.
  // borderRadius: sudut card.
  // padding: ruang isi form.
  // gap: jarak antar elemen form.
  card: {
    backgroundColor: "#0b1223",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },

  // color + fontWeight: gaya label field input.
  label: { color: "#cbd5e1", fontWeight: "600" },

  // flexDirection: chip role berjajar horizontal.
  // gap: jarak antar chip.
  // flexWrap: pindah baris jika ruang sempit.
  roleRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },

  // borderRadius: bentuk kapsul chip.
  // borderWidth + borderColor: outline chip.
  // backgroundColor: latar chip non-aktif.
  // paddingHorizontal + paddingVertical: area sentuh chip.
  roleChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#334155",
    backgroundColor: "#0f172a",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },

  // backgroundColor + borderColor: styling chip aktif.
  roleChipActive: { backgroundColor: "#155e75", borderColor: "#22d3ee" },

  // color + fontWeight + fontSize: gaya teks chip.
  roleChipText: { color: "#cbd5e1", fontWeight: "700", fontSize: 12 },

  // color: teks chip saat aktif.
  roleChipTextActive: { color: "#ecfeff" },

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

  // borderWidth + borderColor: outline tombol demo.
  // borderRadius: sudut tombol demo.
  // paddingVertical: tinggi area sentuh.
  // alignItems: label tombol rata tengah.
  demoButton: {
    borderWidth: 1,
    borderColor: "#22d3ee",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },

  // color + fontWeight: gaya label tombol demo.
  demoButtonText: { color: "#67e8f9", fontWeight: "700" },

  // backgroundColor: warna CTA login.
  // borderRadius: sudut tombol.
  // paddingVertical: tinggi area sentuh.
  // alignItems: label rata tengah.
  loginButton: {
    backgroundColor: "#22d3ee",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },

  // color + fontWeight + fontSize: gaya teks tombol login.
  loginButtonText: { color: "#082f49", fontWeight: "800", fontSize: 15 },

  // borderRadius: sudut tombol sekunder.
  // borderWidth + borderColor: outline tombol.
  // paddingVertical: tinggi area sentuh.
  // alignItems: label rata tengah.
  registerButton: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#334155",
    paddingVertical: 10,
    alignItems: "center",
  },

  // color + fontWeight: gaya label tombol register.
  registerButtonText: { color: "#cbd5e1", fontWeight: "600" },
});
