import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useEffect, useState} from "react";
import { router } from "../../src/navigation/router";
import api from "../../src/services/api";
import { calculatePlanPrice } from "../../src/utils/pricing";
import PlanCard from "../../src/components/dashboard/PlanCard";

export default function SubscriptionsScreen({ navigation }: any) {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCycle, setSelectedCycle] = useState("monthly");
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  const availableCycles = [
    "monthly",
    "quarterly",
    "half-yearly",
    "yearly",
  ];

  /* =========================
     FETCH PLANS
  ========================= */
  const fetchPlans = async () => {
    try {
      setLoading(true);

      const res = await api.get("/permissions/all-plans-actions");

      if (res.data?.success) {
        setPlans(res.data.data || []);
      }
    } catch (err: any) {
      console.log("ERROR:", err?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  /* =========================
     AUTO SELECT FIRST CYCLE
  ========================= */
  useEffect(() => {
    if (plans.length > 0) {
      const firstCycle =
        plans[0]?.billing_options?.[0]?.cycle;

      if (firstCycle) {
        setSelectedCycle(firstCycle);
      }
    }
  }, [plans]);

  /* =========================
     REFRESH AFTER RETURN
  ========================= */
  useEffect(() => {
    if (!navigation?.addListener) return;

    const unsubscribe = navigation.addListener("focus", () => {
      fetchPlans();
    });

    return unsubscribe;
  }, [navigation]);

  const filteredPlans = plans.filter(
    (p: any) =>
      !p.plan_name?.toLowerCase().includes("trial")
  );

  /* =========================
     UI
  ========================= */
  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>Subscriptions</Text>

        <View style={styles.headerButtons}>
          {/* MANAGE */}
        <Pressable
          style={styles.manageBtn}
          onPress={() => {
            if (!selectedPlanId) {
              alert("Select a plan first");
              return;
            }

            router.push({
              pathname: "/admin/create-plan",
              params: { planId: selectedPlanId },
            });
          }}
        >
          <Text style={styles.manageText}>Manage</Text>
        </Pressable>

          {/* ADD PLAN */}
          <Pressable
            style={styles.addBtn}
            onPress={() =>
              router.push({
                pathname: "/admin/create-plan",
              })
            }
          >
            <Text style={styles.addText}>Add Plan</Text>
          </Pressable>
        </View>
      </View>

      {/* SWITCH */}
      <View style={styles.switchContainer}>
        {availableCycles.map((cycle) => (
          <Pressable
            key={cycle}
            onPress={() => setSelectedCycle(cycle)}
            style={[
              styles.switchBtn,
              selectedCycle === cycle &&
                styles.activeSwitch,
            ]}
          >
            <Text
              style={[
                styles.switchText,
                selectedCycle === cycle &&
                  styles.activeSwitchText,
              ]}
            >
              {cycle.toUpperCase()}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* CONTENT */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {loading && (
          <ActivityIndicator size="large" color="#2f6fed" />
        )}

        {!loading && filteredPlans.length === 0 && (
          <Text style={styles.emptyText}>
            No subscriptions available
          </Text>
        )}

        <View style={styles.grid}>
          {filteredPlans.map((plan) => {
            const pricing = calculatePlanPrice(
              plan,
              selectedCycle
            );

            if (!pricing) return null;

            return (
              <PlanCard
                key={plan.plan_id}
                plan={plan}
                 pricing={pricing}
                 selectedCycle={selectedCycle}
                 isSelected={selectedPlanId === plan.plan_id}
                onSelect={() => setSelectedPlanId(plan.plan_id)}
              />
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

/* =========================
   STYLES
========================= */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f8fafc",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    alignItems: "center",
  },

  headerButtons: {
    flexDirection: "row",
    gap: 10,
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#0f172a",
  },

  manageBtn: {
    backgroundColor: "#2f6fed",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },

  manageText: {
    color: "white",
    fontWeight: "700",
  },

  addBtn: {
    backgroundColor: "#16a34a",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },

  addText: {
    color: "white",
    fontWeight: "700",
  },

  /* SWITCH */
  switchContainer: {
    flexDirection: "row",
    marginBottom: 20,
  },

  switchBtn: {
    flex: 1,
    paddingVertical: 12,
    marginHorizontal: 4,
    borderRadius: 10,
    backgroundColor: "#e5e7eb",
    alignItems: "center",
  },

  activeSwitch: {
    backgroundColor: "#2f6fed",
  },

  switchText: {
    fontWeight: "700",
    color: "#374151",
    fontSize: 12,
  },

  activeSwitchText: {
    color: "white",
  },

  /* GRID */
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  emptyText: {
    textAlign: "center",
    marginTop: 40,
    color: "#6b7280",
  },
});
