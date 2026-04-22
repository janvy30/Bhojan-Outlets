import { View, Text, ScrollView, StyleSheet, Pressable } from "react-native";
import { useSubscriptions } from "../../hooks/useSubscriptions";
import PlanCard from "../../components/dashboard/PlanCard";
import { useAuth } from "../../context/AuthContext";

export default function SubscriptionsScreen() {
  const { userToken } = useAuth();
  const { plans, loading } = useSubscriptions(userToken || "");

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Subscriptions</Text>

        <Pressable style={styles.manageBtn}>
          <Text style={styles.manageText}>Manage</Text>
        </Pressable>
      </View>

      {/* Content */}
      <ScrollView>

        {loading ? (
          <Text style={styles.loading}>Loading...</Text>
        ) : (
          plans.map((plan: any) => (
            <PlanCard key={plan.plan_id} plan={plan} />
          ))
        )}

      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#0f172a",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  title: {
    color: "white",
    fontSize: 22,
    fontWeight: "bold",
  },

  manageBtn: {
    backgroundColor: "#2f55ff",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },

  manageText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
  },

  loading: {
    color: "white",
  },
});
