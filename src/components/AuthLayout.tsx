import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "../ui/LinearGradient";
import { authStyles as styles } from "../constants/authStyles";

export default function AuthLayout({ children }: any) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isDesktop = Platform.OS === "web" && width > 900;

  if (isDesktop) {
    return (
      <KeyboardAvoidingView style={styles.keyboardContainer}>
        <ScrollView
          style={styles.authScroll}
          contentContainerStyle={[
            styles.container,
            {
              minHeight: height,
              paddingTop: Math.max(insets.top, 24),
              paddingBottom: Math.max(insets.bottom, 24),
            },
          ]}
          contentInsetAdjustmentBehavior="always"
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={[
              styles.card,
              styles.responsiveCard,
              styles.desktopCard,
            ]}
          >
            <LinearGradient
              colors={["#2f6fed", "#1a4db6"]}
              style={styles.leftPanelEnhanced}
            >
              <Text style={styles.brand}>BBS</Text>
              <Text style={styles.title}>
                Bojhan{"\n"}Billing System
              </Text>
              <Text style={styles.tagline}>Smart. Secure. Scalable.</Text>
            </LinearGradient>

            <View style={[styles.rightPanel, styles.responsiveRightPanel]}>
              {children}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View
        style={[
          styles.container,
          styles.mobileScreen,
          {
            minHeight: height,
            paddingTop: Math.max(insets.top, 20),
            paddingBottom: Math.max(insets.bottom, 20),
          },
        ]}
      >
        <View style={[styles.card, styles.mobileCard]}>
          <ScrollView
            style={styles.mobileFormScroll}
            contentContainerStyle={styles.mobileFormContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.rightPanel, styles.mobileRightPanel]}>
              {children}
            </View>
          </ScrollView>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
