import { View, Text, Pressable, StyleSheet, useWindowDimensions } from "react-native";

export default function DashboardHeader({ navigation }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const handleAddClient = () => {
    navigation.navigate("ClientOnboarding");
  };

  return (
    <View style={styles.container}>
      <View style={styles.titleBlock}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>
          Overview of clients, payments, and onboarding progress.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  titleBlock: {
    gap: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0f172a",
  },
  subtitle: {
    fontSize: 13,
    color: "#64748b",
  },
});