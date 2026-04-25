import { useAuth } from "@/hooks/useAuth";
import { Ionicons } from "@expo/vector-icons";
import { Redirect, Tabs, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function AdminLayout() {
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

  if (user.role === "learner") {
    return <Redirect href="/(learner)" />;
  }

  if (user.role === "teacher") {
    return <Redirect href="/(teacher)" />;
  }

  return (
    <Tabs
      screenOptions={({ route }) => ({
        // Header global untuk area admin.
        headerStyle: { backgroundColor: "#0f172a" },
        // Warna teks/icon header agar kontras.
        headerTintColor: "#e2e8f0",
        headerTitleStyle: { fontWeight: "700" },
        // Latar utama konten admin.
        sceneStyle: { backgroundColor: "#020617" },
        // Pengaturan visual tab bar bawah.
        tabBarStyle: {
          backgroundColor: "#0b1223",
          borderTopColor: "#1f2a44",
          height: 62 + Math.max(insets.bottom, 18),
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 18),
        },
        // Aksen tab aktif.
        tabBarActiveTintColor: "#22d3ee",
        // Warna tab nonaktif.
        tabBarInactiveTintColor: "#94a3b8",
        tabBarIcon: ({ color, size }) => {
          const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
            index: "speedometer-outline",
            users: "people-outline",
            sessions: "videocam-outline",
            reports: "bar-chart-outline",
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
            style={{ marginRight: 12 }}
            onPress={() => void onLogout()}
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
                    router.replace("/(admin)");
                  }}
                  style={{ marginLeft: 12 }}
                  hitSlop={10}
                >
                  <Ionicons name="arrow-back" size={22} color="#e2e8f0" />
                </Pressable>
              ),
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Overview" }} />
      <Tabs.Screen name="users" options={{ title: "Users" }} />
      <Tabs.Screen name="sessions" options={{ title: "Sessions" }} />
      <Tabs.Screen name="reports" options={{ title: "Reports" }} />
    </Tabs>
  );
}
