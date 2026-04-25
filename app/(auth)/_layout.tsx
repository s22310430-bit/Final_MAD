import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        // Header auth screen dibuat kontras agar judul form mudah dibaca.
        headerStyle: { backgroundColor: "#0f172a" },
        // Warna teks/icon header.
        headerTintColor: "#e2e8f0",
        // Latar default halaman login/register.
        contentStyle: { backgroundColor: "#020617" },
      }}
    >
      <Stack.Screen name="login" options={{ title: "Login Opportunity" }} />
      <Stack.Screen name="register" options={{ title: "Daftar Akun" }} />
    </Stack>
  );
}
