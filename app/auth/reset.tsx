import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
} from "react-native";
import Svg, { Path, Circle, Rect } from "react-native-svg";

import AuthLayout from "../../src/components/AuthLayout";
import AuthInput from "../../src/components/AuthInput";
import AuthButton from "../../src/components/AuthButton";
import PhoneInput from "../../src/components/PhoneInput";
import { authStyles as styles } from "../../src/constants/authStyles";

import * as authService from "../../src/services/authService";
import { storage } from "../../src/utils/storage";

// ── SVG Icon Components ────────────────────────────────────────────────────

const PhoneIcon = ({ size = 18, color = "#6b7280" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24 11.5 11.5 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1 11.5 11.5 0 00.57 3.6 1 1 0 01-.25 1.01l-2.2 2.18z"
      fill={color}
    />
  </Svg>
);

const OtpIcon = ({ size = 18, color = "#6b7280" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="2" y="6" width="20" height="13" rx="2" stroke={color} strokeWidth="2" />
    <Path
      d="M7 10v4M12 10v4M17 10v4"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <Path d="M2 10h20" stroke={color} strokeWidth="2" />
  </Svg>
);

const LockIcon = ({ size = 18, color = "#6b7280" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect
      x="5"
      y="11"
      width="14"
      height="10"
      rx="2"
      stroke={color}
      strokeWidth="2"
    />
    <Path
      d="M8 11V7a4 4 0 018 0v4"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <Circle cx="12" cy="16" r="1.5" fill={color} />
  </Svg>
);

const LockResetIcon = ({ size = 22, color = "#2f6fed" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 2a10 10 0 100 20A10 10 0 0012 2z"
      stroke={color}
      strokeWidth="2"
    />
    <Path
      d="M12 8v4l3 3"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CheckCircleIcon = ({ size = 18, color = "#16a34a" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
    <Path
      d="M8 12l3 3 5-5"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// ── Step progress indicator ────────────────────────────────────────────────
const StepIndicator = ({ step }: { step: string }) => {
  const steps = ["ENTER_PHONE", "OTP_SENT", "RESET"];
  const labels = ["Phone", "OTP", "Password"];
  const currentIndex = steps.indexOf(step);

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 20,
        gap: 0,
      }}
    >
      {steps.map((s, i) => {
        const isCompleted = i < currentIndex;
        const isActive = i === currentIndex;
        return (
          <React.Fragment key={s}>
            <View
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: isCompleted
                  ? "#16a34a"
                  : isActive
                  ? "#2f6fed"
                  : "#e5e7eb",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {isCompleted ? (
                <CheckCircleIcon size={16} color="#fff" />
              ) : (
                <Text
                  style={{
                    color: isActive ? "#fff" : "#9ca3af",
                    fontSize: 12,
                    fontWeight: "700",
                  }}
                >
                  {i + 1}
                </Text>
              )}
            </View>

            {/* Connector line */}
            {i < steps.length - 1 && (
              <View
                style={{
                  height: 2,
                  width: 40,
                  backgroundColor: i < currentIndex ? "#16a34a" : "#e5e7eb",
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
};

// ── Label row with icon ────────────────────────────────────────────────────
const FieldLabel = ({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) => (
  <View
    style={{
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: 6,
      marginTop: 4,
    }}
  >
    {icon}
    <Text style={styles.label}>{label}</Text>
  </View>
);

// ─────────────────────────────────────────────────────────────────────────────

const getErrorMessage = (err: unknown, fallback: string) => {
  return err instanceof Error ? err.message : fallback;
};

export default function ResetPasswordScreen({ navigation }: any) {
  const [step, setStep] = useState("ENTER_PHONE");

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const OTP_EXPIRY_SECONDS = 180;
  const [expiryTimer, setExpiryTimer] = useState(OTP_EXPIRY_SECONDS);
  const [resendTimer, setResendTimer] = useState(0);

  const fullPhone = phone;

  const handleSubmit = async () => {
    if (loading) return;

    if (step === "ENTER_PHONE") {
      if (!phone) {
        setError("Enter valid phone number");
        return;
      }
      await handleSendOtp();
    }

    if (step === "OTP_SENT") {
      if (!otp || otp.length < 4) {
        setError("Enter valid OTP");
        return;
      }
      await handleVerifyOtp();
    }

    if (step === "RESET") {
      if (!newPassword || !confirmPassword) {
        setError("Fill all fields");
        return;
      }
      if (newPassword !== confirmPassword) {
        setError("Passwords do not match");
        return;
      }
      await handleResetPassword();
    }
  };

  useEffect(() => {
    if (step !== "OTP_SENT") return;

    const interval = setInterval(() => {
      setExpiryTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          Alert.alert("OTP Expired", "Please request again");
          setStep("ENTER_PHONE");
          return OTP_EXPIRY_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [step]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const handleSendOtp = async () => {
    try {
      setLoading(true);
      setError("");
      await authService.sendOtp(fullPhone);
      setStep("OTP_SENT");
      setExpiryTimer(OTP_EXPIRY_SECONDS);
      setResendTimer(60);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to send OTP"));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    try {
      setLoading(true);
      setError("");
      await authService.verifyResetOtp(fullPhone, otp);
      setStep("RESET");
    } catch (err) {
      setError(getErrorMessage(err, "Invalid OTP"));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {

    try {

      setLoading(true);
      setError("");

      await authService.resetPassword(
        fullPhone,
        otp,
        newPassword
      );

      // UPDATE ONBOARDING STATE
      const onboarding =
        await storage.getJSON("onboarding");

      if (onboarding) {

        onboarding.requires_password_change = false;

        await storage.setJSON(
          "onboarding",
          onboarding
        );

      }

      Alert.alert(
        "Success",
        "Password reset successful"
      );

      navigation.replace(
        "ForceOnboarding"
      );

    } catch (err) {

      setError(
        getErrorMessage(
          err,
          "Reset failed"
        )
      );

    } finally {

      setLoading(false);

    }

  };

  return (
    <AuthLayout>
      <View style={{ width: "100%" }}>

        {/* HEADER */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <LockResetIcon />
            <Text style={styles.heading}>Reset Password</Text>
          </View>

          <TouchableOpacity
            onPress={() => {
              if (navigation.canGoBack()) navigation.goBack();
              else navigation.replace("Login");
            }}
          >
            <Text style={styles.link}>Back</Text>
          </TouchableOpacity>
        </View>

        {/* Step progress indicator */}
        <StepIndicator step={step} />

        {/* ── STEP 1: Enter Phone ── */}
        {step === "ENTER_PHONE" && (
          <View style={{ marginBottom: 20 }}>
            <FieldLabel
              icon={<PhoneIcon />}
              label="Phone Number"
            />
            <PhoneInput
              label="Phone Number"
              value={phone}
              onChange={(val: string) => setPhone(val)}
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />
            <AuthButton
              title="Send OTP"
              loading={loading}
              onPress={handleSubmit}
            />
          </View>
        )}

        {/* ── STEP 2: OTP ── */}
        {step === "OTP_SENT" && (
          <>
            <Text style={[styles.sub, { marginBottom: 12 }]}>
              OTP sent to +91******{phone.slice(-4)}
            </Text>

            <FieldLabel icon={<OtpIcon />} label="One-Time Password" />

            <AuthInput
              value={otp}
              onChangeText={setOtp}
              placeholder="Enter OTP"
              keyboardType="numeric"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />

            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 8,
                marginBottom: 4,
              }}
            >
              <Text style={{ fontSize: 12, color: "#666" }}>
                Expires in {formatTime(expiryTimer)}
              </Text>

              <TouchableOpacity
                disabled={resendTimer > 0}
                onPress={handleSendOtp}
              >
                <Text style={styles.link}>
                  {resendTimer > 0
                    ? `Resend OTP in ${resendTimer}s`
                    : "Resend OTP"}
                </Text>
              </TouchableOpacity>
            </View>

            <AuthButton
              title="Verify OTP"
              loading={loading}
              onPress={handleSubmit}
            />
          </>
        )}

        {/* ── STEP 3: New Password ── */}
        {step === "RESET" && (
          <>
            <FieldLabel icon={<LockIcon />} label="New Password" />
            <AuthInput
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="New Password"
              secure
              returnKeyType="next"
            />

            <FieldLabel icon={<LockIcon color="#16a34a" />} label="Confirm Password" />
            <AuthInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm Password"
              secure
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />

            <AuthButton
              title="Reset Password"
              loading={loading}
              onPress={handleSubmit}
            />
          </>
        )}

        {/* ── Error ── */}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    </AuthLayout>
  );
}