import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
} from "react-native";
import Svg, { Path, Circle, Rect } from "react-native-svg";

// ─── Layout & shared styles ───────────────────────────────────────────────────
import AuthLayout from "../../src/components/AuthLayout";
import AuthButton from "../../src/components/AuthButton";
import PhoneInput from "../../src/components/PhoneInput";
// NOTE: AuthInput is intentionally NOT imported here.
// All text fields are handled by the local IconInput component below,
// which has its own single eye-toggle and left icon. Importing AuthInput
// alongside IconInput was the cause of the double-eye-icon bug.
import { authStyles as styles } from "../../src/constants/authStyles";

import BASE_URL from "../../src/config/api";
import { useAuth } from "../../src/context/AuthContext";
import { storage } from "../../src/utils/storage";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  loginWithPassword,
  sendOtp,
  verifyOtp,
} from "../../src/services/authService";

const OTP_TIMER_SECONDS = 180;
const SUPERADMIN_USERNAME = "venky";

// ─────────────────────────────────────────────────────────────────────────────
// SVG ICON COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

const PhoneIcon = ({ size = 18, color = "#9ca3af" }: any) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24
         11.5 11.5 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1
         1 0 011-1h3.5a1 1 0 011 1 11.5 11.5 0 00.57 3.6 1 1 0 01-.25
         1.01l-2.2 2.18z"
      fill={color}
    />
  </Svg>
);

const EmailIcon = ({ size = 18, color = "#9ca3af" }: any) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M22 6l-10 7L2 6"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const UserIcon = ({ size = 18, color = "#9ca3af" }: any) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth="2" />
    <Path
      d="M4 20c0-4 3.6-7 8-7s8 3 8 7"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
  </Svg>
);

const LockIcon = ({ size = 18, color = "#9ca3af" }: any) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="5" y="11" width="14" height="10" rx="2" stroke={color} strokeWidth="2" />
    <Path
      d="M8 11V7a4 4 0 018 0v4"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <Circle cx="12" cy="16" r="1.5" fill={color} />
  </Svg>
);

const OtpIcon = ({ size = 18, color = "#9ca3af" }: any) => (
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

// Eye icon — open (password hidden)
const EyeIcon = ({ size = 18, color = "#9ca3af" }: any) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2" />
  </Svg>
);

// Eye-off icon — slashed (password visible)
const EyeOffIcon = ({ size = 18, color = "#9ca3af" }: any) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8
         a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4
         c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07
         a3 3 0 11-4.24-4.24"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M1 1l22 22"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ShieldIcon = ({ size = 22, color = "#2f6fed" }: any) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 2L4 5v6c0 5.25 3.5 10.15 8 11.35C16.5 21.15 20 16.25 20 11V5l-8-3z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M9 12l2 2 4-4"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// ─────────────────────────────────────────────────────────────────────────────
// ICON INPUT
//
// A self-contained TextInput with:
//   • Left SVG icon (tinted on focus)
//   • Right eye-toggle button ONLY when `secure` is true
//
// This component renders exactly ONE eye icon. It does not use AuthInput
// internally, so there is no risk of a second eye icon appearing.
// ─────────────────────────────────────────────────────────────────────────────

type IconInputProps = {
  icon: React.ReactElement;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  secure?: boolean;
  keyboardType?: any;
  returnKeyType?: any;
  onSubmitEditing?: () => void;
  focusedColor?: string;
};

const IconInput = ({
  icon,
  value,
  onChangeText,
  placeholder,
  secure = false,
  keyboardType = "default",
  returnKeyType,
  onSubmitEditing,
  focusedColor = "#2f6fed",
}: IconInputProps) => {
  // Track focus for border/icon color change
  const [focused, setFocused] = useState(false);
  // Track password visibility — only used when secure=true
  const [passwordVisible, setPasswordVisible] = useState(false);

  const iconColor   = focused ? focusedColor : "#9ca3af";
  const borderColor = focused ? focusedColor : "#e5e7eb";

  // Apply live color to whatever icon the parent passed in
  const tintedIcon = React.cloneElement(icon, { color: iconColor } as any);

  return (
    <View style={[iconInputStyles.wrapper, { borderColor }]}>

      {/* ── Left field icon ── */}
      <View style={iconInputStyles.leftSlot}>{tintedIcon}</View>

      {/* ── Text / password input ── */}
        <TextInput
            style={iconInputStyles.field}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor="#c0ccd8"
            secureTextEntry={secure && !passwordVisible}
            keyboardType={keyboardType}
            returnKeyType={returnKeyType}
            onSubmitEditing={onSubmitEditing}
            blurOnSubmit={false}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            autoCapitalize="none"
            autoCorrect={false}
            textContentType={secure ? "password" : "none"}
          />

      {/* ── Right eye-toggle — rendered ONLY for secure fields ── */}
      {secure && (
        <TouchableOpacity
          onPress={() => setPasswordVisible((prev) => !prev)}
          style={iconInputStyles.rightSlot}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          activeOpacity={0.6}
        >
          {passwordVisible
            ? <EyeOffIcon color={iconColor} size={18} />
            : <EyeIcon    color={iconColor} size={18} />
          }
        </TouchableOpacity>
      )}

    </View>
  );
};

