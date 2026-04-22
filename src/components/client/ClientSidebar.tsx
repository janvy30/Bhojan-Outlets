import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "../../navigation";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

import Svg, { Path } from "react-native-svg";
import { useAuth } from "../../context/AuthContext";

const LAST_ROUTE_KEY = "lastClientRoute";

export default function ClientSidebar() {

  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();

  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const menu = [
    { label: "Overview", route: "ClientDashboard" },
    { label: "Outlet Management", route: "ClientOutlets" },
    { label: "Users", route: "ClientUsers" },
    { label: "Reports", route: "ClientReports" },
    { label: "Access", route: "ClientAccess" },
    { label: "QR", route: "ClientQr" },
    { label: "Rewards", route: "ClientRewards" }
  ];

  /* ================================
     ON MOUNT: RESTORE LAST ROUTE
  ================================ */
  useEffect(() => {
    const restoreRoute = async () => {
      try {
        const savedRoute = await AsyncStorage.getItem(LAST_ROUTE_KEY);

        if (savedRoute) {
          // Only navigate if current pathname is the default (Overview/Dashboard)
          const isOnDefault = pathname.toLowerCase().includes("dashboard");
          if (isOnDefault) {
            router.replace(savedRoute);
          }
        }
      } catch (err) {
        console.log("RESTORE ROUTE ERROR:", err);
      }
    };

    restoreRoute();
  }, []);

  /* ================================
     ON PRESS: SAVE + NAVIGATE
  ================================ */
  const handleNavigate = async (route: string) => {
    try {
      await AsyncStorage.setItem(LAST_ROUTE_KEY, route);
    } catch (err) {
      console.log("SAVE ROUTE ERROR:", err);
    }
    router.replace(route);
  };

  return (
    <View style={styles.sidebar}>

      {/* TITLE */}
      <Text style={styles.title}>Admin Portal</Text>

      {/* MENU */}
      {menu.map((item) => {

        const isActive = pathname.toLowerCase().includes(
          item.route.toLowerCase().replace("client", "")
        );

        const isHovered = hoveredItem === item.route;

        return (
          <TouchableOpacity
            key={item.route}
            style={[
              styles.menuItem,
              isActive && styles.active,
              !isActive && isHovered && styles.hover
            ]}
            onPress={() => handleNavigate(item.route)}
            onMouseEnter={() => setHoveredItem(item.route)}
            onMouseLeave={() => setHoveredItem(null)}
            activeOpacity={0.8}
          >

            {/* SVG CHEVRON */}
            <Svg
              width={18}
              height={18}
              viewBox="0 0 24 24"
              style={styles.icon}
            >
              <Path
                d="M9 6l6 6-6 6"
                stroke={(isActive || isHovered) ? "#ffffff" : "#cbd5f5"}
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>

            {/* TEXT */}
            <Text style={styles.menuText}>
              {item.label}
            </Text>

          </TouchableOpacity>
        );
      })}

    </View>
  );
}

/* =========================
   STYLES
========================= */
const styles = StyleSheet.create({

  sidebar: {
    width: 240,
    height: "100%",
    backgroundColor: "#081f45",
    paddingTop: 60,
    paddingHorizontal: 20
  },

  title: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 30
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 12,
  },

  active: {
    backgroundColor: "#3b5bff",
  },

  hover: {
    backgroundColor: "rgba(59, 91, 255, 0.08)",
  },

  icon: {
    marginRight: 14,
    opacity: 0.95,
  },

  menuText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "500",
  },

});