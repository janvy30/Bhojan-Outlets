import React, { ReactNode, useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  useWindowDimensions,
  Modal,
  Pressable,
} from "react-native";
import Svg, { Path } from "react-native-svg";

import ClientSidebar from "../components/client/ClientSidebar";
import ProfileDropdown from "../components/common/ProfileDropdown";
import { useAuth } from "../context/AuthContext";
import { ReportsProvider } from "../context/ReportsContext";
import { RewardsProvider } from "../context/RewardsContext";
import { QRCodesProvider } from "../context/QRCodesContext";

const SIDEBAR_WIDTH = 240;

export default function ClientShell({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { width } = useWindowDimensions();

  const isDesktop = width >= 1024;

  // IMPORTANT: default open on desktop
  const [drawerOpen, setDrawerOpen] = useState(isDesktop);

  const toggleSidebar = () => {
    setDrawerOpen(prev => !prev);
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
                    <ClientSidebar />
                  </View>

                  <Pressable
                    style={styles.drawerBackdrop}
                    onPress={() => setDrawerOpen(false)}
                  />
                </View>
              </Modal>
            )}

            {/* MAIN CONTENT */}
            <View style={styles.content}>

              {/* HEADER */}
              <View style={styles.header}>

                {/* ALWAYS VISIBLE MENU ICON */}
                <TouchableOpacity
                  onPress={toggleSidebar}
                  style={styles.menuBtn}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Svg width={24} height={24} viewBox="0 0 24 24">
                    <Path
                      d="M3 6h18M3 12h18M3 18h18"
                      stroke="#111"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </Svg>
                </TouchableOpacity>

                {/* TITLE */}
                <View style={styles.headerTitleBlock}>
                  <Text
                    style={styles.headerRestaurant}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {user?.restaurant_name || "Dashboard"}
                  </Text>
                  <Text style={styles.headerRole} numberOfLines={1}>
                    {(user?.role || user?.role_name || "ADMIN").toUpperCase()}
                  </Text>
                </View>

                {/* PROFILE */}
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
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#fff",
    zIndex: 100,
    elevation: 10,
    gap: 10,
  },

  menuBtn: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: "#e5e7eb",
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

});