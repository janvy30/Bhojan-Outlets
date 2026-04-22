import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
} from "react-native";

import AuthLayout from "../../src/components/AuthLayout";
import AuthInput from "../../src/components/AuthInput";
import AuthButton from "../../src/components/AuthButton";
import PhoneInput from "../../src/components/PhoneInput";
import { authStyles as styles } from "../../src/constants/authStyles";

import * as authService from "../../src/services/authService";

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

      await authService.resetPassword(fullPhone, otp, newPassword);

      Alert.alert("Success", "Password reset successful");
      navigation.replace("Login");
    } catch (err) {
      setError(getErrorMessage(err, "Reset failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <View style={{ width: "100%" }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 12 }}>
        <Text style={styles.heading}>Reset Password</Text>

        <TouchableOpacity
          onPress={() => {
            if (navigation.canGoBack()) navigation.goBack();
            else navigation.replace("Login");
          }}
        >
          <Text style={styles.link}>Back</Text>
        </TouchableOpacity>
      </View>

      {step === "ENTER_PHONE" && (
        <View style={{ marginBottom: 20 }}>
          <PhoneInput
            label="Phone Number"
            value={phone}
           onChange={(val: string) => setPhone(val)}
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
          />

          <AuthButton title="Send OTP" loading={loading} onPress={handleSubmit} />
        </View>
      )}

      {step === "OTP_SENT" && (
        <>
          <Text style={styles.sub}>
            OTP sent to +91******{phone.slice(-4)}
          </Text>

          <AuthInput
            value={otp}
            onChangeText={setOtp}
            placeholder="Enter OTP"
            keyboardType="numeric"
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
          />

          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 }}>
            <Text style={{ fontSize: 12, color: "#666" }}>
              Expires in {formatTime(expiryTimer)}
            </Text>

            <TouchableOpacity disabled={resendTimer > 0} onPress={handleSendOtp}>
              <Text style={styles.link}>
                {resendTimer > 0
                  ? `Resend OTP in ${resendTimer}s`
                  : "Resend OTP"}
              </Text>
            </TouchableOpacity>
          </View>

          <AuthButton title="Verify OTP" loading={loading} onPress={handleSubmit} />
        </>
      )}

      {step === "RESET" && (
        <>
          <AuthInput
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="New Password"
            secure
            returnKeyType="next"
          />

          <AuthInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Confirm Password"
            secure
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
          />

          <AuthButton title="Reset Password" loading={loading} onPress={handleSubmit} />
        </>
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    </AuthLayout>
  );
}
