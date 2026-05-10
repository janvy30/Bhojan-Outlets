import React, { useEffect, useMemo, useState } from "react";

import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ScrollView,
  ActivityIndicator
} from "react-native";

import AsyncStorage
from "@react-native-async-storage/async-storage";

import api from "../../services/api";

import {
  sendPhoneOtpVerification,
  verifyPhoneOtp,
  sendEmailOtpVerification,
  verifyEmailOtp
} from "../../services/authService";

type Props = {
  visible: boolean;
};

export default function ForceOnboardingModal({
  visible
}: Props) {

  const [loading, setLoading] =
    useState(false);

  const [phoneVerified, setPhoneVerified] =
    useState(false);

  const [emailVerified, setEmailVerified] =
    useState(false);

  const [passwordChanged, setPasswordChanged] =
    useState(false);

  const [phoneOtpSent, setPhoneOtpSent] =
    useState(false);

  const [emailOtpSent, setEmailOtpSent] =
    useState(false);

  const [
    currentPasswordVerified,
    setCurrentPasswordVerified
  ] = useState(false);

  const [phone, setPhone] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [phoneOtp, setPhoneOtp] =
    useState("");

  const [emailOtp, setEmailOtp] =
    useState("");

  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  useEffect(() => {

    loadOnboarding();

  }, []);

  const loadOnboarding = async () => {

    try {

      const raw =
        await AsyncStorage.getItem(
          "onboarding"
        );

      const onboarding =
        raw ? JSON.parse(raw) : null;

      if (!onboarding) return;

      setPhoneVerified(
        !onboarding.requires_phone_verification
      );

      setEmailVerified(
        !onboarding.requires_email_verification
      );

      setPasswordChanged(
        !onboarding.requires_password_change
      );

    } catch (err) {

      console.log(
        "LOAD ONBOARDING ERROR:",
        err
      );

    }

  };

  const passwordValidation =
    useMemo(() => {

      const minLength =
        newPassword.length >= 12;

      const upperCase =
        /[A-Z]/.test(newPassword);

      const lowerCase =
        /[a-z]/.test(newPassword);

      const number =
        /\d/.test(newPassword);

      const special =
        /[^A-Za-z0-9]/.test(newPassword);

      return {
        valid:
          minLength &&
          upperCase &&
          lowerCase &&
          number &&
          special,

        minLength,
        upperCase,
        lowerCase,
        number,
        special
      };

    }, [newPassword]);

  const updateOnboarding =
    async (updates: any) => {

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

      const completed =

        !updated.requires_password_change &&
        !updated.requires_phone_verification &&
        !updated.requires_email_verification;

      updated.onboarding_completed =
        completed;

      await AsyncStorage.setItem(
        "onboarding",
        JSON.stringify(updated)
      );

      if (completed) {

        Alert.alert(
          "Success",
          "Account setup completed"
        );

      }

    };

  /**
   * PHONE OTP
   */

  const handleSendPhoneOtp =
    async () => {

      try {

        if (!phone.trim()) {

          return Alert.alert(
            "Error",
            "Enter phone number"
          );

        }

        setLoading(true);

        await sendPhoneOtpVerification();

        setPhoneOtpSent(true);

        Alert.alert(
          "Success",
          "OTP generated. Check backend console."
        );

      } catch (err: any) {

        Alert.alert(
          "Error",
          err.message
        );

      } finally {

        setLoading(false);

      }

    };

  const handleVerifyPhone =
    async () => {

      try {

        if (!phoneOtp.trim()) {

          return Alert.alert(
            "Error",
            "Enter phone OTP"
          );

        }

        setLoading(true);

        await verifyPhoneOtp(
          phoneOtp.trim()
        );

        setPhoneVerified(true);

        await updateOnboarding({
          requires_phone_verification: false
        });

        Alert.alert(
          "Success",
          "Phone verified"
        );

      } catch (err: any) {

        Alert.alert(
          "Error",
          err.message
        );

      } finally {

        setLoading(false);

      }

    };

  /**
   * EMAIL OTP
   */

  const handleSendEmailOtp =
    async () => {

      try {

        if (!email.trim()) {

          return Alert.alert(
            "Error",
            "Enter email"
          );

        }

        setLoading(true);

        await sendEmailOtpVerification();

        setEmailOtpSent(true);

        Alert.alert(
          "Success",
          "OTP generated. Check backend console."
        );

      } catch (err: any) {

        Alert.alert(
          "Error",
          err.message
        );

      } finally {

        setLoading(false);

      }

    };

  const handleVerifyEmail =
    async () => {

      try {

        if (!emailOtp.trim()) {

          return Alert.alert(
            "Error",
            "Enter email OTP"
          );

        }

        setLoading(true);

        await verifyEmailOtp(
          emailOtp.trim()
        );

        setEmailVerified(true);

        await updateOnboarding({
          requires_email_verification: false
        });

        Alert.alert(
          "Success",
          "Email verified"
        );

      } catch (err: any) {

        Alert.alert(
          "Error",
          err.message
        );

      } finally {

        setLoading(false);

      }

    };

  /**
   * VERIFY CURRENT PASSWORD
   */

  const handleVerifyCurrentPassword =
    async () => {

      try {

        if (!currentPassword) {

          return Alert.alert(
            "Error",
            "Enter current password"
          );

        }

        setLoading(true);

        await api.post(
          "/users/verify-current-password",
          {
            currentPassword
          }
        );

        setCurrentPasswordVerified(true);

        Alert.alert(
          "Success",
          "Current password verified"
        );

      } catch (err: any) {

        Alert.alert(
          "Error",
          err?.response?.data?.message ||
          err.message
        );

      } finally {

        setLoading(false);

      }

    };

  /**
   * CHANGE PASSWORD
   */

  const handleChangePassword =
    async () => {

      try {

        if (
          !newPassword ||
          !confirmPassword
        ) {

          return Alert.alert(
            "Error",
            "All password fields required"
          );

        }

        if (
          newPassword !== confirmPassword
        ) {

          return Alert.alert(
            "Error",
            "Passwords do not match"
          );

        }

        if (!passwordValidation.valid) {

          return Alert.alert(
            "Error",
            "Password does not meet security requirements"
          );

        }

        setLoading(true);

        await api.post(
          "/users/change-password",
          {
            oldPassword: currentPassword,
            newPassword
          }
        );

        setPasswordChanged(true);

        await updateOnboarding({
          requires_password_change: false
        });

        Alert.alert(
          "Success",
          "Password changed successfully"
        );

      } catch (err: any) {

        Alert.alert(
          "Error",
          err?.response?.data?.message ||
          err.message
        );

      } finally {

        setLoading(false);

      }

    };

  const onboardingCompleted =

    phoneVerified &&
    emailVerified &&
    passwordChanged;

  return (

    <Modal
      visible={
        visible &&
        !onboardingCompleted
      }
      transparent
      animationType="fade"
    >

      <View style={styles.overlay}>

        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center"
          }}
        >

          <View style={styles.card}>

            <Text style={styles.title}>
              Complete Account Setup
            </Text>

            <Text style={styles.subtitle}>
              Verification is required before using the application.
            </Text>

            {/* PHONE */}

            <View style={styles.section}>

              <Text style={styles.sectionTitle}>
                {phoneVerified ? "✓" : "○"} Phone Verification
              </Text>

              {!phoneVerified && (
                <>

                  <TextInput
                    style={styles.input}
                    placeholder="Enter Phone Number"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                  />

                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={handleSendPhoneOtp}
                  >
                    <Text style={styles.actionButtonText}>
                      Send OTP
                    </Text>
                  </TouchableOpacity>

                  <TextInput
                    style={styles.input}
                    placeholder="Enter Phone OTP"
                    value={phoneOtp}
                    onChangeText={setPhoneOtp}
                    keyboardType="number-pad"
                  />

                  <TouchableOpacity
                    style={[
                      styles.verifyButton,
                      !phoneOtpSent &&
                      styles.disabledButton
                    ]}
                    disabled={!phoneOtpSent}
                    onPress={handleVerifyPhone}
                  >
                    <Text style={styles.verifyText}>
                      Verify Phone
                    </Text>
                  </TouchableOpacity>

                </>
              )}

            </View>

            {/* EMAIL */}

            <View style={styles.section}>

              <Text style={styles.sectionTitle}>
                {emailVerified ? "✓" : "○"} Email Verification
              </Text>

              {!emailVerified && (
                <>

                  <TextInput
                    style={styles.input}
                    placeholder="Enter Email"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />

                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={handleSendEmailOtp}
                  >
                    <Text style={styles.actionButtonText}>
                      Send OTP
                    </Text>
                  </TouchableOpacity>

                  <TextInput
                    style={styles.input}
                    placeholder="Enter Email OTP"
                    value={emailOtp}
                    onChangeText={setEmailOtp}
                    keyboardType="number-pad"
                  />

                  <TouchableOpacity
                    style={[
                      styles.verifyButton,
                      !emailOtpSent &&
                      styles.disabledButton
                    ]}
                    disabled={!emailOtpSent}
                    onPress={handleVerifyEmail}
                  >
                    <Text style={styles.verifyText}>
                      Verify Email
                    </Text>
                  </TouchableOpacity>

                </>
              )}

            </View>

            {/* PASSWORD */}

            <View style={styles.section}>

              <Text style={styles.sectionTitle}>
                {passwordChanged ? "✓" : "○"} Change Password
              </Text>

              {!passwordChanged && (
                <>

                  <TextInput
                    style={styles.input}
                    placeholder="Current Password"
                    secureTextEntry
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                  />

                  <TouchableOpacity
                    style={styles.verifyButton}
                    onPress={
                      handleVerifyCurrentPassword
                    }
                  >
                    <Text style={styles.verifyText}>
                      Verify Current Password
                    </Text>
                  </TouchableOpacity>

                  {currentPasswordVerified && (
                    <>

                      <TextInput
                        style={styles.input}
                        placeholder="New Password"
                        secureTextEntry
                        value={newPassword}
                        onChangeText={setNewPassword}
                      />

                      <TextInput
                        style={styles.input}
                        placeholder="Confirm Password"
                        secureTextEntry
                        value={confirmPassword}
                        onChangeText={
                          setConfirmPassword
                        }
                      />

                      <View style={styles.validationBox}>

                        <Text>
                          {passwordValidation.minLength ? "✓" : "○"} Minimum 12 characters
                        </Text>

                        <Text>
                          {passwordValidation.upperCase ? "✓" : "○"} Uppercase letter
                        </Text>

                        <Text>
                          {passwordValidation.lowerCase ? "✓" : "○"} Lowercase letter
                        </Text>

                        <Text>
                          {passwordValidation.number ? "✓" : "○"} Number
                        </Text>

                        <Text>
                          {passwordValidation.special ? "✓" : "○"} Special character
                        </Text>

                      </View>

                      <TouchableOpacity
                        style={styles.verifyButton}
                        onPress={handleChangePassword}
                      >
                        <Text style={styles.verifyText}>
                          Change Password
                        </Text>
                      </TouchableOpacity>

                    </>
                  )}

                </>
              )}

            </View>

            {loading && (
              <ActivityIndicator
                size="large"
                style={{ marginTop: 20 }}
              />
            )}

          </View>

        </ScrollView>

      </View>

    </Modal>

  );

}

const styles = StyleSheet.create({

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    padding: 24
  },

  card: {
    width: 500,
    maxWidth: "100%",
    alignSelf: "center",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 12
  },

  subtitle: {
    textAlign: "center",
    color: "#666",
    marginBottom: 24
  },

  section: {
    marginBottom: 28
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 14,
    marginBottom: 12
  },

  actionButton: {
    backgroundColor: "#111",
    padding: 14,
    borderRadius: 10,
    marginBottom: 12
  },

  actionButtonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "700"
  },

  verifyButton: {
    backgroundColor: "#1E88E5",
    padding: 14,
    borderRadius: 10,
    marginTop: 4
  },

  disabledButton: {
    opacity: 0.5
  },

  verifyText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "700"
  },

  validationBox: {
    marginBottom: 12,
    gap: 4
  }

});