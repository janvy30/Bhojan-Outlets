import {
  View,
  Text,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Image,
} from "react-native";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Svg, { Path, Circle } from "react-native-svg";
import { useRouter } from "../../navigation";
import { useAuth } from "../../context/AuthContext";
import BASE_URL from "../../config/api";

const FILE_BASE_URL = BASE_URL.replace("/api", "");

// ── Inline SVG icons ──────────────────────────────────────────────
const ProfileIcon = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="8" r="4" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path
      d="M4 20c0-4 3.582-7 8-7s8 3 8 7"
      stroke="#6B7280"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const SettingsIcon = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
      stroke="#6B7280"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
      stroke="#6B7280"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const LogoutIcon = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"
      stroke="#EF4444"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M16 17l5-5-5-5"
      stroke="#EF4444"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M21 12H9"
      stroke="#EF4444"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);
// ─────────────────────────────────────────────────────────────────

export default function ProfileDropdown() {
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const navigation = useRouter();
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem("user");
        const parsed = raw ? JSON.parse(raw) : null;
        setUsername(parsed?.name || parsed?.username || "User");
        setRole(parsed?.role || parsed?.role_name || "");
        setProfileImage(parsed?.profile_image_path || "");
      } catch {}
    };
    load();
  }, []);

  const initial = username?.charAt(0)?.toUpperCase() || "U";
  const { logout } = useAuth();

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigation.replace("Login");
  };

  const handleProfile = () => {
    setOpen(false);
    navigation.push("Profile");
  };

  const handleSettings = () => {
    setOpen(false);
    navigation.push("Settings");
  };

  return (
    <View style={styles.wrapper}>
      <Pressable
        onPress={() => setOpen((prev) => !prev)}
        style={styles.avatarRow}
      >
        <Text style={styles.usernameText}>{username}</Text>
        {profileImage ? (
          <Image
            source={{
              uri: `${FILE_BASE_URL}${profileImage}`,
            }}
            style={styles.avatar}
          />
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
        )}

        <Svg
          width={16}
          height={16}
          viewBox="0 0 24 24"
          style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}
        >
          <Path
            d="M6 9l6 6 6-6"
            stroke="#6B7280"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </Pressable>

      {open && (
        <>
          {/* BACKDROP */}
          <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />

          {/* DROPDOWN */}
          <View style={styles.dropdown}>
            {/* Header */}
            <View style={styles.dropdownHeader}>
            {profileImage ? (
              <Image
                source={{
                  uri: `${FILE_BASE_URL}${profileImage}`,
                }}
                style={styles.avatarLarge}
              />
            ) : (
              <View style={styles.avatarLarge}>
                <Text style={styles.avatarLargeText}>{initial}</Text>
              </View>
            )}
              <View style={styles.dropdownMeta}>
                <Text style={styles.dropdownName} numberOfLines={1}>
                  {username}
                </Text>
                <Text style={styles.dropdownRole}>
                  {role?.replace(/_/g, " ").toUpperCase()}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            {/* My Profile */}
            <TouchableOpacity
              style={[
                styles.menuItem,
                hovered === "profile" && styles.menuItemHover,
              ]}
              onPress={handleProfile}
              onMouseEnter={() => setHovered("profile")}
              onMouseLeave={() => setHovered(null)}
            >
              <ProfileIcon />
              <Text style={styles.menuItemText}>My Profile</Text>
            </TouchableOpacity>

            {/* Settings */}
            <TouchableOpacity
              style={[
                styles.menuItem,
                hovered === "settings" && styles.menuItemHover,
              ]}
              onPress={handleSettings}
              onMouseEnter={() => setHovered("settings")}
              onMouseLeave={() => setHovered(null)}
            >
              <SettingsIcon />
              <Text style={styles.menuItemText}>Settings</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* Logout */}
            <TouchableOpacity
              style={[
                styles.menuItem,
                styles.logoutItem,
                hovered === "logout" && styles.logoutHover,
              ]}
              onPress={handleLogout}
              onMouseEnter={() => setHovered("logout")}
              onMouseLeave={() => setHovered(null)}
            >
              <LogoutIcon />
              <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
 wrapper: {
  position: "relative",
  zIndex: 10000,
  overflow: "visible",
  alignSelf: "flex-end",
  flexShrink: 0,
},

  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  usernameText: {
    fontSize: 15,
    fontWeight: "500",
    color: "#111827",
  },

  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#2f55ff",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: "#fff",
    fontWeight: "bold",
  },

 backdrop: {
  position: Platform.OS === "web" ? ("fixed" as any) : "absolute",
  top: -200,
  left: -500,
  right: -500,
  bottom: -1000,
  zIndex: 9998,
},

dropdown: {
  position: Platform.OS === "web" ? ("fixed" as any) : "absolute",
  top: 50,
  right: 0,
  width: 240,
    backgroundColor: "#fff",
    borderRadius: 12,
    zIndex: 999999,
    elevation: 20,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },

  dropdownHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },

  avatarLarge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#2f55ff",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarLargeText: {
    color: "#fff",
    fontWeight: "bold",
  },

  dropdownMeta: {
    marginLeft: 10,
  },

  dropdownName: {
    fontSize: 14,
    fontWeight: "700",
  },

  dropdownRole: {
    fontSize: 11,
    color: "#6B7280",
  },

  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginVertical: 6,
  },

  // ← added flexDirection + gap so icon and text sit side-by-side
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },

  menuItemHover: {
    backgroundColor: "#f3f4f6",
  },

  logoutHover: {
    backgroundColor: "#fef2f2",
  },

  menuItemText: {
    fontSize: 14,
    color: "#374151",
  },

  logoutItem: {},

  logoutText: {
    color: "#EF4444",
    fontWeight: "600",
  },
});