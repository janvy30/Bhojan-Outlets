import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from "react-native";
import { useState, useCallback } from "react";
import { router, useFocusEffect } from "../../src/navigation/router";
import api from "../../src/services/api";
import PlanCard from "../../src/components/dashboard/PlanCard";
import { calculatePlanPrice } from "../../src/utils/pricing";

export default function InactivePlansScreen() {
  const [plans, setPlans] = useState<any[]>([]);
  const [selectedCycle] = useState("monthly");

  // useFocusEffect so this screen refetches every time you navigate to it
  useFocusEffect(
    useCallback(() => {
      fetchPlans();
    }, [])
  );

  const fetchPlans = async () => {
    try {
      const res = await api.get("/permissions/all-plans-actions");
      setPlans(res.data.data || []);
    } catch (err) {
      console.log("FETCH ERROR:", err);
    }
  };

  /* =========================
     TOGGLE HANDLER
     ✅ FIX: When a plan is toggled to ACTIVE here, remove it from
     this screen immediately. It will appear in subscriptions screen
     because useFocusEffect there will re-fetch on next visit.
     When toggled back to INACTIVE, update in place (keep on screen).
  ========================= */
  const handleToggle = async (planId: string) => {
    try {
      const res = await api.put(`/plans/${planId}/toggle-status`);

      // ✅ Backend now correctly returns the NEW is_active value
      const newIsActive = Boolean(res.data?.data?.is_active);

      if (newIsActive) {
        // Plan went ACTIVE → remove from this screen entirely
        setPlans((prev) => prev.filter((p) => p.plan_id !== planId));
      } else {
        // Plan stayed INACTIVE (toggled off again) → update in place
        setPlans((prev) =>
          prev.map((p) =>
            p.plan_id === planId ? { ...p, is_active: false } : p
          )
        );
      }
    } catch (err) {
      console.log("TOGGLE ERROR:", err);
    }
  };

  // Only show plans where is_active is falsy — Boolean() normalises 0 and false
  const inactivePlans = plans.filter((p) => Boolean(p.is_active) === false);

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Text style={styles.title}>Inactive Plans</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {inactivePlans.length === 0 && (
          <Text style={styles.emptyText}>No inactive plans</Text>
        )}

        <View style={styles.grid}>
          {inactivePlans.map((plan) => {
            const pricing = calculatePlanPrice(plan, selectedCycle);
            if (!pricing) return null;

            return (
              <PlanCard
                key={plan.plan_id}
                plan={plan}
                pricing={pricing}
                selectedCycle={selectedCycle}
                isSelected={false}
                onSelect={() => {}}
                onDelete={() => {}}
                onToggle={handleToggle}
              />
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f8fafc",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 12,
  },
  backBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: "#e2e8f0",
    borderRadius: 8,
  },
  backText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0f172a",
  },
  grid: {
   flexDirection: "row",
   flexWrap: "wrap",
   justifyContent: "flex-start", 
   alignItems: "stretch",           
   gap: 16,                         
},
  emptyText: {
    textAlign: "center",
    marginTop: 60,
    color: "#6b7280",
    fontSize: 15,
  },
});