import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "../../services/api";
import {
  sendPhoneOtpVerification,
  verifyPhoneOtp,
  sendEmailOtpVerification,
  verifyEmailOtp,
} from "../../services/authService";
import PhoneInput from "../../../src/components/PhoneInput";
import TextField from "../../../src/components/TextField";

type Props = {
  visible: boolean;
};

export default function ForceOnboardingModal({ visible }: Props) {
  const [loading, setLoading] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [passwordChanged, setPasswordChanged] = useState(false);
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [currentPasswordVerified, setCurrentPasswordVerified] = useState(false);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [emailOtp, setEmailOtp] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [currentStep, setCurrentStep] = useState(1);

  // ── Eye toggle states ──────────────────────────────────────────────────────
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { width } = useWindowDimensions();

  // Breakpoints
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1100;
  const isDesktop = width >= 1100;

  useEffect(() => {
    loadOnboarding();
  }, []);

  const loadOnboarding = async () => {
    try {
      const raw = await AsyncStorage.getItem("onboarding");
      const onboarding = raw ? JSON.parse(raw) : null;
      if (!onboarding) return;
      setPhoneVerified(!onboarding.requires_phone_verification);
      setEmailVerified(!onboarding.requires_email_verification);
      setPasswordChanged(!onboarding.requires_password_change);
    } catch (err) {
      console.log("LOAD ONBOARDING ERROR:", err);
    }
  };

  const passwordValidation = useMemo(() => {
    const minLength = newPassword.length >= 12;
    const upperCase = /[A-Z]/.test(newPassword);
    const lowerCase = /[a-z]/.test(newPassword);
    const number = /\d/.test(newPassword);
    const special = /[^A-Za-z0-9]/.test(newPassword);
    return {
      valid: minLength && upperCase && lowerCase && number && special,
      minLength,
      upperCase,
      lowerCase,
      number,
      special,
    };
  }, [newPassword]);

  const updateOnboarding = async (updates: any) => {
    const raw = await AsyncStorage.getItem("onboarding");
    const onboarding = raw ? JSON.parse(raw) : {};
    const updated = { ...onboarding, ...updates };
    const completed =
      !updated.requires_password_change &&
      !updated.requires_phone_verification &&
      !updated.requires_email_verification;
    updated.onboarding_completed = completed;
    await AsyncStorage.setItem("onboarding", JSON.stringify(updated));
    if (completed) Alert.alert("Success", "Account setup completed");
  };

  const handleSendPhoneOtp = async () => {
    try {
      if (!phone.trim()) return Alert.alert("Error", "Enter phone number");
      setLoading(true);
      await sendPhoneOtpVerification();
      setPhoneOtpSent(true);
      Alert.alert("Success", "OTP generated. Check backend console.");
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPhone = async () => {
    try {
      if (!phoneOtp.trim()) return Alert.alert("Error", "Enter phone OTP");
      setLoading(true);
      await verifyPhoneOtp(phoneOtp.trim());
      setPhoneVerified(true);
      await updateOnboarding({ requires_phone_verification: false });
      Alert.alert("Success", "Phone verified");
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendEmailOtp = async () => {
    try {
      if (!email.trim()) return Alert.alert("Error", "Enter email");
      setLoading(true);
      await sendEmailOtpVerification();
      setEmailOtpSent(true);
      Alert.alert("Success", "OTP generated. Check backend console.");
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = async () => {
    try {
      if (!emailOtp.trim()) return Alert.alert("Error", "Enter email OTP");
      setLoading(true);
      await verifyEmailOtp(emailOtp.trim());
      setEmailVerified(true);
      await updateOnboarding({ requires_email_verification: false });
      Alert.alert("Success", "Email verified");
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCurrentPassword = async () => {
    try {
      if (!currentPassword) return Alert.alert("Error", "Enter current password");
      setLoading(true);
      await api.post("/users/verify-current-password", { currentPassword });
      setCurrentPasswordVerified(true);
      Alert.alert("Success", "Current password verified");
    } catch (err: any) {
      Alert.alert("Error", err?.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    try {
      if (!newPassword || !confirmPassword)
        return Alert.alert("Error", "All password fields required");
      if (newPassword !== confirmPassword)
        return Alert.alert("Error", "Passwords do not match");
      if (!passwordValidation.valid)
        return Alert.alert("Error", "Password does not meet security requirements");
      setLoading(true);
      await api.post("/users/change-password", {
        oldPassword: currentPassword,
        newPassword,
      });
      setPasswordChanged(true);
      await updateOnboarding({ requires_password_change: false });
      Alert.alert("Success", "Password changed successfully");
    } catch (err: any) {
      Alert.alert("Error", err?.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const onboardingCompleted = phoneVerified && emailVerified && passwordChanged;

  useEffect(() => {
    if (phoneVerified && !emailVerified) setCurrentStep(2);
    if (phoneVerified && emailVerified && !passwordChanged) setCurrentStep(3);
  }, [phoneVerified, emailVerified, passwordChanged]);

  // ─── Derived responsive values ────────────────────────────────────────────
  const containerStyle = [
    styles.container,
    isMobile && {
      flexDirection: "column" as const,
      width: "100%",
      height: "100%",
      maxWidth: undefined,
      borderRadius: 0,
    },
    isTablet && {
      flexDirection: "row" as const,
      width: "92%",
      maxWidth: 820,
      height: "90%",
      borderRadius: 24,
    },
    isDesktop && {
      flexDirection: "row" as const,
      width: "88%",
      maxWidth: 1180,
      height: "88%",
      borderRadius: 28,
    },
  ];

  const sidebarStyle = [
    styles.sidebar,
    isMobile && {
      width: "100%",
      paddingTop: 48,
      paddingBottom: 20,
      paddingHorizontal: 20,
      flexDirection: "row" as const,
      alignItems: "center" as const,
      justifyContent: "space-between" as const,
      borderBottomWidth: 1,
      borderBottomColor: "rgba(255,255,255,0.07)",
    },
    isTablet && {
      width: 220,
      padding: 28,
    },
    isDesktop && {
      width: 300,
      padding: 36,
    },
  ];

  const contentPadding = isMobile ? 20 : isTablet ? 32 : 52;

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <Modal
      visible={visible && !onboardingCompleted}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={containerStyle}>

          {/* ── SIDEBAR ─────────────────────────────────────────────── */}
          <View style={sidebarStyle}>

            {!isMobile && (
              <View>
                <Text style={styles.logo}>🔒 Secure Setup</Text>
                <Text style={styles.sidebarSubtitle}>
                  Complete verification to continue using the application.
                </Text>
              </View>
            )}

            {isMobile && (
              <Text style={styles.logo}>🔒 Secure Setup</Text>
            )}

            <View
              style={[
                styles.stepList,
                isMobile && {
                  flexDirection: "row",
                  gap: 8,
                  marginTop: 0,
                },
              ]}
            >
              <StepItem
                number="1"
                title={isMobile ? "" : "Phone"}
                active={currentStep === 1}
                completed={phoneVerified}
                compact={isMobile}
              />
              <StepItem
                number="2"
                title={isMobile ? "" : "Email"}
                active={currentStep === 2}
                completed={emailVerified}
                compact={isMobile}
              />
              <StepItem
                number="3"
                title={isMobile ? "" : "Password"}
                active={currentStep === 3}
                completed={passwordChanged}
                compact={isMobile}
              />
            </View>

            {!isMobile && (
              <View>
                <Text style={styles.progressLabel}>Progress</Text>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width:
                          currentStep === 1
                            ? "33%"
                            : currentStep === 2
                            ? "66%"
                            : "100%",
                      },
                    ]}
                  />
                </View>
              </View>
            )}
          </View>

          {/* ── MAIN CONTENT ────────────────────────────────────────── */}
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={{ flex: 1 }}
          >
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={[styles.content, { padding: contentPadding }]}>

                <Text
                  style={[
                    styles.title,
                    isMobile && { fontSize: 24, marginBottom: 6 },
                  ]}
                >
                  Account Verification
                </Text>

                <Text
                  style={[
                    styles.subtitle,
                    isMobile && { fontSize: 14, marginBottom: 20 },
                  ]}
                >
                  Secure your account before accessing the dashboard.
                </Text>

                {/* ── PHONE STEP ── */}
                {currentStep === 1 && (
                  <View
                    style={[
                      styles.stepCard,
                      isMobile && { padding: 18, borderRadius: 18 },
                    ]}
                  >
                    <Text style={styles.stepTitle}>Verify Phone Number</Text>
                    <Text style={styles.stepDescription}>
                      We will send a verification code to your phone.
                    </Text>
                    <PhoneInput
                      label="Phone Number"
                      required
                      value={phone}
                      onChange={setPhone}
                    />
                    {phoneOtpSent && (
                      <TextField
                        label="OTP Code"
                        required
                        value={phoneOtp}
                        onChange={setPhoneOtp}
                      />
                    )}
                    <TouchableOpacity
                      style={[
                        styles.primaryButton,
                        isMobile && { height: 50, borderRadius: 14 },
                      ]}
                      onPress={
                        phoneOtpSent ? handleVerifyPhone : handleSendPhoneOtp
                      }
                    >
                      <Text style={styles.primaryButtonText}>
                        {phoneOtpSent ? "Verify Phone" : "Request OTP"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* ── EMAIL STEP ── */}
                {currentStep === 2 && (
                  <View
                    style={[
                      styles.stepCard,
                      isMobile && { padding: 18, borderRadius: 18 },
                    ]}
                  >
                    <Text style={styles.stepTitle}>Verify Email Address</Text>
                    <Text style={styles.stepDescription}>
                      Enter your email address for secure recovery access.
                    </Text>
                    <TextField
                      label="Email Address"
                      required
                      value={email}
                      onChange={setEmail}
                      autoComplete="email"
                    />
                    {emailOtpSent && (
                      <TextField
                        label="OTP Code"
                        required
                        value={emailOtp}
                        onChange={setEmailOtp}
                      />
                    )}
                    <TouchableOpacity
                      style={[
                        styles.primaryButton,
                        isMobile && { height: 50, borderRadius: 14 },
                      ]}
                      onPress={
                        emailOtpSent ? handleVerifyEmail : handleSendEmailOtp
                      }
                    >
                      <Text style={styles.primaryButtonText}>
                        {emailOtpSent ? "Verify Email" : "Request OTP"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* ── PASSWORD STEP ── */}
                {currentStep === 3 && (
                  <View
                    style={[
                      styles.stepCard,
                      isMobile && { padding: 18, borderRadius: 18 },
                    ]}
                  >
                    <Text style={styles.stepTitle}>Create Secure Password</Text>
                    <Text style={styles.stepDescription}>
                      Your password must meet the security requirements below.
                    </Text>

                    {/* Current Password with eye toggle */}
                    <PasswordField
                      label="Current Password"
                      value={currentPassword}
                      onChange={setCurrentPassword}
                      show={showCurrentPassword}
                      onToggle={() => setShowCurrentPassword((p) => !p)}
                    />

                    {!currentPasswordVerified ? (
                      <TouchableOpacity
                        style={[
                          styles.primaryButton,
                          isMobile && { height: 50, borderRadius: 14 },
                        ]}
                        onPress={handleVerifyCurrentPassword}
                      >
                        <Text style={styles.primaryButtonText}>Continue</Text>
                      </TouchableOpacity>
                    ) : (
                      <>
                        {/* New Password with eye toggle */}
                        <PasswordField
                          label="New Password"
                          value={newPassword}
                          onChange={setNewPassword}
                          show={showNewPassword}
                          onToggle={() => setShowNewPassword((p) => !p)}
                        />

                        {/* Confirm Password with eye toggle */}
                        <PasswordField
                          label="Confirm Password"
                          value={confirmPassword}
                          onChange={setConfirmPassword}
                          show={showConfirmPassword}
                          onToggle={() => setShowConfirmPassword((p) => !p)}
                        />

                        {/* ── Inline "Passwords do not match" error ── */}
                        {confirmPassword.length > 0 &&
                          newPassword !== confirmPassword && (
                            <Text style={styles.errorText}>
                              Passwords do not match
                            </Text>
                          )}

                        <View
                          style={[
                            styles.rulesGrid,
                            isMobile && { gap: 8 },
                          ]}
                        >
                          <RuleItem
                            valid={passwordValidation.minLength}
                            label="12+ Characters"
                          />
                          <RuleItem
                            valid={passwordValidation.upperCase}
                            label="Uppercase"
                          />
                          <RuleItem
                            valid={passwordValidation.lowerCase}
                            label="Lowercase"
                          />
                          <RuleItem
                            valid={passwordValidation.number}
                            label="Number"
                          />
                          <RuleItem
                            valid={passwordValidation.special}
                            label="Special Char"
                          />
                        </View>

                        <TouchableOpacity
                          style={[
                            styles.primaryButton,
                            isMobile && { height: 50, borderRadius: 14 },
                          ]}
                          onPress={handleChangePassword}
                        >
                          <Text style={styles.primaryButtonText}>
                            Finish Setup
                          </Text>
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                )}

                {loading && (
                  <ActivityIndicator size="large" style={{ marginTop: 28 }} />
                )}
              </View>
            </ScrollView>
          </KeyboardAvoidingView>

        </View>
      </View>
    </Modal>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function StepItem({
  number,
  title,
  active,
  completed,
  compact,
}: any) {
  return (
    <View
      style={[
        styles.stepItem,
        active && styles.activeStepItem,
        compact && { padding: 8 },
      ]}
    >
      <View
        style={[
          styles.stepCircle,
          completed && styles.completedCircle,
          active && styles.activeCircle,
          compact && { width: 32, height: 32, borderRadius: 16, marginRight: 0 },
        ]}
      >
        <Text style={[styles.stepCircleText, compact && { fontSize: 13 }]}>
          {completed ? "✓" : number}
        </Text>
      </View>
      {!!title && (
        <Text style={[styles.stepItemText, active && styles.activeStepText]}>
          {title}
        </Text>
      )}
    </View>
  );
}

function RuleItem({ valid, label }: { valid: boolean; label: string }) {
  return (
    <View style={[styles.ruleItem, valid && styles.validRule]}>
      <Text style={[styles.ruleText, valid && styles.validRuleText]}>
        {valid ? "✓" : "○"} {label}
      </Text>
    </View>
  );
}

// ── Password field with eye toggle ───────────────────────────────────────────
function PasswordField({
  label,
  value,
  onChange,
  show,
  onToggle,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  onToggle: () => void;
}) {
  return (
    <View style={styles.passwordWrapper}>
      <TextField
        label={label}
        required
        value={value}
        onChange={onChange}
        secureTextEntry={!show}
      />
      <TouchableOpacity
        onPress={onToggle}
        style={styles.eyeButton}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        activeOpacity={0.7}
      >
        {show ? (
          // Eye-off SVG (password visible → tap to hide)
          <EyeOffIcon />
        ) : (
          // Eye SVG (password hidden → tap to show)
          <EyeIcon />
        )}
      </TouchableOpacity>
    </View>
  );
}

// ── Inline SVG-style eye icons rendered as Text (no library needed) ──────────
// Using Unicode characters that look clean on both iOS and Android.
function EyeIcon() {
  return (
    <Text style={styles.eyeIconText}>
      {/* open eye */}
      👁
    </Text>
  );
}

function EyeOffIcon() {
  return (
    // Crossed-out eye — we simulate with a simple overlay approach
    <View style={{ position: "relative" }}>
      <Text style={styles.eyeIconText}>👁</Text>
      <View style={styles.eyeStrike} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(2,6,23,0.72)",
    justifyContent: "center",
    alignItems: "center",
  },

  container: {
    backgroundColor: "#fff",
    overflow: "hidden",
  },

  sidebar: {
    backgroundColor: "#0F172A",
    justifyContent: "space-between",
  },

  logo: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 10,
  },

  sidebarSubtitle: {
    color: "#94A3B8",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 4,
  },

  stepList: {
    gap: 14,
    marginTop: 36,
  },

  stepItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 16,
  },

  activeStepItem: {
    backgroundColor: "rgba(255,255,255,0.08)",
  },

  stepCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#1E293B",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  completedCircle: {
    backgroundColor: "#10B981",
  },

  activeCircle: {
    backgroundColor: "#2563EB",
  },

  stepCircleText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },

  stepItemText: {
    color: "#CBD5E1",
    fontSize: 15,
    fontWeight: "600",
  },

  activeStepText: {
    color: "#fff",
  },

  progressLabel: {
    color: "#94A3B8",
    fontSize: 13,
    marginBottom: 8,
    marginTop: 28,
  },

  progressBar: {
    height: 8,
    borderRadius: 999,
    backgroundColor: "#1E293B",
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#2563EB",
  },

  content: {
    flex: 1,
    justifyContent: "center",
  },

  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 15,
    color: "#64748B",
    lineHeight: 24,
    marginBottom: 28,
  },

  stepCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 22,
    padding: 26,
  },

  stepTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 6,
  },

  stepDescription: {
    color: "#64748B",
    lineHeight: 22,
    marginBottom: 22,
    fontSize: 14,
  },

  primaryButton: {
    height: 54,
    borderRadius: 16,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 18,
  },

  primaryButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },

  rulesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 16,
  },

  ruleItem: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: "#E2E8F0",
  },

  validRule: {
    backgroundColor: "#DCFCE7",
  },

  ruleText: {
    color: "#334155",
    fontWeight: "600",
    fontSize: 13,
  },

  validRuleText: {
    color: "#166534",
  },

  // ── Password eye toggle ────────────────────────────────────────────────────
  passwordWrapper: {
    position: "relative",
    justifyContent: "center",
  },

  eyeButton: {
    position: "absolute",
    right: 14,
    bottom: 14,
    zIndex: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  eyeIconText: {
    fontSize: 20,
    color: "#64748B",
  },

  // Diagonal strike line over the eye icon to indicate "hidden" state
  eyeStrike: {
    position: "absolute",
    top: "50%",
    left: -2,
    right: -2,
    height: 2,
    backgroundColor: "#64748B",
    transform: [{ rotate: "-45deg" }],
  },

  // ── Inline password mismatch error ────────────────────────────────────────
  errorText: {
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 6,
    marginBottom: 2,
  },
});