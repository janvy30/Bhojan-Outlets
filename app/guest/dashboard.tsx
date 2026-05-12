import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Pressable,
  useWindowDimensions,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter, useFocusEffect } from "../../src/navigation";
import Svg, { Path } from "react-native-svg";
import BASE_URL from "../../src/config/api";

import ProfileDropdown from "@/components/common/ProfileDropdown";
import OrderModule from "@/modules/order/OrderModule";
import MenuModule from "@/modules/menu/MenuModule";
import ForceOnboardingModal from "../../src/components/onboarding/ForceOnboardingModal";
import { OnboardingProvider } from "../../src/context/OnboardingContext";
import { OverlayProvider } from "../../src/context/OverlayProvider";

/* ================================
   TYPES
================================ */
type ModuleMap = Record<string, { action_name: string }[]>;

/* ================================
   SCREEN RENDERER
   Maps permission module names → the correct screen component.
   Add more cases here as modules grow.
================================ */
function renderScreen(activeScreen: string) {
  switch (activeScreen) {
    case "Menu Management":
      return <MenuModule />;
    case "Order Management":
      return <OrderModule />;
    default:
      return (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text style={{ fontSize: 18, color: "#666" }}>
            {activeScreen} Screen
          </Text>
        </View>
      );
  }
}

