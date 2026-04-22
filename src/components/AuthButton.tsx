
import React from "react";
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
} from "react-native";
import { authStyles as styles } from "../constants/authStyles";
export default function AuthButton({
  title,
  onPress,
  loading,
  showArrow = true,
}: any) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      disabled={loading}
      style={[styles.button, { backgroundColor: "#2f6fed" }]}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={styles.buttonText}>
          {title} {showArrow ? "→" : ""}
        </Text>
      )}
    </TouchableOpacity>
  );
}