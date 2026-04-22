import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Pressable,
  useWindowDimensions,
} from "react-native";

import { useState, useEffect, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Svg, { Path } from "react-native-svg";

import BASE_URL from "../../src/config/api";
import ProfileDropdown from "@/components/common/ProfileDropdown";

export default function StoreKeeperDashboard({ navigation }) {

  const [activeScreen, setActiveScreen] = useState("Overview");
  const [menu, setMenu] = useState(["Overview"]);
  const [permissions, setPermissions] = useState({});

  const [restaurantName, setRestaurantName] = useState("");
  const [roleName, setRoleName] = useState("");

  /* RESPONSIVE + ANIMATION */

  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const SIDEBAR_WIDTH = 240;

  const [isSidebarOpen, setIsSidebarOpen] = useState(!isMobile);

  const translateX = useRef(
    new Animated.Value(isMobile ? -SIDEBAR_WIDTH : 0)
  ).current;

  const contentMargin = useRef(
    new Animated.Value(isMobile ? 0 : SIDEBAR_WIDTH)
  ).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateX, {
        toValue: isSidebarOpen ? 0 : -SIDEBAR_WIDTH,
        duration: 300,
        useNativeDriver: false,
      }),
      Animated.timing(contentMargin, {
        toValue: isMobile ? 0 : isSidebarOpen ? SIDEBAR_WIDTH : 0,
        duration: 300,
        useNativeDriver: false,
      }),
    ]).start();
  }, [isSidebarOpen, isMobile]);

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  /* ================= API ================= */

  const loadHeader = async () => {
    try {
      const user = await AsyncStorage.getItem("user");
      const parsed = user ? JSON.parse(user) : null;

      setRestaurantName(parsed?.restaurant_name || "Restaurant");
      setRoleName(parsed?.role || "Role");
    } catch (err) {
      console.log("Header error:", err);
    }
  };

  const loadPermissions = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) return;

      const res = await fetch(`${BASE_URL}/permissions/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();

      if (!json.success) {
        setMenu(["Overview"]);
        return;
      }

      const data = json.data || {};
      const modules = Object.keys(data);

      setPermissions(data);
      setMenu(["Overview", ...modules]);
    } catch (err) {
      console.log("LOAD ERROR:", err);
    }
  };

  useEffect(() => {
    loadHeader();
    loadPermissions();
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.clear();
    navigation.replace("Login");
  };

  /* ================= SCREEN ================= */

  const renderScreen = () => {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ fontSize: 20 }}>
          {activeScreen} Screen
        </Text>
      </View>
    );
  };

  /* ================= UI ================= */

  return (
    <View style={{ flex: 1 }}>

      {/* SIDEBAR */}
      <Animated.View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 200,
          width: SIDEBAR_WIDTH,
          backgroundColor: "#081f45",
          paddingTop: 60,
          paddingHorizontal: 20,
          transform: [{ translateX }],
        }}
      >
        <Text style={{
          color: "white",
          fontSize: 22,
          fontWeight: "bold",
          marginBottom: 30,
        }}>
          Store Keeper Panel
        </Text>

        {menu.map((item) => (
          <MenuItem
            key={item}
            label={item}
            active={activeScreen === item}
            onPress={() => {
              setActiveScreen(item);
              if (isMobile) setIsSidebarOpen(false);
            }}
          />
        ))}
      </Animated.View>

      {/* OVERLAY */}
      {isMobile && isSidebarOpen && (
        <Pressable
          onPress={toggleSidebar}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.4)",
            zIndex: 100,
          }}
        />
      )}

      {/* MAIN CONTENT */}
      <Animated.View style={{ flex: 1, marginLeft: contentMargin }}>

        {/* HEADER */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            padding: 20,
            backgroundColor: "#fff",
            borderBottomWidth: 1,
            borderColor: "#eee",
            zIndex: 500,
            elevation: 20,
          }}
        >

          {/* LEFT */}
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TouchableOpacity
              onPress={toggleSidebar}
              style={{
                marginRight: 12,
                backgroundColor: "#f3f4f6",
                padding: 8,
                borderRadius: 8,
              }}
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

            <Text style={{ fontSize: 20, fontWeight: "700" }}>
              {restaurantName} - {roleName}
            </Text>
          </View>

          {/* RIGHT */}
          <View style={{ position: "relative", zIndex: 9999, elevation: 9999 }}>
            <ProfileDropdown />
          </View>

        </View>

        {/* SCREEN */}
        <View style={{ flex: 1, padding: 20 }}>
          {renderScreen()}
        </View>

      </Animated.View>
    </View>
  );
}

/* MENU ITEM */
const MenuItem = ({ label, onPress, active }) => (
  <TouchableOpacity
    onPress={onPress}
    style={{
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 14,
      paddingHorizontal: 10,
      borderRadius: 10,
      backgroundColor: active ? "#2f55ff" : "transparent",
      marginBottom: 10,
    }}
  >
    <Svg width={18} height={18} viewBox="0 0 24 24" style={{ marginRight: 10 }}>
      <Path
        d="M9 6l6 6-6 6"
        stroke={active ? "#ffffff" : "#cbd5f5"}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>

    <Text style={{ color: "white", marginLeft: 10 }}>
      {label}
    </Text>
  </TouchableOpacity>
);