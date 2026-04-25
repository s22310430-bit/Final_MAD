import { useAuth } from "@/hooks/useAuth";
import { Redirect } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";

function homeByRole(role: "learner" | "teacher" | "admin") {
  switch (role) {
    case "learner":
      return "/(learner)";
    case "teacher":
      return "/(teacher)";
    case "admin":
      return "/(admin)";
    default:
      return "/(auth)/login";
  }
}

export default function IndexRoute() {
  const { isReady, user } = useAuth();

  if (!isReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#22d3ee" />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  return <Redirect href={homeByRole(user.role)} />;
}

const styles = StyleSheet.create({
  // flex: container memenuhi tinggi layar.
  // backgroundColor: warna dasar saat splash/loading auth.
  // alignItems: indikator dirata-tengah horizontal.
  // justifyContent: indikator dirata-tengah vertikal.
  loadingContainer: {
    flex: 1,
    backgroundColor: "#020617",
    alignItems: "center",
    justifyContent: "center",
  },
});
