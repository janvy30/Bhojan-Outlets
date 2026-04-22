import { ScrollView, StyleSheet, Text, View } from "react-native";
import DashboardActivity from "../../components/client/dashboard/DashboardActivity";
import DashboardSales from "../../components/client/dashboard/DashboardSales";
import DashboardStats from "../../components/client/dashboard/DashboardStats";

export default function DashboardScreen() {
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Dashboard Overview</Text>
        <Text style={styles.subtitle}>
          Welcome back, Admin! Here's what's happening today.
        </Text>
      </View>

      {/* STATS ROW */}
      <DashboardStats />

      <View style={styles.bottomGrid}>
        <DashboardActivity />
        <DashboardSales />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },

  header: {
    marginBottom: 24,
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 6,
    color: "#111827",
  },

  subtitle: {
    color: "#6b7280",
    fontSize: 14,
    lineHeight: 20,
  },

  bottomGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});