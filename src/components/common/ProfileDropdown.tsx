import {
  View,
  Text,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Svg, { Path } from "react-native-svg";
import { useRouter } from "../../navigation";
import { useAuth } from "../../context/AuthContext";

export default function ProfileDropdown() {
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("");
  const navigation = useRouter();
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem("user");
        const parsed = raw ? JSON.parse(raw) : null;

        setUsername(parsed?.name || parsed?.username || "User");
        setRole(parsed?.role || parsed?.role_name || "");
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

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>

        <Svg
          width={16}
          height={16}
          viewBox="0 0 24 24"
          style={{
            transform: [{ rotate: open ? "180deg" : "0deg" }],
          }}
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
          <Pressable
            style={styles.backdrop}
            onPress={() => setOpen(false)}
          />

          {/* DROPDOWN */}
          <View style={styles.dropdown}>
            <View style={styles.dropdownHeader}>
              <View style={styles.avatarLarge}>
                <Text style={styles.avatarLargeText}>{initial}</Text>
              </View>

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

            <TouchableOpacity
              style={[
                styles.menuItem,
                hovered === "profile" && styles.menuItemHover,
              ]}
              onPress={handleProfile}
              onMouseEnter={() => setHovered("profile")}
              onMouseLeave={() => setHovered(null)}
            >
              <Text style={styles.menuItemText}>My Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.menuItem,
                hovered === "settings" && styles.menuItemHover,
              ]}
              onPress={handleSettings}
              onMouseEnter={() => setHovered("settings")}
              onMouseLeave={() => setHovered(null)}
            >
              <Text style={styles.menuItemText}>Settings</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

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
    zIndex: 9999,
    overflow: "visible",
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
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9998,
  },

  /* 🔥 FINAL FIX */
  dropdown: {
    position: Platform.OS === "web" ? ("fixed" as any) : "absolute",
    top: 70,
    right: 20,
    width: 260,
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

  menuItem: {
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