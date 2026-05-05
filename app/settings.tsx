import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Switch,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Svg, { Path, Circle, Line, Polyline, Rect } from "react-native-svg";
import BASE_URL from "../src/config/api";

/* ============================================================
   API BASE URL
============================================================ */
const API_BASE = BASE_URL.replace(/\/api\/?$/, "");

/* ============================================================
   PASSWORD POLICY
============================================================ */
const POLICY = {
  minLength: 12,
  hasUppercase: /[A-Z]/,
  hasLowercase: /[a-z]/,
  hasNumber: /[0-9]/,
  hasSpecial: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/,
};

function checkPolicy(pw: string) {
  return {
    minLength: pw.length >= POLICY.minLength,
    hasUppercase: POLICY.hasUppercase.test(pw),
    hasLowercase: POLICY.hasLowercase.test(pw),
    hasNumber: POLICY.hasNumber.test(pw),
    hasSpecial: POLICY.hasSpecial.test(pw),
  };
}

function allPassed(checks: ReturnType<typeof checkPolicy>) {
  return Object.values(checks).every(Boolean);
}

/* ============================================================
   SVG ICON COMPONENTS
============================================================ */

function IconChevronBack({ size = 20, color = "#111827" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15 18l-6-6 6-6"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function IconLock({ size = 16, color = "#2f55ff" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x="3"
        y="11"
        width="18"
        height="11"
        rx="2"
        ry="2"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M7 11V7a5 5 0 0 1 10 0v4"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function IconEye({ size = 18, color = "#9CA3AF" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle
        cx="12"
        cy="12"
        r="3"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function IconEyeOff({ size = 18, color = "#9CA3AF" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Line
        x1="1"
        y1="1"
        x2="23"
        y2="23"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function IconCheckCircle({ size = 14, color = "#22C55E" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M22 11.08V12a10 10 0 1 1-5.93-9.14"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Polyline
        points="22 4 12 14.01 9 11.01"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function IconCircleOutline({ size = 14, color = "#9CA3AF" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle
        cx="12"
        cy="12"
        r="10"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function IconMail({ size = 16, color = "#2f55ff" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Polyline
        points="22,6 12,13 2,6"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function IconBell({ size = 16, color = "#2f55ff" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M13.73 21a2 2 0 0 1-3.46 0"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function IconMoon({ size = 16, color = "#2f55ff" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function PolicyRow({ label, passed }: { label: string; passed: boolean }) {
  return (
    <View style={styles.policyRow}>
      {passed ? (
        <IconCheckCircle size={14} color="#22C55E" />
      ) : (
        <IconCircleOutline size={14} color="#9CA3AF" />
      )}
      <Text style={[styles.policyText, passed && styles.policyTextPassed]}>
        {label}
      </Text>
    </View>
  );
}

// Small Toast Component (like reference image)
function Toast({ visible, message, type = "error", onHide }: { visible: boolean; message: string; type?: "success" | "error" | "info"; onHide: () => void }) {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => {
        onHide();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [visible, onHide]);

  if (!visible) return null;

  const getBackgroundColor = () => {
    switch (type) {
      case "success": return "#22C55E";
      case "error": return "#EF4444";
      case "info": return "#3B82F6";
      default: return "#EF4444";
    }
  };

  const getIcon = () => {
    switch (type) {
      case "success": return "✓";
      case "error": return "⚠️";
      case "info": return "ℹ️";
      default: return "⚠️";
    }
  };

  return (
    <View style={[styles.toastContainer, { backgroundColor: getBackgroundColor() }]}>
      <Text style={styles.toastIcon}>{getIcon()}</Text>
      <Text style={styles.toastText}>{message}</Text>
    </View>
  );
}

export default function SettingsScreen({ navigation }) {

  const [currentPw, setCurrentPw] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [changeLoading, setChangeLoading] = useState(false);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Toast state
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error" | "info">("error");

  const policyChecks = checkPolicy(newPw);
  const policyOk = allPassed(policyChecks);
  const passwordsMatch = newPw === confirmPw && confirmPw.length > 0;

  const getToken = async (): Promise<string | null> => {
    try {
      return (
        (await AsyncStorage.getItem("accessToken")) ||
        (await AsyncStorage.getItem("token")) ||
        (await AsyncStorage.getItem("access_token"))
      );
    } catch {
      return null;
    }
  };

  const authHeaders = async () => {
    const token = await getToken();
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const showToast = (message: string, type: "success" | "error" | "info" = "error") => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  };

  const handleVerify = async () => {
    if (!currentPw.trim()) {
      showToast("Please enter your current password", "error");
      return;
    }

    setVerifyLoading(true);
    try {
      const headers = await authHeaders();
      const token = headers["Authorization"];

      if (!token) {
        showToast("Session expired. Please log in again.", "error");
        await AsyncStorage.clear();
        setTimeout(() => navigation.replace("Login"), 1500);
        return;
      }

      const res = await fetch(`${API_BASE}/api/users/verify-current-password`, {
        method: "POST",
        headers,
        body: JSON.stringify({ currentPassword: currentPw.trim() }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setVerified(true);
        showToast("Current password verified!", "success");
      } else {
        showToast(data.message || "Current password is incorrect", "error");
        setCurrentPw("");
      }
    } catch (err: any) {
      showToast("Network error. Please try again.", "error");
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!newPw || !confirmPw) {
      showToast("Please fill in both password fields.", "error");
      return;
    }
    if (!passwordsMatch) {
      showToast("New passwords do not match.", "error");
      return;
    }
    if (!policyOk) {
      showToast("Please meet all password requirements.", "error");
      return;
    }

    setChangeLoading(true);
    try {
      const headers = await authHeaders();

      const res = await fetch(`${API_BASE}/api/users/change-password`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          oldPassword: currentPw.trim(),
          newPassword: newPw.trim(),
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        // ✅ SMALL TOAST NOTIFICATION
        showToast("Password updated successfully!", "success");
        
        // Reset to step 1
        setTimeout(() => {
          setCurrentPw("");
          setNewPw("");
          setConfirmPw("");
          setVerified(false);
        }, 1000);
      } else {
        showToast(data.message || "Failed to update password", "error");
      }
    } catch (err: any) {
      showToast("Network error. Please try again.", "error");
    } finally {
      setChangeLoading(false);
    }
  };

  const resetSteps = () => {
    setVerified(false);
    setCurrentPw("");
    setNewPw("");
    setConfirmPw("");
  };

  return (
    <View style={{ flex: 1 }}>
      <Toast 
        visible={toastVisible} 
        message={toastMessage} 
        type={toastType}
        onHide={() => setToastVisible(false)} 
      />
      
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
            <IconChevronBack size={20} color="#111827" />
          </Pressable>
          <Text style={styles.title}>Settings</Text>
          <View style={{ width: 36 }} />
        </View>

        <Text style={styles.sectionLabel}>Security</Text>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardIconWrap}>
              <IconLock size={16} color="#2f55ff" />
            </View>
            <Text style={styles.cardTitle}>Change Password</Text>
          </View>

          <View style={styles.divider} />

          {!verified ? (
            <>
              <View style={styles.inputField}>
                <Text style={styles.inputLabel}>Current Password</Text>
                <View style={styles.inputRow}>
                  <TextInput
                    placeholder="Enter your current password"
                    placeholderTextColor="#9CA3AF"
                    secureTextEntry={!showCurrent}
                    style={styles.input}
                    value={currentPw}
                    onChangeText={setCurrentPw}
                    editable={!verifyLoading}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <Pressable
                    onPress={() => setShowCurrent((v) => !v)}
                    style={styles.eyeBtn}
                  >
                    {showCurrent ? (
                      <IconEye size={18} color="#9CA3AF" />
                    ) : (
                      <IconEyeOff size={18} color="#9CA3AF" />
                    )}
                  </Pressable>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.cardFooter}>
                <Pressable
                  style={[
                    styles.primaryBtn,
                    verifyLoading && styles.btnDisabled,
                  ]}
                  onPress={handleVerify}
                  disabled={verifyLoading}
                >
                  {verifyLoading ? (
                    <View style={styles.btnRow}>
                      <ActivityIndicator size="small" color="#fff" />
                      <Text style={[styles.btnText, { marginLeft: 8 }]}>
                        Verifying…
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.btnText}>Verify Password</Text>
                  )}
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <View style={styles.verifiedBanner}>
                <IconCheckCircle size={16} color="#22C55E" />
                <Text style={styles.verifiedText}>Current password verified</Text>
                <Pressable onPress={resetSteps} hitSlop={8}>
                  <Text style={styles.changeLink}>Change</Text>
                </Pressable>
              </View>

              <View style={styles.divider} />

              <View style={styles.inputField}>
                <Text style={styles.inputLabel}>New Password</Text>
                <View style={styles.inputRow}>
                  <TextInput
                    placeholder="Enter new password"
                    placeholderTextColor="#9CA3AF"
                    secureTextEntry={!showNew}
                    style={styles.input}
                    value={newPw}
                    onChangeText={setNewPw}
                    editable={!changeLoading}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <Pressable
                    onPress={() => setShowNew((v) => !v)}
                    style={styles.eyeBtn}
                  >
                    {showNew ? (
                      <IconEye size={18} color="#9CA3AF" />
                    ) : (
                      <IconEyeOff size={18} color="#9CA3AF" />
                    )}
                  </Pressable>
                </View>

                {newPw.length > 0 && (
                  <View style={styles.policyBox}>
                    <PolicyRow
                      label="At least 12 characters"
                      passed={policyChecks.minLength}
                    />
                    <PolicyRow
                      label="One uppercase letter (A–Z)"
                      passed={policyChecks.hasUppercase}
                    />
                    <PolicyRow
                      label="One lowercase letter (a–z)"
                      passed={policyChecks.hasLowercase}
                    />
                    <PolicyRow
                      label="One number (0–9)"
                      passed={policyChecks.hasNumber}
                    />
                    <PolicyRow
                      label="One special character (!@#$%…)"
                      passed={policyChecks.hasSpecial}
                    />
                  </View>
                )}
              </View>

              <View style={styles.fieldDivider} />

              <View style={styles.inputField}>
                <Text style={styles.inputLabel}>Confirm New Password</Text>
                <View
                  style={[
                    styles.inputRow,
                    confirmPw.length > 0 &&
                      !passwordsMatch &&
                      styles.inputRowError,
                  ]}
                >
                  <TextInput
                    placeholder="Re-enter new password"
                    placeholderTextColor="#9CA3AF"
                    secureTextEntry={!showConfirm}
                    style={styles.input}
                    value={confirmPw}
                    onChangeText={setConfirmPw}
                    editable={!changeLoading}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <Pressable
                    onPress={() => setShowConfirm((v) => !v)}
                    style={styles.eyeBtn}
                  >
                    {showConfirm ? (
                      <IconEye size={18} color="#9CA3AF" />
                    ) : (
                      <IconEyeOff size={18} color="#9CA3AF" />
                    )}
                  </Pressable>
                </View>
                {confirmPw.length > 0 && !passwordsMatch && (
                  <Text style={styles.errorHint}>Passwords do not match</Text>
                )}
                {passwordsMatch && (
                  <Text style={styles.successHint}>✓ Passwords match</Text>
                )}
              </View>

              <View style={styles.divider} />

              <View style={styles.cardFooter}>
                <Pressable
                  style={[
                    styles.primaryBtn,
                    (!policyOk || !passwordsMatch || changeLoading) &&
                      styles.btnDisabled,
                  ]}
                  onPress={handleChangePassword}
                  disabled={!policyOk || !passwordsMatch || changeLoading}
                >
                  {changeLoading ? (
                    <View style={styles.btnRow}>
                      <ActivityIndicator size="small" color="#fff" />
                      <Text style={[styles.btnText, { marginLeft: 8 }]}>
                        Updating…
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.btnText}>Update Password</Text>
                  )}
                </Pressable>
              </View>
            </>
          )}
        </View>

        <Text style={styles.sectionLabel}>Notifications</Text>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIconWrap}>
                <IconMail size={16} color="#2f55ff" />
              </View>
              <Text style={styles.settingText}>Email Notifications</Text>
            </View>
            <Switch
              value={emailEnabled}
              onValueChange={setEmailEnabled}
              trackColor={{ false: "#E5E7EB", true: "#bfc8ff" }}
              thumbColor={emailEnabled ? "#2f55ff" : "#fff"}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIconWrap}>
                <IconBell size={16} color="#2f55ff" />
              </View>
              <Text style={styles.settingText}>Push Notifications</Text>
            </View>
            <Switch
              value={pushEnabled}
              onValueChange={setPushEnabled}
              trackColor={{ false: "#E5E7EB", true: "#bfc8ff" }}
              thumbColor={pushEnabled ? "#2f55ff" : "#fff"}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>Preferences</Text>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIconWrap}>
                <IconMoon size={16} color="#2f55ff" />
              </View>
              <Text style={styles.settingText}>Dark Mode</Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={setIsDarkMode}
              trackColor={{ false: "#E5E7EB", true: "#bfc8ff" }}
              thumbColor={isDarkMode ? "#2f55ff" : "#fff"}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  contentContainer: { paddingBottom: 48 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 16,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 17, fontWeight: "600", color: "#111827" },

  sectionLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6B7280",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    marginHorizontal: 20,
    marginTop: 24,
    marginBottom: 8,
  },

  card: {
    marginHorizontal: 20,
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },
  cardIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: "#EEF1FF",
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { fontSize: 15, fontWeight: "600", color: "#111827" },

  cardFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  verifiedBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  verifiedText: { flex: 1, fontSize: 13, color: "#166534" },
  changeLink: { fontSize: 13, color: "#2f55ff", fontWeight: "600" },

  primaryBtn: {
    backgroundColor: "#2f55ff",
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 8,
    minWidth: 140,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  btnDisabled: { backgroundColor: "#A5B4FC" },
  btnRow: { flexDirection: "row", alignItems: "center" },

  divider: { height: 1, backgroundColor: "#F3F4F6" },
  fieldDivider: { height: 1, backgroundColor: "#F9FAFB", marginLeft: 16 },

  inputField: { paddingHorizontal: 16, paddingVertical: 12 },
  inputLabel: { fontSize: 12, color: "#6B7280", marginBottom: 6 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 12,
  },
  inputRowError: { borderColor: "#FCA5A5", backgroundColor: "#FFF5F5" },
  input: { flex: 1, paddingVertical: 10, fontSize: 14, color: "#111827" },
  eyeBtn: { paddingLeft: 8, paddingVertical: 6 },

  errorHint: { fontSize: 12, color: "#EF4444", marginTop: 4 },
  successHint: { fontSize: 12, color: "#22C55E", marginTop: 4 },

  policyBox: {
    marginTop: 10,
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    padding: 10,
    gap: 5,
  },
  policyRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  policyText: { fontSize: 12, color: "#9CA3AF" },
  policyTextPassed: { color: "#22C55E" },

  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  settingLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  settingIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: "#EEF1FF",
    alignItems: "center",
    justifyContent: "center",
  },
  settingText: { fontSize: 15, color: "#111827", fontWeight: "500" },

  // Small Toast Styles (like reference image)
  toastContainer: {
    position: "absolute",
    top: 70,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EF4444",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    zIndex: 1000,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    maxWidth: "90%",
  },
  toastIcon: {
    color: "#fff",
    fontSize: 14,
    marginRight: 8,
  },
  toastText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "500",
  },
});