/* ================================
   GUEST DASHBOARD
================================ */
export default function GuestDashboard() {
  const router = useRouter();

  const [permissions, setPermissions] = useState<ModuleMap>({});
  const [menu, setMenu]               = useState<string[]>([]);
  const [activeScreen, setActiveScreen] = useState("Overview");
  const [restaurantName, setRestaurantName] = useState("");
  const [roleName, setRoleName]         = useState("");
  const [guestLabel, setGuestLabel]     = useState("");
  const [showOnboarding, setShowOnboarding] =
    useState(false);

  const [phoneVerified, setPhoneVerified] =
    useState(false);

  const [emailVerified, setEmailVerified] =
    useState(false);

  const [passwordChanged, setPasswordChanged] =
    useState(false);

  const { width } = useWindowDimensions();
  const isMobile  = width < 768;

  const SIDEBAR_WIDTH = 240;

  const [isSidebarOpen, setIsSidebarOpen] = useState(!isMobile);

  const translateX    = useRef(new Animated.Value(isMobile ? -SIDEBAR_WIDTH : 0)).current;
  const contentMargin = useRef(new Animated.Value(isMobile ? 0 : SIDEBAR_WIDTH)).current;

  /* ── Sidebar animation ─────────────────────────────────────────────────── */
  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateX, {
        toValue:         isSidebarOpen ? 0 : -SIDEBAR_WIDTH,
        duration:        300,
        useNativeDriver: false,
      }),
      Animated.timing(contentMargin, {
        toValue:         isMobile ? 0 : isSidebarOpen ? SIDEBAR_WIDTH : 0,
        duration:        300,
        useNativeDriver: false,
      }),
    ]).start();
  }, [isSidebarOpen, isMobile]);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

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
      "GUEST ONBOARDING:",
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

  /* ── Data loading ──────────────────────────────────────────────────────── */
  const loadPermissions = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) return;

      const res  = await fetch(`${BASE_URL}/permissions/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      const data: ModuleMap = json.data || {};

      // Build sidebar menu from dynamic permission modules
      const dynamicModules = Object.keys(data);
      const finalMenu      = ["Overview", ...dynamicModules];
      const uniqueMenu     = [...new Set(finalMenu)];

      setPermissions(data);
      setMenu(uniqueMenu);
    } catch (err) {
      console.log("[GuestDashboard] loadPermissions error:", err);
    }
  };

  const loadHeader = async () => {
    try {
      const raw    = await AsyncStorage.getItem("user");
      const parsed = raw ? JSON.parse(raw) : null;

      setRestaurantName(parsed?.restaurant_name || "Restaurant");
      setRoleName(parsed?.role || "GUEST");

      // guest_role_label is stored alongside user data at login
      setGuestLabel(parsed?.guest_role_label || "");
    } catch (err) {
      console.log("[GuestDashboard] loadHeader error:", err);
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

  useFocusEffect(
    useCallback(() => {
      loadPermissions();
      loadHeader();
    }, [])
  );

  /* ── Header title ──────────────────────────────────────────────────────── */
  // Shows: "royal club - Auditor (Guest)" when guest_role_label exists,
  // or falls back to "royal club - GUEST" just like the manager shows "royal club - MANAGER"
  const headerTitle = guestLabel
    ? `${restaurantName} - ${guestLabel}`
    : `${restaurantName} - ${roleName}`;

  /* ── UI ────────────────────────────────────────────────────────────────── */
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

      {/* ══════════════════════════════════
          SIDEBAR — matches Manager exactly
      ══════════════════════════════════ */}
      <Animated.View
        style={{
          position:        "absolute",
          left:            0,
          top:             0,
          bottom:          0,
          zIndex:          200,
          width:           SIDEBAR_WIDTH,
          backgroundColor: "#081f45",
          paddingTop:      60,
          paddingHorizontal: 20,
          transform:       [{ translateX }],
        }}
      >
        {/* Panel title — says "Guest Panel" to mirror "Manager Panel" */}
        <Text
          style={{
            color:        "white",
            fontSize:     22,
            fontWeight:   "bold",
            marginBottom: 30,
          }}
        >
          {guestLabel ? `${guestLabel} Panel` : "Guest Panel"}
        </Text>

        {menu.map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => {
              setActiveScreen(item);
              if (isMobile) setIsSidebarOpen(false);
            }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 14,
              paddingHorizontal: 10,
              borderRadius: 10,
              backgroundColor: activeScreen === item ? "#2f55ff" : "transparent",
              marginBottom: 10,
            }}
          >
            {/* LEFT ICON (ALWAYS LEFT LIKE CHEF PANEL) */}
            <View style={{ width: 20, alignItems: "center", marginRight: 10 }}>
              <Svg width={14} height={14} viewBox="0 0 24 24">
                <Path
                  d="M9 6l6 6-6 6"
                  stroke="#ffffff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </View>

            {/* TEXT */}
            <Text style={{ color: "white", fontSize: 16 }}>
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </Animated.View>

      {/* ══════════════════════════════════
          MOBILE OVERLAY
      ══════════════════════════════════ */}
      {isMobile && isSidebarOpen && (
        <Pressable
          onPress={toggleSidebar}
          style={{
            position:        "absolute",
            top:             0,
            left:            0,
            right:           0,
            bottom:          0,
            backgroundColor: "rgba(0,0,0,0.4)",
            zIndex:          100,
          }}
        />
      )}

      {/* ══════════════════════════════════
          MAIN CONTENT
      ══════════════════════════════════ */}
      <Animated.View style={{ flex: 1, marginLeft: contentMargin }}>

        {/* HEADER — identical structure to Manager */}
        <View
          style={{
            flexDirection:   "row",
            alignItems:      "center",
            justifyContent:  "space-between",
            padding:         20,
            backgroundColor: "#fff",
            borderBottomWidth: 1,
            borderColor:     "#eee",
            zIndex:          500,
            elevation:       20,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            {/* Hamburger button */}
            <TouchableOpacity
              onPress={toggleSidebar}
              style={{
                marginRight:     12,
                backgroundColor: "#f3f4f6",
                padding:         8,
                borderRadius:    8,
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
              {headerTitle}
            </Text>
          </View>

          <View style={{ position: "relative", zIndex: 9999 }}>
            <ProfileDropdown />
          </View>
        </View>

        {/* SCREEN CONTENT */}
        <View style={{ flex: 1 }}>
          <Text
            style={{ fontSize: 24, fontWeight: "700", margin: 20 }}
          >
            {activeScreen}
          </Text>

          {renderScreen(activeScreen)}
        </View>

      </Animated.View>
    </View>
    </OnboardingProvider>

    </OverlayProvider>
    </>
  );
}