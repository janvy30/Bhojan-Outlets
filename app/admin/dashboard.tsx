import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import React, { memo, useCallback, useEffect, useState } from "react";
import Svg, { Path, Rect } from "react-native-svg";

import DashboardHeader from "../../src/screens/admin/DashboardHeader";
import StatCard from "../../src/components/dashboard/StatCard";
import ClientTable from "../../src/components/dashboard/ClientTable";
import ColumnSelectorModal from "../../src/components/dashboard/ColumnSelectorModal";
import { DashboardProvider } from "../../src/context/DashboardContext";
import { useDashboard } from "../../src/hooks/useDashboard";
import { useClients } from "../../src/hooks/useClients";
import { useAdminLayout } from "../../src/components/layout/AdminLayout";

// ── Inline SVG icons ──────────────────────────────────────────────────────────

function IconColumns({ size = 15, color = "#0f172a" }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="3" width="7" height="18" rx="1.5" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <Rect x="14" y="3" width="7" height="18" rx="1.5" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

function IconPlus({ size = 15, color = "#fff" }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 5v14M5 12h14" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
    </Svg>
  );
}

const WebAdminDashboard = memo(({ navigation }: any) => {
  const { data, loading, error } = useDashboard();
  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const { data: clients, loading: clientsLoading, error: clientsError } = useClients();
  const { isMobile } = useAdminLayout();
  const { width } = useWindowDimensions();

  const isSmallPhone = width < 360;
  const isTablet = width >= 768 && width < 1024;

  useEffect(() => {
    console.log("[COMPONENT_RENDER] WebAdminDashboard mount");
    return () => {
      console.log("[COMPONENT_RENDER] WebAdminDashboard unmount");
    };
  }, []);

  const handleAddClient = useCallback(() => {
    navigation.navigate("ClientOnboarding");
  }, [navigation]);

  const handleViewClient = useCallback(
    (clientId: string | null) => {
      if (!clientId) {
        return;
      }

      navigation.navigate("ClientOnboarding", {
        mode: "view",
        clientId,
      });
    },
    [navigation]
  );

  console.log("[COMPONENT_RENDER] WebAdminDashboard render", {
    loading,
    clientsLoading,
    totalClients: data?.totalClients ?? null,
    clientCount: clients.length,
  });

  if (loading || clientsLoading) {
    return (
      <View style={styles.loadingWrap}>
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  if (error || clientsError) {
    return (
      <View style={styles.loadingWrap}>
        <Text style={styles.errorTitle}>Unable to load dashboard</Text>
        <Text style={styles.errorText}>{error || clientsError}</Text>
      </View>
    );
  }

  return (
    <>
      <ScrollView
        style={styles.webScroll}
        contentContainerStyle={styles.webScrollContent}
        showsVerticalScrollIndicator
      >
        <View style={[styles.webSurface, isSmallPhone && styles.webSurfaceSmall]}>

          {/* ── Dashboard header area ── */}
          {isMobile ? (
            // MOBILE: title + compact action buttons
            <View style={[styles.mobileTitleRow, isSmallPhone && styles.mobileTitleRowSmall]}>
              <View style={styles.mobileTitleText}>
                <Text style={[styles.webTitle, isSmallPhone && styles.webTitleSmall]}>
                  Dashboard
                </Text>
                {!isSmallPhone && (
                  <Text style={styles.webIntro}>
                    Overview of clients, payments, and onboarding progress.
                  </Text>
                )}
              </View>

              <View style={styles.mobileActionCol}>
                <Pressable
                  style={[styles.mobileIconBtn, isSmallPhone && styles.mobileIconBtnSmall]}
                  onPress={() => setColumnModalOpen(true)}
                >
                  <IconColumns size={isSmallPhone ? 13 : 14} color="#334155" />
                  <Text style={[styles.mobileIconBtnText, isSmallPhone && styles.mobileIconBtnTextSmall]}>
                    {isSmallPhone ? "Cols" : "Columns"}
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.mobileIconBtn,
                    styles.mobileIconBtnPrimary,
                    isSmallPhone && styles.mobileIconBtnSmall,
                  ]}
                  onPress={handleAddClient}
                >
                  <IconPlus size={isSmallPhone ? 13 : 14} color="#fff" />
                  <Text style={[styles.mobileIconBtnText, styles.mobileIconBtnTextPrimary, isSmallPhone && styles.mobileIconBtnTextSmall]}>
                    {isSmallPhone ? "Add" : "Add Client"}
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : (
            // DESKTOP / TABLET: full header row
            <View style={[styles.webHeader, isTablet && styles.webHeaderTablet]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.webTitle, isTablet && styles.webTitleTablet]}>Dashboard</Text>
                <Text style={styles.webIntro}>
                  Overview of clients, payments, and onboarding progress.
                </Text>
              </View>
              <View style={styles.desktopActionRow}>
                <Pressable
                  style={styles.secondaryBtn}
                  onPress={() => setColumnModalOpen(true)}
                >
                  <Text style={styles.secondaryBtnText}>Customize Columns</Text>
                </Pressable>
                <Pressable style={styles.addClientBtn} onPress={handleAddClient}>
                  <Text style={styles.addClientText}>Add New Client</Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* ── Stat cards ── */}
          <View style={[styles.grid, isSmallPhone && styles.gridSmall]}>
            <StatCard
              title="Total Clients"
              value={data?.totalClients || 0}
              subtitle={`${data?.activeClients || 0} Active`}
              highlight="success"
            />
            <StatCard
              title="Payment Overdue"
              value={data?.overduePayments || 0}
              subtitle="Requires attention"
              highlight="danger"
            />
            <StatCard
              title="Total Outlets"
              value={data?.totalOutlets || 0}
              subtitle="Across all clients"
            />
            <StatCard
              title="Paid This Month"
              value={data?.paidThisMonth || 0}
              subtitle={`${data?.dueThisMonth || 0} Due`}
              highlight="success"
            />
          </View>

          {/* ── Clients table ── */}
          <View style={[styles.clientsPanel, isSmallPhone && styles.clientsPanelSmall]}>
            <Text style={[styles.panelTitle, isSmallPhone && styles.panelTitleSmall]}>
              All Clients
            </Text>
            <Text style={styles.panelSubtitle}>
              View and manage all onboarded clients.
            </Text>

            {clients.length === 0 ? (
              <View style={styles.emptyPanel}>
                <Text style={styles.emptyPanelTitle}>No clients found</Text>
                <Text style={styles.emptyPanelText}>
                  The dashboard is working, but there are no client rows to show yet.
                </Text>
              </View>
            ) : (
              <ClientTable
                data={clients}
                onInfoPress={(row) => {
                  navigation.navigate("ClientOnboarding", {
                    mode: "view",
                    clientId: row.client_id,
                  });
                }}
              />
            )}
          </View>
        </View>
      </ScrollView>

      <ColumnSelectorModal
        visible={columnModalOpen}
        onClose={() => setColumnModalOpen(false)}
      />
    </>
  );
});

const NativeDashboardContent = memo(({ navigation }: any) => {
  const { data, loading, error } = useDashboard();
  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const { data: clients, loading: clientsLoading, error: clientsError } = useClients();

  useEffect(() => {
    console.log("[COMPONENT_RENDER] NativeDashboardContent mount");
    return () => {
      console.log("[COMPONENT_RENDER] NativeDashboardContent unmount");
    };
  }, []);

  const handleInfoPress = useCallback(
    (row: any) => {
      navigation.navigate("ClientOnboarding", {
        mode: "view",
        clientId: row.client_id,
      });
    },
    [navigation]
  );

  const openColumnModal = useCallback(() => {
    setColumnModalOpen(true);
  }, []);

  const closeColumnModal = useCallback(() => {
    setColumnModalOpen(false);
  }, []);

  console.log("[COMPONENT_RENDER] NativeDashboardContent render", {
    loading,
    clientsLoading,
    totalClients: data?.totalClients ?? null,
    clientCount: clients.length,
    columnModalOpen,
  });

  if (loading || clientsLoading) {
    return (
      <View style={styles.loadingWrap}>
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  if (error || clientsError) {
    return (
      <View style={styles.loadingWrap}>
        <Text style={styles.errorTitle}>Unable to load dashboard</Text>
        <Text style={styles.errorText}>{error || clientsError}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <DashboardHeader navigation={navigation} onCustomize={openColumnModal} />
      <View style={styles.grid}>
        <StatCard title="Total Clients" value={data?.totalClients || 0} subtitle={`${data?.activeClients || 0} Active`} highlight="success" />
        <StatCard title="Payment Overdue" value={data?.overduePayments || 0} subtitle="Requires attention" highlight="danger" />
        <StatCard title="Total Outlets" value={data?.totalOutlets || 0} subtitle="Across all clients" />
        <StatCard title="Paid This Month" value={data?.paidThisMonth || 0} subtitle={`${data?.dueThisMonth || 0} Due`} highlight="success" />
      </View>
      <ClientTable data={clients} onInfoPress={handleInfoPress} />
      <ColumnSelectorModal visible={columnModalOpen} onClose={closeColumnModal} />
    </View>
  );
});

function AdminDashboard({ navigation }: any) {
  useEffect(() => {
    console.log("[COMPONENT_RENDER] AdminDashboard mount", {
      platform: Platform.OS,
    });

    return () => {
      console.log("[COMPONENT_RENDER] AdminDashboard unmount", {
        platform: Platform.OS,
      });
    };
  }, []);

  console.log("[COMPONENT_RENDER] AdminDashboard render", {
    platform: Platform.OS,
  });

  if (Platform.OS === "web") {
  return (
    <DashboardProvider>
      <WebAdminDashboard navigation={navigation} />
    </DashboardProvider>
  );
}

  return (
    <DashboardProvider>
      <NativeDashboardContent navigation={navigation} />
    </DashboardProvider>
  );
}

export default memo(AdminDashboard);

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },

  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 320,
  },
  loadingText: { fontSize: 16, color: "#475569" },
  errorTitle: { fontSize: 18, fontWeight: "700", color: "#b91c1c" },
  errorText: { marginTop: 8, color: "#7f1d1d", textAlign: "center" },

  webScroll: { flex: 1 },
  webScrollContent: { paddingBottom: 24 },

  webSurface: {
    width: "100%" as any,
    padding: 24,
    borderRadius: 20,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dbe4f0",
    shadowColor: "#0f172a",
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  webSurfaceSmall: {
    padding: 12,
    borderRadius: 12,
  },

  // ── Desktop/tablet header ───────────────────────────────────────────────────
  webHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 24,
    gap: 16,
  },
  webHeaderTablet: {
    marginBottom: 18,
  },
  desktopActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexShrink: 0,
  },
  secondaryBtn: {
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  secondaryBtnText: { color: "#0f172a", fontWeight: "600" },
  addClientBtn: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  addClientText: { color: "#fff", fontWeight: "600" },

  // ── Mobile title row ────────────────────────────────────────────────────────
  mobileTitleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: 12,
  },
  mobileTitleRowSmall: {
    marginBottom: 14,
    gap: 8,
  },
  mobileTitleText: {
    flex: 1,
    minWidth: 0,
  },
  mobileActionCol: {
    flexDirection: "column",
    gap: 7,
    flexShrink: 0,
    alignItems: "flex-end",
  },
  mobileIconBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  mobileIconBtnSmall: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 4,
  },
  mobileIconBtnPrimary: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },
  mobileIconBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#334155",
  },
  mobileIconBtnTextSmall: {
    fontSize: 11,
  },
  mobileIconBtnTextPrimary: {
    color: "#fff",
  },

  // ── Shared ──────────────────────────────────────────────────────────────────
  webTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0f172a",
  },
  webTitleSmall: {
    fontSize: 20,
  },
  webTitleTablet: {
    fontSize: 24,
  },
  webIntro: {
    marginTop: 4,
    fontSize: 13,
    color: "#64748b",
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 24,
    marginHorizontal: -6,
  },
  gridSmall: {
    marginBottom: 16,
    marginHorizontal: -4,
  },

  clientsPanel: {
    backgroundColor: "#f8fafc",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  clientsPanelSmall: {
    padding: 12,
    borderRadius: 12,
  },
  panelTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
  },
  panelTitleSmall: {
    fontSize: 15,
  },
  panelSubtitle: {
    marginTop: 4,
    marginBottom: 16,
    color: "#64748b",
    fontSize: 13,
  },
  emptyPanel: {
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#cbd5e1",
    backgroundColor: "#ffffff",
    padding: 20,
  },
  emptyPanelTitle: { fontSize: 16, fontWeight: "700", color: "#0f172a" },
  emptyPanelText: { marginTop: 6, fontSize: 14, color: "#64748b" },
});