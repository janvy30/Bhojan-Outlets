import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  useWindowDimensions,
  Modal, 
} from "react-native";
import { useEffect, useState, useCallback } from "react";
import { router, useFocusEffect } from "../../src/navigation/router";
import api from "../../src/services/api";
import { calculatePlanPrice } from "../../src/utils/pricing";
import PlanCard from "../../src/components/dashboard/PlanCard";

/* ─── Billing cycle options ─── */
const CYCLES = [
  { key: "monthly",     label: "Monthly" },
  { key: "quarterly",   label: "Quarterly" },
  { key: "half-yearly", label: "Half-Yearly" },
  { key: "yearly",      label: "Yearly" },
];

export default function SubscriptionsScreen({ navigation }: any) {
  const { width } = useWindowDimensions();
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCycle, setSelectedCycle] = useState("monthly");
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  const [inUseWarning, setInUseWarning] = useState(false);
  const [inUsePlanName, setInUsePlanName] = useState("");

  // Breakpoints
  const isWeb    = width >= 1024;
  const isTablet = width >= 640 && width < 1024;
  const isMobile = width < 640;
  const isSmallMobile = width < 400;

  // Grid columns
  const is3Col = width >= 960;
  const is2Col = width >= 640 && width < 960;

  /* =========================
     FETCH PLANS
  ========================= */
  const fetchPlans = async () => {
    try {
      setLoading(true);
      const res = await api.get("/permissions/all-plans-actions");
      if (res.data?.success) {
        const allPlans = res.data.data || [];
        setPlans(allPlans);
      }
      const allPlans = res.data.data || [];
        console.log("PLANS FROM API:", JSON.stringify(allPlans[0]));  // ← ADD THIS
        setPlans(allPlans);
    } catch (err: any) {
      console.log("ERROR:", err?.message);
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     REFETCH WHEN SCREEN FOCUSES
     (works when returning from inactive-plans screen)
  ========================= */
  useFocusEffect(
    useCallback(() => {
      fetchPlans();
    }, [])
  );

  /* =========================
     AUTO SELECT FIRST CYCLE
  ========================= */
  useEffect(() => {
    if (plans.length > 0) {
      const firstCycle = plans[0]?.billing_options?.[0]?.cycle;
      if (firstCycle) setSelectedCycle(firstCycle);
    }
  }, [plans]);

  /* =========================
     SOFT DELETE HANDLER
  ========================= */
  const handleSoftDelete = async (planId: string) => {
    try {
      await api.put(`/plans/${planId}/soft-delete`);
      setPlans(prev => prev.filter(p => p.plan_id !== planId));
      if (selectedPlanId === planId) setSelectedPlanId(null);
      await fetchPlans();
    } catch (err: any) {
      if (err?.response?.status === 409 && err?.response?.data?.in_use) {
        const plan = plans.find(p => p.plan_id === planId);
        setInUsePlanName(plan?.plan_name || "This plan");
        setInUseWarning(true);  // ← show popup directly
        await fetchPlans();
      }
      console.log("DELETE ERROR:", err);
    }
  };

  /* =========================
     TOGGLE ACTIVE / INACTIVE
     When a plan is toggled to INACTIVE, remove it from this screen's
     list immediately. It will appear in inactive-plans screen.
     When toggled back to ACTIVE from inactive screen, useFocusEffect
     will re-fetch and bring it back here automatically.
  ========================= */
 const handleToggle = async (planId: string) => {
  try {
    const res = await api.put(`/plans/${planId}/toggle-status`);
    const newIsActive = Boolean(res.data?.data?.is_active);

    if (!newIsActive) {
      setPlans(prev => prev.filter(p => p.plan_id !== planId));
      if (selectedPlanId === planId) setSelectedPlanId(null);
    } else {
      setPlans(prev =>
        prev.map(p => p.plan_id === planId ? { ...p, is_active: true } : p)
      );
    }
    await fetchPlans(); // ✅ ADD THIS — re-fetch so subscriber_count updates
  } catch (err: any) {
    if (err?.response?.status === 409 && err?.response?.data?.in_use) {
      const plan = plans.find(p => p.plan_id === planId);
      setInUsePlanName(plan?.plan_name || "This plan");
      setInUseWarning(true);
      await fetchPlans(); // ✅ ADD THIS TOO
    }
    console.log("TOGGLE ERROR:", err);
  }
};
  /* =========================
     FILTERED PLANS
     Only show ACTIVE, non-trial plans on this screen.
  ========================= */
  const filteredPlans = plans
    .filter((p: any) => !p.plan_name?.toLowerCase().includes("trial"))
    .filter((p: any) => Boolean(p.is_active) === true);

  /* =========================
     UI
  ========================= */
  return (
    <View style={styles.container}>

      {/* ── HEADER ── */}
      <View style={[styles.header, isMobile && styles.headerMobile]}>
        <Text style={[styles.title, isMobile && styles.titleMobile]}>
          Subscriptions
        </Text>

        <View style={[styles.headerActions, isMobile && styles.headerActionsMobile]}>
          {/* Inactive Plans */}
          <Pressable
            style={styles.inactiveBtn}
            onPress={() => router.push({ pathname: "/admin/inactive-plans" })}
          >
            <Text style={styles.inactiveBtnText}>Inactive Plans</Text>
          </Pressable>

          {/* Manage — only when a plan is selected */}
          {selectedPlanId && (
            <Pressable
              style={styles.manageBtn}
              onPress={() =>
                router.push({
                  pathname: "/admin/create-plan",
                  params: { planId: selectedPlanId },
                })
              }
            >
              <Text style={styles.manageBtnText}>Manage</Text>
            </Pressable>
          )}

          {/* Add Plan */}
          <Pressable
            style={styles.addBtn}
            onPress={() => router.push({ pathname: "/admin/create-plan" })}
          >
            <Text style={styles.addBtnText}>Add Plan</Text>
          </Pressable>
        </View>
      </View>

      {/* ── BILLING CYCLE TABS ── */}
      {isWeb ? (
        /* WEB: Centered pill-group box */
        <View style={styles.tabsWrapperWeb}>
          <View style={styles.tabsBoxWeb}>
            {CYCLES.map((c, index) => {
              const active = selectedCycle === c.key;
              const isFirst = index === 0;
              const isLast = index === CYCLES.length - 1;
              return (
                <Pressable
                  key={c.key}
                  onPress={() => setSelectedCycle(c.key)}
                  style={[
                    styles.tabWeb,
                    active && styles.tabWebActive,
                    isFirst && styles.tabWebFirst,
                    isLast && styles.tabWebLast,
                  ]}
                >
                  <Text style={[styles.tabWebText, active && styles.tabWebTextActive]}>
                    {c.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : (
        /* MOBILE / TABLET: Scrollable pill tabs */
        <View style={[styles.tabsWrapper, isTablet && styles.tabsWrapperTablet]}>
          <ScrollView
            horizontal={isMobile || isSmallMobile}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[
              styles.plansContainer,
              !isMobile && styles.plansRow,
              isTablet && styles.plansContainerTablet,
            ]}
          >
            {CYCLES.map((c) => {
              const active = selectedCycle === c.key;
              return (
                <Pressable
                  key={c.key}
                  onPress={() => setSelectedCycle(c.key)}
                  style={[
                    styles.tab,
                    active && styles.tabActive,
                    isTablet && styles.tabTablet,
                  ]}
                >
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>
                    {c.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* ── PLANS GRID ── */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.plansContainer,
          (is3Col || is2Col) && styles.plansRow,
          isTablet && styles.plansContainerTablet,
        ]}
      >
        {loading && (
          <ActivityIndicator size="large" color="#2f6fed" style={{ marginTop: 40 }} />
        )}

        {!loading && filteredPlans.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>No subscriptions available</Text>
          </View>
        )}

        {filteredPlans
  .filter((p) => p && p.plan_id)   // 🔥 THIS LINE IS CRITICAL
  .map((plan) => {

    let pricing = calculatePlanPrice(plan, selectedCycle);
    let displayCycle = selectedCycle;

    if (!pricing) {
      const fallbackCycle = plan.billing_options?.[0]?.cycle;
      if (!fallbackCycle) return null;
      pricing = calculatePlanPrice(plan, fallbackCycle);
      displayCycle = fallbackCycle;
      if (!pricing) return null;
    }

    const safePlan = {
      ...plan,
      actions:
        plan?.actions && typeof plan.actions === "object"
          ? plan.actions
          : {},
    };

    return (
      <PlanCard
        key={plan.plan_id}
        plan={safePlan}
        pricing={pricing}
        selectedCycle={displayCycle}
        isSelected={selectedPlanId === plan.plan_id}
        showDelete={selectedPlanId === plan.plan_id}
        onSelect={() => setSelectedPlanId(prev => prev === plan.plan_id ? null : plan.plan_id)}
        onDelete={() => handleSoftDelete(plan.plan_id)}
        onToggle={handleToggle}
      />
    );
  })}
      </ScrollView>
       <Modal transparent animationType="fade" visible={inUseWarning} onRequestClose={() => setInUseWarning(false)}>
      <View style={styles.alertOverlay}>
        <View style={styles.alertBox}>
          <Text style={styles.alertTitle}>⚠️ Plan In Use</Text>
          <Text style={styles.alertMessage}>
            <Text style={{ fontWeight: "700", color: "#0f172a" }}>"{inUsePlanName}"</Text>
            {" is currently assigned to active clients.\n\nPlease reassign or cancel those subscriptions before making changes to this plan."}
          </Text>
          <Pressable
            style={styles.alertBtnOk}
            onPress={() => setInUseWarning(false)}
          >
            <Text style={styles.alertBtnOkText}>Got it</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
    </View>
    
  );
}

/* =========================
   STYLES
========================= */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },

  /* ── Header ── */
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  headerMobile: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0f172a",
    letterSpacing: -0.3,
  },
  titleMobile: {
    fontSize: 18,
  },
  headerActions: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  headerActionsMobile: {
    width: "100%",
    gap: 8,
  },

  inactiveBtn: {
    backgroundColor: "#f59e0b",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  inactiveBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
  },
  manageBtn: {
    backgroundColor: "#3b82f6",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  manageBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
  },
  addBtn: {
    backgroundColor: "#16a34a",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  addBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
  },

  /* ── WEB: Billing cycle pill-group box ── */
  tabsWrapperWeb: {
    backgroundColor: "#ffffff",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    alignItems: "center",
  },
  tabsBoxWeb: {
    flexDirection: "row",
    backgroundColor: "#f1f5f9",
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    shadowColor: "#0f172a",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  tabWeb: {
    paddingHorizontal: 24,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 110,
  },
  tabWebFirst: {
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
  },
  tabWebLast: {
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
  },
  tabWebActive: {
    backgroundColor: "#ffffff",
    shadowColor: "#0f172a",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  tabWebText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748b",
    letterSpacing: 0.1,
  },
  tabWebTextActive: {
    color: "#0f172a",
    fontWeight: "700",
  },

  /* ── MOBILE / TABLET: Scrollable pill tabs ── */
  tabsWrapper: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 12,
    paddingBottom: 10,
    paddingTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  tabsWrapperTablet: {
    paddingHorizontal: 24,
  },
  tabsScroll: {
    flexDirection: "row",
    gap: 8,
  },
  tabsScrollTablet: {
    gap: 10,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    height: 36,
    borderRadius: 20,
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 90,
  },
  tabTablet: {
    minWidth: 100,
    paddingHorizontal: 20,
    height: 38,
  },
  tabActive: {
    backgroundColor: "#3b82f6",
    borderColor: "#3b82f6",
  },
  tabText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748b",
  } as any,
  tabTextActive: {
    color: "#ffffff",
    fontWeight: "700",
  },

  /* ── Plans layout ── */
  plansContainer: {
    padding: 20,
    paddingBottom: 32,
  },
  plansContainerTablet: {
    paddingHorizontal: 16,
  },
  plansRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    alignItems: "stretch",
    justifyContent: "flex-start",
  },

  /* ── Empty state ── */
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 8,
  },
  emptyIcon: {
    fontSize: 36,
    marginBottom: 6,
  },
  emptyText: {
    textAlign: "center",
    color: "#6b7280",
    fontSize: 15,
    fontWeight: "500",
  },
  alertOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  alertBox: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 24,
    width: "100%",
    maxWidth: 360,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  alertTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 10,
  },
  alertMessage: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 22,
    marginBottom: 20,
  },
  alertBtnOk: {
    backgroundColor: "#f59e0b",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  alertBtnOkText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
});