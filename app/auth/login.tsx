import React, { useState, useEffect, useRef } from "react";
import { View, Text, TouchableOpacity } from "react-native";

import AuthLayout from "../../src/components/AuthLayout";
import AuthInput from "../../src/components/AuthInput";
import AuthButton from "../../src/components/AuthButton";
import PhoneInput from "../../src/components/PhoneInput";
import { authStyles as styles } from "../../src/constants/authStyles";

import BASE_URL from "../../src/config/api";
import { useAuth } from "../../src/context/AuthContext";
import { storage } from "../../src/utils/storage";

import {
  loginWithPassword,
  sendOtp,
  verifyOtp,
} from "../../src/services/authService";

const OTP_TIMER_SECONDS = 180;
const SUPERADMIN_USERNAME = "venky";

export default function LoginScreen({ navigation }: any) {
  const { signIn } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");

  const [loginType, setLoginType] = useState<
    "phone" | "email" | "username" | null
  >(null);

  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ── OTP Timer ──────────────────────────────────────────────
  const [timer, setTimer] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startTimer = () => {
    // Clear any existing interval before starting a new one
    if (timerRef.current) clearInterval(timerRef.current);
    setTimer(OTP_TIMER_SECONDS);
    timerRef.current = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          timerRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // ── Login type detection ───────────────────────────────────
  // Rule: ONLY digits (ignoring leading +) → phone
  //       contains "@"                     → email
  //       everything else                  → username
  const detectLoginType = (value: string) => {
    if (!value) {
      setLoginType(null);
      return;
    }

    // Strip leading + and check if remainder is all digits
    const stripped = value.startsWith("+") ? value.slice(1) : value;
    if (/^\d+$/.test(stripped)) {
      setLoginType("phone");
      return;
    }

    if (value.includes("@")) {
      setLoginType("email");
      return;
    }

    setLoginType("username");
  };

  // ── Reset ──────────────────────────────────────────────────
  const resetFlow = () => {
    setIdentifier("");
    setPassword("");
    setOtp("");
    setOtpSent(false);
    setLoginType(null);
    setError("");
    setTimer(0);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  // ── Permissions ────────────────────────────────────────────
  const fetchPermissions = async (token: string) => {
    try {
      const res = await fetch(`${BASE_URL}/permissions/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      return data?.data || {};
    } catch {
      return {};
    }
  };

  // ── Redirect ───────────────────────────────────────────────
  const handleRedirect = (_user: any) => {
    navigation.replace("StaffDashboard");
  };

  // ── Send / Resend OTP ──────────────────────────────────────
  const handleSendOtp = async () => {
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      await sendOtp(identifier);
    } catch (e) {
      console.log("OTP send error:", e);
      // Proceed to show OTP field even if the call fails (dev/testing tolerance)
    } finally {
      setOtpSent(true);
      startTimer();
      setLoading(false);
    }
  };

  // ── Main login handler ─────────────────────────────────────
  const handleLogin = async () => {
    if (loading) return;
    setLoading(true);
    setError("");

    try {
      // 📱 PHONE – first tap → send OTP, second tap → verify
      if (loginType === "phone") {
        if (!otpSent) {
          await handleSendOtp();
          return; // handleSendOtp manages loading state
        }

        const res = await verifyOtp(identifier, otp);
        const session = res?.data;

        const permissions = await fetchPermissions(session.accessToken);
        await storage.setJSON("permissions", permissions);

        await signIn(session);
        handleRedirect(session.user);
      }

      // 🔐 EMAIL / USERNAME – password login
      else {
        const res = await loginWithPassword(identifier, password);
        const session = res?.data;

        const permissions = await fetchPermissions(session.accessToken);
        await storage.setJSON("permissions", permissions);

        await signIn(session);
        handleRedirect(session.user);
      }
    } catch (e: any) {
      setError(e?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  // ── Derived flags ──────────────────────────────────────────
  const isPasswordLogin = loginType === "email" || loginType === "username";
  const isSuperAdmin =
    loginType === "username" &&
    identifier.trim().toLowerCase() === SUPERADMIN_USERNAME;
  const showResetPassword = isPasswordLogin && !isSuperAdmin;

  // Timer display helper
  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // ── Render ─────────────────────────────────────────────────
  return (
    <AuthLayout>
      <View style={{ gap: 18, width: "100%" }}>
        {/* HEADER */}
        <View style={styles.headerRow}>
          <Text style={styles.heading}>Secure Login</Text>

          {identifier ? (
            <TouchableOpacity onPress={resetFlow}>
              <Text style={styles.link}>Use another</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <Text style={styles.sub}>Enter your credentials to continue</Text>

        <View>
          <Text style={styles.label}>Phone / Email / Username</Text>

          {/* ── Identifier input ── */}
          {loginType === "phone" ? (
            <PhoneInput
              label="Phone Number"
              value={identifier}
              onChange={(val: string) => {
                setIdentifier(val);
                setOtp("");
                setOtpSent(false);
                setTimer(0);
                if (timerRef.current) {
                  clearInterval(timerRef.current);
                  timerRef.current = null;
                }
                detectLoginType(val);
              }}
            />
          ) : (
            <AuthInput
              value={identifier}
              onChangeText={(text: string) => {
                setIdentifier(text);
                setPassword("");
                setOtp("");
                setOtpSent(false);
                detectLoginType(text);
              }}
              placeholder="Enter phone, email or username"
            />
          )}

          {/* ── Password (email / username) ── */}
          {isPasswordLogin && (
            <AuthInput
              value={password}
              onChangeText={setPassword}
              placeholder="Enter password"
              secure
            />
          )}

          {/* ── OTP field + timer + resend ── */}
          {loginType === "phone" && otpSent && (
            <View>
              <AuthInput
                value={otp}
                onChangeText={setOtp}
                placeholder="Enter OTP"
                keyboardType="numeric"
              />

              {/* Timer row */}
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: 6,
                }}
              >
                {timer > 0 ? (
                  <Text style={styles.sub}>
                    Resend OTP in{" "}
                    <Text style={{ fontWeight: "600" }}>
                      {formatTimer(timer)}
                    </Text>
                  </Text>
                ) : (
                  <Text style={styles.sub}>Didn't receive the OTP?</Text>
                )}

                {timer === 0 && (
                  <TouchableOpacity
                    onPress={handleSendOtp}
                    disabled={loading}
                  >
                    <Text style={styles.link}>Resend OTP</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
        </View>

        {/* ── Reset Password link ── */}
        {showResetPassword && (
          <TouchableOpacity
            onPress={() => navigation.navigate("ResetPassword")}
            style={{ alignSelf: "flex-end", marginTop: -8 }}
          >
            <Text style={styles.link}>Reset Password</Text>
          </TouchableOpacity>
        )}

        {/* ── Primary button ── */}
        <AuthButton
          title={
            loginType === "phone"
              ? otpSent
                ? "Verify OTP"
                : "Send OTP"
              : "Login"
          }
          loading={loading}
          onPress={handleLogin}
        />

        {/* ── Error ── */}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    </AuthLayout>
  );
}
