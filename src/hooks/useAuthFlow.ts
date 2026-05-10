import { useState } from "react";
import {
  loginWithPassword,
  sendOtp,
  verifyOtp,
} from "../services/authService";

import {
  saveTokens,
  storage
} from "../utils/storage";
import { useAuth } from "../context/AuthContext";
import { setApiToken } from "../services/api";

type Step = "INPUT" | "PASSWORD" | "OTP";

export const useAuthFlow = () => {
  const [step, setStep] = useState<Step>("INPUT");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [phoneForOtp, setPhoneForOtp] = useState("");  

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");

  const { setAuthToken } = useAuth();

  /**
   * ============================================================
   * 🔹 COMMON SUCCESS HANDLER (REUSABLE)
   * ============================================================
   */
  const handleAuthSuccess = async (data: any) => {

  const payload =
    data?.data || data;

  const accessToken =
    payload.accessToken;

  const refreshToken =
    payload.refreshToken;

  const onboarding =
    payload?.onboarding || {};

  const onboardingRequired =

    onboarding.requires_password_change ||
    onboarding.requires_phone_verification ||
    onboarding.requires_email_verification;

  console.log(
    "ONBOARDING REQUIRED:",
    onboardingRequired
  );

  // SAVE TEMP TOKENS
  await saveTokens(
    accessToken,
    refreshToken
  );

  // SAVE ONBOARDING
  await storage.setJSON(
    "onboarding",
    onboarding
  );

  // IMPORTANT:
  // DO NOT AUTHENTICATE YET
  if (onboardingRequired) {

    return {
      success: true,
      requiresOnboarding: true,
      onboarding
    };

  }

  // NORMAL LOGIN
  setApiToken(accessToken);

  await setAuthToken(accessToken);

  return {
    success: true,
    data
  };

};


  /**
   * ============================================================
   * 🔹 RESET FLOW
   * ============================================================
   */
  const resetFlow = () => {
    setStep("INPUT");
    setIdentifier("");
    setPassword("");
    setOtp("");
    setError("");
  };

  /**
   * ============================================================
   * 🔹 CONTINUE (OTP SEND)
   * ============================================================
   */
  const handleContinue = async (value: string) => {
    
    setError("");

    try {
      setLoading(true);

      await sendOtp(value);
      setPhoneForOtp(value);
      setPhoneForOtp(value);
      setStep("OTP");

    } catch (err: any) {
      const msg =
        err?.response?.data?.message || err.message || "Failed to send OTP";

      console.log("❌ SEND OTP ERROR:", msg);
      setError(msg);
      return null;

    } finally {
      setLoading(false);
    }
  };

  /**
   * ============================================================
   * 🔹 PASSWORD LOGIN
   * ============================================================
   */
  const handlePasswordLogin = async () => {
    try {
      await storage.remove("onboarding");
      setLoading(true);
      setError("");

      const res = await loginWithPassword(identifier, password);

      if (!res?.success) {
        throw new Error(res?.message || "Login failed");
      }

      switch (res.flow) {
        case "LOGIN_SUCCESS":
          return await handleAuthSuccess(res.data);

        //case "PASSWORD_EXPIRED":  comment for priority
          //setError("Password expired. Please reset.");  comment for priority
          //return null;  comment for priority
        
        case "PASSWORD_EXPIRED":
          //   TEMP BYPASS ALL RESTRICTIONS
        return await handleAuthSuccess(res.data);

        //case "VERIFICATION_REQUIRED":  comment for priority
          //setError("Verification required.");  comment for priority
          //return null;  comment for priority

        case "VERIFICATION_REQUIRED":
          //   TEMP BYPASS ALL RESTRICTIONS
        return await handleAuthSuccess(res.data);

        //case "FORCE_PASSWORD_CHANGE": comment for priority 
          //setError("Please change your password."); comment for priority
          //return null;  comment for priority

        case "FORCE_PASSWORD_CHANGE":
          //   TEMP BYPASS
          return await handleAuthSuccess(res.data);

        default:
          throw new Error("Unknown login flow");
      }

    } catch (err: any) {
      const msg =
        err?.response?.data?.message || err.message || "Login failed";

      console.log("❌ LOGIN ERROR:", msg);
      setError(msg);
      return null;

    } finally {
      setLoading(false);
    }
  };

  /**
   * ============================================================
   * 🔹 OTP LOGIN
   * ============================================================
   */
  const handleOtpLogin = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await verifyOtp(phoneForOtp, otp);

      if (!res?.success) {
        throw new Error(res?.message || "OTP failed");
      }

      switch (res.flow) {
        case "LOGIN_SUCCESS":
          return await handleAuthSuccess(res.data);

        case "PASSWORD_EXPIRED":
          setError("Password expired. Please reset.");
          return null;

        case "VERIFICATION_REQUIRED":
          setError("Verification required.");
          return null;

        default:
          throw new Error("Unknown OTP flow");
      }

    } catch (err: any) {
      const msg =
        err?.response?.data?.message || err.message || "OTP failed";

      console.log("❌ OTP ERROR:", msg);
      setError(msg);
      return null;

    } finally {
      setLoading(false);
    }
  };

  /**
   * ============================================================
   * RETURN
   * ============================================================
   */
  return {
    step,
    loading,
    error,

    identifier,
    setIdentifier,

    password,
    setPassword,

    otp,
    setOtp,

    handleContinue,
    handlePasswordLogin,
    handleOtpLogin,

    resetFlow,
  };
};