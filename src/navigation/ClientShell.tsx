import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { ReactNode, useEffect, useRef, useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  useWindowDimensions,
  Modal,
  Pressable,
  ActivityIndicator,
} from "react-native";
import Svg, { Path } from "react-native-svg";

import ClientSidebar from "../components/client/ClientSidebar";
import ProfileDropdown from "../components/common/ProfileDropdown";
import { useAuth } from "../context/AuthContext";
import Dropdown from "../components/Dropdown";
import { useOutlet } from "../context/OutletContext";
import { ReportsProvider } from "../context/ReportsContext";
import { RewardsProvider } from "../context/RewardsContext";
import { QRCodesProvider } from "../context/QRCodesContext";
import { usePathname, useRouter } from "./router";

const SIDEBAR_WIDTH = 240;
const LAST_ROUTE_KEY = "lastClientRoute";

const clientRoutePaths: Record<string, string> = {
  ClientDashboard: "/client/dashboard",
  ClientOutlets: "/client/outlets",
  ClientUsers: "/client/users",
  ClientReports: "/client/reports",
  ClientAccess: "/client/access",
  ClientQr: "/client/qr",
  ClientRewards: "/client/rewards",
};

export default function ClientShell({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const router = useRouter();

  const isDesktop = width >= 1024;
  const restoredRouteRef = useRef(false);
  const prevIsDesktopRef = useRef(isDesktop);

  // IMPORTANT: default open on desktop
  const [drawerOpen, setDrawerOpen] = useState(isDesktop);

  // ── Read outlets + selection from the GLOBAL context ─────────────────────
  // These values are stable across all screen navigation — no fetch, no flash.
  const {
    selectedOutlet,
    setSelectedOutlet,
    outlets,
    outletsLoading,
    isHydrated,
  } = useOutlet();

  // ── Dropdown options ──────────────────────────────────────────────────────
  const outletOptions = outlets.map((outlet: any) => ({
    label:
      outlet.restaurant_brand_name ||
      outlet.client_name ||
      `Outlet ${outlet.client_id}`,
    value: outlet,
  }));

  useEffect(() => {
    const wasDesktop = prevIsDesktopRef.current;
    prevIsDesktopRef.current = isDesktop;

    if (isDesktop && !wasDesktop) {
      setDrawerOpen(true);
      return;
    }

    if (!isDesktop && wasDesktop) {
      setDrawerOpen(false);
    }
  }, [isDesktop]);

  useEffect(() => {
    if (restoredRouteRef.current) return;
    restoredRouteRef.current = true;

    const restoreRoute = async () => {
      try {
        const savedRoute = await AsyncStorage.getItem(LAST_ROUTE_KEY);
        if (!savedRoute) return;

        const savedPath = clientRoutePaths[savedRoute];
        const isOnDefaultClientRoute = pathname === "/client/dashboard";

        if (savedPath && isOnDefaultClientRoute && savedPath !== pathname) {
          router.replace(savedRoute);
        }
      } catch (err) {
        console.log("RESTORE CLIENT ROUTE ERROR:", err);
      }
    };

    restoreRoute();
  }, [pathname, router]);

   // ── Block UI until outlet context is hydrated ─────────────────────────────
  // isHydrated = true only after AsyncStorage read + API fetch complete.
  if (!isHydrated) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color="#4F46E5" />
        <Text style={styles.loadingText}>Loading outlet…</Text>
      </View>
    );
  }

  const toggleSidebar = () => {
    setDrawerOpen(prev => !prev);
  };

  const closeMobileDrawer = () => {
    if (!isDesktop) {
      setDrawerOpen(false);
    }
  };

  return (
    <ReportsProvider>
      <RewardsProvider>
        <QRCodesProvider>
          <View style={styles.root}>

            {/* DESKTOP SIDEBAR (TOGGLEABLE) */}
            {isDesktop && drawerOpen && (
              <View style={styles.sidebar}>
                <ClientSidebar />
              </View>
            )}

            {/* MOBILE DRAWER */}
            {!isDesktop && (
              <Modal
                visible={drawerOpen}
                transparent
                animationType="slide"
                onRequestClose={() => setDrawerOpen(false)}
              >
                <View style={styles.drawerOverlay}>
                  <View style={styles.drawer}>
                    <ClientSidebar onNavigate={closeMobileDrawer} />
                  </View>

                  <Pressable
                    style={styles.drawerBackdrop}
                    onPress={() => setDrawerOpen(false)}
                  />
                </View>
              </Modal>
            )}

            {/* MAIN CONTENT */}
            <View style={styles.content} pointerEvents="box-none">

                {/* HEADER */}
                <View style={styles.header}>

                  {/* LEFT SIDE */}
                  <View style={styles.headerLeft}>

                      <TouchableOpacity
                style={styles.menuBtn}
                onPress={toggleSidebar}
                activeOpacity={0.7}
              >
                <Svg width={26} height={26} viewBox="0 0 24 24">
                  <Path
                    d="M3 6h18M3 12h18M3 18h18"
                    stroke="#111"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </Svg>
              </TouchableOpacity>

                    {/* TITLE + DROPDOWN */}
                    <View>
                      <Text style={styles.headerRestaurant}>
                        {user?.restaurant_name || "Dashboard"}
                      </Text>

                      <Text style={styles.headerRole}>
                        {user?.role || user?.role_name || "ADMIN"}
                      </Text>

                      <View style={styles.outletPicker}>
                        <Dropdown
                          label="Switch Outlet"
                          options={outletOptions}
                          value={selectedOutlet}
                          onChange={(outlet: any) => {
                            console.log(
                              "[ClientShell] switched outlet →",
                              outlet?.client_id
                            );
                            setSelectedOutlet(outlet);
                          }}
                          loading={outletsLoading}
                          disabled={outletsLoading || outletOptions.length === 0}
                        />
                      </View>
                    </View>

                  </View>

                  {/* RIGHT SIDE */}
                  <View style={styles.profileWrapper}>
                    <ProfileDropdown />
                  </View>

                </View>

                {/* PAGE CONTENT */}
                <ScrollView
                  style={styles.pageContent}
                  contentContainerStyle={styles.scrollContent}
                  showsVerticalScrollIndicator={false}
                >
                  {children}
                </ScrollView>

              </View>
          </View>
        </QRCodesProvider>
      </RewardsProvider>
    </ReportsProvider>
  );
}

