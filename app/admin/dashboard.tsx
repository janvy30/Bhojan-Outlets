import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import React, { memo, useCallback, useEffect, useState } from "react";

import DashboardHeader from "../../src/screens/admin/DashboardHeader";
import StatCard from "../../src/components/dashboard/StatCard";
import ClientTable from "../../src/components/dashboard/ClientTable";
import ColumnSelectorModal from "../../src/components/dashboard/ColumnSelectorModal";
import { DashboardProvider } from "../../src/context/DashboardContext";
import { useDashboard } from "../../src/hooks/useDashboard";
import { useClients } from "../../src/hooks/useClients";



const WebAdminDashboard = memo(({ navigation }: any) => {
  const { data, loading, error } = useDashboard();
  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const { data: clients, loading: clientsLoading, error: clientsError } = useClients();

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
      <View style={styles.webSurface}>
        <View style={styles.webHeader}>
          <View>
            {/* <Text style={styles.webEyebrow}>Super Admin</Text> */}
            <Text style={styles.webTitle}>Dashboard</Text>
            <Text style={styles.webIntro}>
              Overview of clients, payments, and onboarding progress.
            </Text>
          </View>

        <View style={{ flexDirection: "row", gap: 10 }}>
          <Pressable
            style={styles.secondaryBtn}
            onPress={() => setColumnModalOpen(true)}
          >
            <Text style={styles.secondaryBtnText}>Customize Columns</Text>
          </Pressable>

          <Pressable style={styles.addClientBtn} onPress={handleAddClient}>
            <Text style={styles.addClientText}> Add New Client</Text>
          </Pressable>
        </View>
        </View>

        <View style={styles.grid}>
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

        <View style={styles.clientsPanel}>
          <Text style={styles.panelTitle}>All Clients</Text>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 320,
  },
  loadingText: {
    fontSize: 16,
    color: "#475569",
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#b91c1c",
  },
  errorText: {
    marginTop: 8,
    color: "#7f1d1d",
    textAlign: "center",
  },
  webScroll: {
    flex: 1,
  },
  webScrollContent: {
    paddingBottom: 24,
  },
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
  webHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 24,
    gap: 16,
  },
  webEyebrow: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    color: "#2563eb",
  },
  webTitle: {
    marginTop: 8,
    fontSize: 32,
    fontWeight: "800",
    color: "#0f172a",
  },
  webIntro: {
    marginTop: 8,
    fontSize: 14,
    color: "#64748b",
  },
  addClientBtn: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  addClientText: {
    color: "#fff",
    fontWeight: "600",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  clientsPanel: {
    backgroundColor: "#f8fafc",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  panelTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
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
  emptyPanelTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
  },
  emptyPanelText: {
    marginTop: 6,
    fontSize: 14,
    color: "#64748b",
  },
  clientRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    gap: 16,
  },
  clientMeta: {
    flex: 1,
  },
  clientName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0f172a",
  },
  clientDetail: {
    marginTop: 4,
    color: "#64748b",
    fontSize: 13,
  },
  viewBtn: {
    backgroundColor: "#eff6ff",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  viewBtnText: {
    color: "#2563EB",
    fontWeight: "600",
  },
  secondaryBtn: {
  backgroundColor: "#f1f5f9",
  paddingHorizontal: 14,
  paddingVertical: 10,
  borderRadius: 10,
  borderWidth: 1,
  borderColor: "#e2e8f0",
},

secondaryBtnText: {
  color: "#0f172a",
  fontWeight: "600",
},
});