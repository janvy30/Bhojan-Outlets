import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Pressable,
  useWindowDimensions,
  Modal,
} from "react-native";

import { useState, useEffect, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Svg, { Path } from "react-native-svg";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { Home } from "lucide-react-native";

import BASE_URL from "../../src/config/api";
import ProfileDropdown from "@/components/common/ProfileDropdown";
import OrderModule from "@/modules/order/OrderModule";
import { useAuth } from "@/context/AuthContext";
import ForceOnboardingModal from "../../src/components/onboarding/ForceOnboardingModal";
import { OnboardingProvider } from "../../src/context/OnboardingContext";
import { OverlayProvider } from "../../src/context/OverlayProvider";
export default function CaptainDashboard({ navigation }) {

  const [activeScreen, setActiveScreen] = useState("Overview");
  const [menu, setMenu] = useState(["Overview"]);
  const [permissions, setPermissions] = useState({});
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const [restaurantName, setRestaurantName] = useState("");
  const [username, setUsername] = useState("");
  const [roleName, setRoleName] = useState("");
  const [showOnboarding, setShowOnboarding] =
    useState(false);

  const [phoneVerified, setPhoneVerified] =
    useState(false);

  const [emailVerified, setEmailVerified] =
    useState(false);

  const [passwordChanged, setPasswordChanged] =
    useState(false);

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

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  const { logout } = useAuth();

  useEffect(() => {

  checkOnboarding();

}, []);

const checkOnboarding = async () => {

  try {

    const raw =
      await AsyncStorage.getItem(
        "onboarding"
      );

    const onboarding =
      raw ? JSON.parse(raw) : null;

    console.log(
      "CAPTAIN ONBOARDING:",
      onboarding
    );

    if (!onboarding) return;

    const requiresPhone =
      onboarding.requires_phone_verification;

    const requiresEmail =
      onboarding.requires_email_verification;

    const requiresPassword =
      onboarding.requires_password_change;

    setPhoneVerified(!requiresPhone);

    setEmailVerified(!requiresEmail);

    setPasswordChanged(!requiresPassword);

    if (
      requiresPhone ||
      requiresEmail ||
      requiresPassword
    ) {

      setShowOnboarding(true);

    }

  } catch (err) {

    console.log(
      "ONBOARDING ERROR:",
      err
    );

  }

};

  const handleVerifyPhone = async () => {

  setPhoneVerified(true);

  await updateOnboarding({
    requires_phone_verification: false
  });

};

const handleVerifyEmail = async () => {

  setEmailVerified(true);

  await updateOnboarding({
    requires_email_verification: false
  });

};

const handleChangePassword = async () => {

  setPasswordChanged(true);

  await updateOnboarding({
    requires_password_change: false
  });

};

const updateOnboarding = async (
  updates: any
) => {

  const raw =
    await AsyncStorage.getItem(
      "onboarding"
    );

  const onboarding =
    raw ? JSON.parse(raw) : {};

  const updated = {
    ...onboarding,
    ...updates
  };

  await AsyncStorage.setItem(
    "onboarding",
    JSON.stringify(updated)
  );

  const completed =

    !updated.requires_password_change &&
    !updated.requires_phone_verification &&
    !updated.requires_email_verification;

  if (completed) {

    setShowOnboarding(false);

  }

};

  const handleModalLogout = async () => {
    setShowProfileMenu(false);
    setShowOrderModal(false);
    await logout();
    navigation.replace("Login");
  };

  const loadHeader = async () => {
    try {
      const user = await AsyncStorage.getItem("user");
      const parsed = user ? JSON.parse(user) : null;
      setUsername(parsed?.username || "User");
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

  /* ================= SCREEN ================= */

  const renderScreen = () => {
    if (activeScreen === "Order Management") {
      return <OrderModule />;
    }

    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ fontSize: 20 }}>
          {activeScreen} Screen
        </Text>
      </View>
    );
  };

  return (
  <>

    <OverlayProvider>

    <OnboardingProvider>

      <ForceOnboardingModal
        visible={showOnboarding}
        phoneVerified={phoneVerified}
        emailVerified={emailVerified}
        passwordChanged={passwordChanged}
        onVerifyPhone={handleVerifyPhone}
        onVerifyEmail={handleVerifyEmail}
        onChangePassword={handleChangePassword}
      />

    <View style={{ flex: 1 }}>

      {/* SIDEBAR */}
      <Animated.View
        style={{
          position: "absolute",
          left: 0, top: 0, bottom: 0,
          zIndex: 200,
          width: SIDEBAR_WIDTH,
          backgroundColor: "#081f45",
          paddingTop: 60,
          paddingHorizontal: 20,
          transform: [{ translateX }],
        }}
      >
        <Text style={{ color: "white", fontSize: 22, fontWeight: "bold", marginBottom: 30 }}>
          Captain Panel
        </Text>

        {menu.map((item) => (
          <MenuItem
            key={item}
            label={item}
            active={activeScreen === item}
            onPress={() => {
              if (item === "Order Management") {
                setShowOrderModal(true);
              } else {
                setActiveScreen(item);
              }
              if (isMobile) setIsSidebarOpen(false);
            }}
          />
        ))}
      </Animated.View>

      {/* SIDEBAR OVERLAY */}
      {isMobile && isSidebarOpen && (
        <Pressable
          onPress={toggleSidebar}
          style={{
            position: "absolute",
            top: 0, left: 0, right: 0, bottom: 0,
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
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TouchableOpacity
              onPress={toggleSidebar}
              style={{ marginRight: 12, backgroundColor: "#f3f4f6", padding: 8, borderRadius: 8 }}
            >
              <Svg width={24} height={24} viewBox="0 0 24 24">
                <Path d="M3 6h18M3 12h18M3 18h18" stroke="#111" strokeWidth="2" strokeLinecap="round" />
              </Svg>
            </TouchableOpacity>
            <Text style={{ fontSize: 20, fontWeight: "700" }}>{restaurantName} - {roleName}</Text>
          </View>

          <View style={{ position: "relative", zIndex: 9999, elevation: 9999 }}>
            <ProfileDropdown />
          </View>
        </View>

        {/* ACTIVE SCREEN */}
        <View style={{ flex: 1 }}>{renderScreen()}</View>
      </Animated.View>

      {/* ORDER MANAGEMENT — full-screen modal, outside dashboard layout */}
      <Modal
        visible={showOrderModal}
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setShowOrderModal(false)}
      >
        <SafeAreaProvider>
          <View style={{ flex: 1 }}>
            <ModalHeaderStrip
              restaurantName={restaurantName}
              username={username}
              roleName={roleName}
              showProfileMenu={showProfileMenu}
              setShowProfileMenu={setShowProfileMenu}
              onHome={() => { setShowOrderModal(false); setShowProfileMenu(false); }}
              onProfile={() => { setShowProfileMenu(false); navigation.push("Profile"); }}
              onSettings={() => { setShowProfileMenu(false); navigation.push("Settings"); }}
              onLogout={handleModalLogout}
            />
            <View style={{ flex: 1 }}>
              <OrderModule />
            </View>
          </View>
        </SafeAreaProvider>
      </Modal>

    </View>
    </OnboardingProvider>

    </OverlayProvider>

  </>
  );
}

/* MODAL HEADER STRIP — reads safe-area insets so it never overlaps the status bar */
const ModalHeaderStrip = ({
  restaurantName, username, roleName,
  showProfileMenu, setShowProfileMenu,
  onHome, onProfile, onSettings, onLogout,
}: any) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={{
      paddingTop: insets.top,
      paddingBottom: 12,
      paddingHorizontal: 16,
      backgroundColor: "#081f45",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    }}>
      {/* Left: home icon + restaurant name */}
      <TouchableOpacity
        onPress={onHome}
        activeOpacity={0.8}
        style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1, marginRight: 12 }}
      >
        <Home size={20} color="#fff" />
        <Text style={{ color: "#fff", fontWeight: "600", fontSize: 15 }} numberOfLines={1}>
          {restaurantName}
        </Text>
      </TouchableOpacity>

      {/* Right: captain name + avatar + dropdown */}
      <View style={{ position: "relative", zIndex: 9999, elevation: 9999 }}>
        <Pressable
          onPress={() => setShowProfileMenu((prev: boolean) => !prev)}
          style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
        >
          <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, fontWeight: "500" }}>
            {username}
          </Text>
          <View style={{
            width: 32, height: 32, borderRadius: 16,
            backgroundColor: "#2f55ff",
            justifyContent: "center", alignItems: "center",
          }}>
            <Text style={{ color: "#fff", fontWeight: "700", fontSize: 14 }}>
              {username?.charAt(0)?.toUpperCase() || "U"}
            </Text>
          </View>
        </Pressable>

        {showProfileMenu && (
          <>
            <Pressable
              onPress={() => setShowProfileMenu(false)}
              style={{ position: "absolute", top: -999, left: -999, right: -999, bottom: -999, zIndex: 9998 }}
            />
            <View style={{
              position: "absolute", top: 40, right: 0,
              width: 200, backgroundColor: "#fff",
              borderRadius: 12, zIndex: 99999, elevation: 25,
              paddingVertical: 8,
              borderWidth: 1, borderColor: "#F3F4F6",
              shadowColor: "#000", shadowOpacity: 0.15,
              shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
            }}>
              <View style={{
                paddingHorizontal: 16, paddingVertical: 12,
                borderBottomWidth: 1, borderBottomColor: "#F3F4F6",
              }}>
                <Text style={{ fontWeight: "700", fontSize: 14, color: "#111827" }} numberOfLines={1}>
                  {username}
                </Text>
                <Text style={{ fontSize: 11, color: "#6B7280", marginTop: 2 }}>
                  {roleName?.toUpperCase()}
                </Text>
              </View>
              <TouchableOpacity onPress={onProfile} style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
                <Text style={{ fontSize: 14, color: "#374151" }}>My Profile</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onSettings} style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
                <Text style={{ fontSize: 14, color: "#374151" }}>Settings</Text>
              </TouchableOpacity>
              <View style={{ height: 1, backgroundColor: "#F3F4F6", marginVertical: 4 }} />
              <TouchableOpacity onPress={onLogout} style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
                <Text style={{ color: "#EF4444", fontWeight: "600", fontSize: 14 }}>Logout</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </View>
  );
};

/* SIDEBAR MENU ITEM */
const MenuItem = ({ label, onPress, active }: any) => (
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
      <Path d="M9 6l6 6-6 6" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
    <Text style={{ color: "white", marginLeft: 10 }}>{label}</Text>
  </TouchableOpacity>
);