const styles = StyleSheet.create({
  
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#f5f7fb",
  },
  loadingText: {
    fontSize: 14,
    color: "#6B7280",
  },
  container: {
    flex: 1,
    flexDirection: "row",
    height: "100%",
  },

  root: {
    flex: 1,
    flexDirection: "row",
  },

  sidebar: {
    width: SIDEBAR_WIDTH,
    backgroundColor: "#081f45",
    height: "100%",
  },

  drawerOverlay: {
    flex: 1,
    flexDirection: "row",
  },

  drawer: {
    width: SIDEBAR_WIDTH,
    backgroundColor: "#081f45",
    height: "100%",
  },

  drawerBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
  },

  content: {
    flex: 1,
    backgroundColor: "#f5f7fb",
    minWidth: 0,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#fff",
    zIndex: 9999,
    elevation: 9999,
    position: "relative",
    gap: 10,
  },

  menuBtn: {
  padding: 6,
  borderRadius: 6,
  backgroundColor: "#e5e7eb",

  zIndex: 10000,
  elevation: 10000,
},

  outletPicker: {
    marginTop: 10,
    width: 280,
  },

  headerTitleBlock: {
    flex: 1,
    minWidth: 0,
  },

  headerRestaurant: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },

  headerRole: {
    fontSize: 11,
    color: "#6b7280",
    marginTop: 1,
  },

  profileWrapper: {
    zIndex: 30,
    elevation: 30,
  },

  pageContent: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },

  headerLeft: {
  flexDirection: "row",
  alignItems: "flex-start",
  gap: 12,
},

});