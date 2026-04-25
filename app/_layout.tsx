import { AuthProvider } from "@/hooks/useAuth";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          // Latar header stack agar semua halaman punya nuansa dark yang konsisten.
          headerStyle: { backgroundColor: "#0b1223" },
          // Warna teks dan ikon pada area header.
          headerTintColor: "#e2e8f0",
          // Latar konten default untuk seluruh screen di dalam stack.
          contentStyle: { backgroundColor: "#020617" },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(learner)" options={{ headerShown: false }} />
        <Stack.Screen name="(teacher)" options={{ headerShown: false }} />
        <Stack.Screen name="(admin)" options={{ headerShown: false }} />
        <Stack.Screen
          name="request-chat"
          options={{ title: "Mentorship Chat" }}
        />
        <Stack.Screen
          name="video-call"
          options={{ title: "Google Meet Session" }}
        />
      </Stack>
    </AuthProvider>
  );
}