const iconInputStyles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 12,
    backgroundColor: "#f9fafb",
    paddingHorizontal: 14,
    marginBottom: 12,
    height: 52,
  },
  leftSlot: {
    width: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  field: {
    flex: 1,
    fontSize: 15,
    color: "#111827",
    height: "100%",
    // Prevent iOS from adding its own clear button which can look like a 2nd icon
    clearButtonMode: "never",
  },
  rightSlot: {
    width: 24,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Helper — pick left icon based on what the user is typing
// ─────────────────────────────────────────────────────────────────────────────

const getIdentifierIcon = (loginType: string | null): React.ReactElement => {
  if (loginType === "phone")    return <PhoneIcon />;
  if (loginType === "email")    return <EmailIcon />;
  if (loginType === "username") return <UserIcon />;
  return <UserIcon />;   // default before type is detected
};

// ─────────────────────────────────────────────────────────────────────────────
// LOGIN SCREEN
// ─────────────────────────────────────────────────────────────────────────────

export default function LoginScreen({ navigation }: any) {
  const { signIn } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password,   setPassword]   = useState("");
  const [otp,        setOtp]        = useState("");

  const [loginType, setLoginType] = useState<
    "phone" | "email" | "username" | null
  >(null);

  const [otpSent,  setOtpSent]  = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  // ── OTP countdown timer ────────────────────────────────────
  const [timer, setTimer] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startTimer = () => {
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

  useEffect(() => {
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  // ── Detect type from what the user types ───────────────────
  const detectLoginType = (value: string) => {
    if (!value) { setLoginType(null); return; }
    const stripped = value.startsWith("+") ? value.slice(1) : value;
    if (/^\d+$/.test(stripped)) { setLoginType("phone");    return; }
    if (value.includes("@"))    { setLoginType("email");    return; }
    setLoginType("username");
  };

  // ── Reset back to blank state ──────────────────────────────
  const resetFlow = () => {
    setIdentifier(""); setPassword(""); setOtp("");
    setOtpSent(false); setLoginType(null); setError(""); setTimer(0);
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  };

  // ── Fetch role permissions after login ────────────────────
  const fetchPermissions = async (token: string) => {
    try {
      const res = await fetch(`${BASE_URL}/permissions/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      return data?.data || {};
    } catch { return {}; }
  };

  // ── Send / Resend OTP ─────────────────────────────────────
  const handleSendOtp = async () => {

    if (loading) return;

    setLoading(true);
    setError("");

    try {

      await sendOtp(identifier);

      // ONLY SUCCESS SHOULD REACH HERE
      setOtpSent(true);

      startTimer();

    } catch (e: any) {

      console.log("OTP send error:", e);

      // RESET OTP FLOW
      setOtpSent(false);

      setOtp("");

      setError(
        e?.message ||
        "Failed to send OTP"
      );

    } finally {

      setLoading(false);

    }
  };

  // ── Primary submit handler ────────────────────────────────
  const handleLogin = async () => {
    if (loading) return;
    setLoading(true); setError("");

    try {
      if (loginType === "phone") {
        if (!otpSent) { await handleSendOtp(); return; }
        const res     = await verifyOtp(identifier, otp);

        const session = res?.data;

        const onboarding =
          session?.data?.onboarding ||
          session?.onboarding;

        console.log(
          "SAVING ONBOARDING:",
          onboarding
        );

        if (onboarding) {

          await AsyncStorage.setItem(
            "onboarding",
            JSON.stringify(onboarding)
          );

        }

        const perms =
          await fetchPermissions(
            session.accessToken
          );

        await storage.setJSON(
          "permissions",
          perms
        );

        await signIn(session);

      } else {
        const res     = await loginWithPassword(identifier, password);

        const session = res?.data;

        const onboarding =
          session?.data?.onboarding ||
          session?.onboarding;

        console.log(
          "SAVING ONBOARDING:",
          onboarding
        );

        if (onboarding) {

          await AsyncStorage.setItem(
            "onboarding",
            JSON.stringify(onboarding)
          );

        }

        const perms =
          await fetchPermissions(
            session.accessToken
          );

        await storage.setJSON(
          "permissions",
          perms
        );

        await signIn(session);
      }
    } catch (e: any) {
      setError(e?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  // ── Derived UI flags ───────────────────────────────────────
  const isPasswordLogin  = loginType === "email" || loginType === "username";
  const isSuperAdmin     = loginType === "username" &&
                           identifier.trim().toLowerCase() === SUPERADMIN_USERNAME;
  const showResetPassword = isPasswordLogin && !isSuperAdmin;

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // ── Render ────────────────────────────────────────────────
  return (
    <AuthLayout>
      <View style={{ gap: 18, width: "100%" }}>

        {/* ── Header ── */}
        <View style={styles.headerRow}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <ShieldIcon />
            <Text style={styles.heading}>Secure Login</Text>
          </View>
          {identifier ? (
            <TouchableOpacity onPress={resetFlow}>
              <Text style={styles.link}>Use another</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <Text style={styles.sub}>Enter your credentials to continue</Text>

        <View>
          {/* Label */}
          <Text style={[styles.label, { marginBottom: 6 }]}>
            Phone / Email / Username
          </Text>

          {/* ── Identifier field ──
              Phone  → your existing PhoneInput (country picker etc.)
              Others → IconInput with dynamic left icon
          */}
          {loginType === "phone" ? (
            <PhoneInput
              label="Phone Number"
              value={identifier}
              onChange={(val: string) => {
                setIdentifier(val);
                setOtp(""); setOtpSent(false); setTimer(0);
                if (timerRef.current) {
                  clearInterval(timerRef.current);
                  timerRef.current = null;
                }
                detectLoginType(val);
              }}
            />
          ) : (
            <IconInput
              icon={getIdentifierIcon(loginType)}
              value={identifier}
              onChangeText={(text) => {
                setIdentifier(text);
                setPassword(""); setOtp(""); setOtpSent(false);
                detectLoginType(text);
              }}
              placeholder="Enter phone, email or username"
            />
          )}

          {/* ── Password field ──
              Uses IconInput with secure=true → shows exactly ONE eye icon on the right.
              AuthInput is NOT used here, so no second eye icon can appear.
          */}
          {isPasswordLogin && (
            <>
              <Text style={[styles.label, { marginBottom: 6, marginTop: 2 }]}>
                Password
              </Text>
              <IconInput
                icon={<LockIcon />}
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                secure={true}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />
            </>
          )}

          {/* ── OTP field ── */}
          {loginType === "phone" && otpSent && (
            <View>
              <Text style={[styles.label, { marginBottom: 6, marginTop: 2 }]}>
                One-Time Password
              </Text>
              <IconInput
                icon={<OtpIcon />}
                value={otp}
                onChangeText={setOtp}
                placeholder="Enter 6-digit OTP"
                keyboardType="numeric"
                focusedColor="#16a34a"
              />

              {/* Timer / resend */}
              <View style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: -4,
                marginBottom: 4,
              }}>
                {timer > 0 ? (
                  <Text style={styles.sub}>
                    Resend in{" "}
                    <Text style={{ fontWeight: "600" }}>{formatTimer(timer)}</Text>
                  </Text>
                ) : (
                  <Text style={styles.sub}>Didn't receive the OTP?</Text>
                )}

                {timer === 0 && (
                  <TouchableOpacity onPress={handleSendOtp} disabled={loading}>
                    <Text style={styles.link}>Resend OTP</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
        </View>

        {/* ── Forgot password ── */}
        {showResetPassword && (
          <TouchableOpacity
            onPress={() => navigation.navigate("ResetPassword")}
            style={{ alignSelf: "flex-end", marginTop: -8 }}
          >
            <Text style={styles.link}>Forgot Password?</Text>
          </TouchableOpacity>
        )}

        {/* ── Submit button ── */}
        <AuthButton
          title={
            loginType === "phone"
              ? otpSent ? "Verify OTP" : "Send OTP"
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