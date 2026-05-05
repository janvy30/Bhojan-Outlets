import {
  View,
  Text,
  TextInput,
  StyleSheet,
} from "react-native";
import { useEffect, useState } from "react";

export default function MapPicker({
  label,
  required,
  latitude,
  longitude,
  onSelect,
  error,
  disabled,
}: any) {
  const [address, setAddress] = useState("");

  useEffect(() => {
    if (latitude !== undefined && longitude !== undefined) {
      setAddress(`${latitude}, ${longitude}`);
    }
  }, [latitude, longitude]);

  return (
    <View>

      {/* LABEL */}
      <Text style={styles.label}>
        {label}
        {required ? <Text> *</Text> : null}
      </Text>

      {/* INPUT */}
      <TextInput
        placeholder="Enter address manually"
        value={address || ""}   // ✅ FIX: prevent uncontrolled → controlled error
        editable={!disabled}
        onChangeText={(text) => {
          if (disabled) return;

          setAddress(text);

          onSelect({
            address: text,
            city: "",
            state: "",
            pin: "",
            lat: latitude ?? null,
            lng: longitude ?? null,
          });
        }}
        style={[
          styles.input,
          error ? styles.inputError : null,   // ✅ FIX: avoid boolean leak
          { backgroundColor: disabled ? "#E5E7EB" : "#fff" },
        ]}
      />

      {/* ERROR */}
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}

    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 5,
    fontSize: 13,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#fff",
  },

  inputError: {
    borderColor: "red",
  },

  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: 4,
  },
});