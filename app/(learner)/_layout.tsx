import { useAuth } from "@/hooks/useAuth";
import { Ionicons } from "@expo/vector-icons";
import { Redirect, Tabs, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function LearnerLayout() {
  const { signOut, user } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const LOGIN_ROUTE = "/(auth)/login" as const;

  const onLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    try {
      await signOut();
    } catch {
      Alert.alert("Logout gagal", "Terjadi kendala saat proses logout.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (!user) {
    return <Redirect href={LOGIN_ROUTE} />;
  }

  if (user.role === "teacher") {
    return <Redirect href="/(teacher)" />;
  }

  if (user.role === "admin") {
    return <Redirect href="/(admin)" />;
  }

  return (
    <Tabs
      screenOptions={({ route }) => ({
        // Header atas tiap tab learner.
        headerStyle: { backgroundColor: "#0f172a" },
        // Warna teks dan ikon header.
        headerTintColor: "#e2e8f0",
        headerTitleStyle: { fontWeight: "700" },
        // Latar konten halaman.
        sceneStyle: { backgroundColor: "#020617" },
        // Konfigurasi tab bar bawah (background + batas + tinggi area sentuh).
        tabBarStyle: {
          backgroundColor: "#0b1223",
          borderTopColor: "#1f2a44",
          height: 62 + Math.max(insets.bottom, 18),
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 18),
        },
        // Warna item tab aktif.
        tabBarActiveTintColor: "#22d3ee",
        // Warna item tab nonaktif.
        tabBarInactiveTintColor: "#94a3b8",
        tabBarIcon: ({ color, size }) => {
          const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
            index: "home-outline",
            "ai-chat": "sparkles-outline",
            "learning-path": "map-outline",
            mentors: "people-outline",
            library: "library-outline",
            scan: "scan-outline",
            "study-match": "git-network-outline",
          };

          return (
            <Ionicons
              name={iconMap[route.name] ?? "ellipse-outline"}
              size={size}
              color={color}
            />
          );
        },
        headerRight: () => (
          <Pressable
            onPress={() => void onLogout()}
            style={{ marginRight: 12 }}
            disabled={isLoggingOut}
            hitSlop={10}
          >
            <Text style={{ color: "#67e8f9", fontWeight: "700" }}>
              {isLoggingOut ? "Keluar..." : "Logout"}
            </Text>
          </Pressable>
        ),
        headerLeft:
          route.name === "index"
            ? undefined
            : () => (
                <Pressable
                  onPress={() => {
                    if (router.canGoBack()) {
                      router.back();
                      return;
                    }
                    router.replace("/(learner)");
                  }}
                  style={{ marginLeft: 12 }}
                  hitSlop={10}
                >
                  <Ionicons name="arrow-back" size={22} color="#e2e8f0" />
                </Pressable>
              ),
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Beranda" }} />
      <Tabs.Screen name="ai-chat" options={{ title: "Chatbot" }} />
      <Tabs.Screen name="learning-path" options={{ title: "Path" }} />
      <Tabs.Screen name="mentors" options={{ title: "Mentor" }} />
      <Tabs.Screen name="library" options={{ title: "Library" }} />
      <Tabs.Screen name="scan" options={{ href: null, title: "Scan" }} />
      <Tabs.Screen
        name="study-match"
        options={{ href: null, title: "Study Match" }}
      />
    </Tabs>
  );
}
