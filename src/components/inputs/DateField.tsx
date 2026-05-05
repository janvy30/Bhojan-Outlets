import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from "react-native";
import { useState, useEffect } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";

export default function DateField({
  label,
  value,
  onChange,
  error,
  required,
  disabled = false,
}: any) {
  const [show, setShow] = useState(false);

  // ✅ SAFE DEFAULT INIT
  useEffect(() => {
    if (!value && !disabled) {
      onChange(new Date().toISOString());
    }
  }, []);

  // ================= WEB =================
  if (Platform.OS === "web") {
    return (
      <View style={styles.container}>
        
        {/* LABEL */}
        <Text style={styles.label}>
          {label}
          {required ? <Text> *</Text> : null}
        </Text>

        {/* INPUT */}
        <input
          type="date"
          value={
            value
              ? new Date(value).toISOString().split("T")[0]
              : ""
          }
          onChange={
            disabled
              ? undefined
              : (e) =>
                  onChange(
                    new Date(e.target.value).toISOString()
                  )
          }
          disabled={disabled}
          style={{
            ...styles.webInput,
            ...(disabled ? { backgroundColor: "#f3f4f6" } : {}),
          }}
        />

        {/* ERROR */}
        {error ? (
          <Text style={styles.error}>{error}</Text>
        ) : null}

      </View>
    );
  }

  // ================= MOBILE =================
  return (
    <View style={styles.container}>
      
      {/* LABEL */}
      <Text style={styles.label}>
        {label}
        {required ? <Text> *</Text> : null}
      </Text>

      {/* INPUT */}
      <Pressable
        style={[
          styles.input,
          disabled ? styles.disabled : null,
        ]}
        onPress={disabled ? undefined : () => setShow(true)}
      >
        <Text>
          {value
            ? new Date(value).toLocaleDateString()
            : "Select date"}
        </Text>
      </Pressable>

      {/* PICKER */}
      {show ? (
        <DateTimePicker
          value={value ? new Date(value) : new Date()}
          mode="date"
          display="default"
          onChange={(_, selectedDate) => {
            setShow(false);

            if (disabled) return;

            if (selectedDate) {
              onChange(selectedDate.toISOString());
            }
          }}
        />
      ) : null}

      {/* ERROR */}
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : null}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 6,
  },

  label: {
    marginBottom: 4,
    fontWeight: "500",
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#fff",
  },

  disabled: {
    backgroundColor: "#f3f4f6",
    opacity: 0.6,
  },

  webInput: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
  },

  error: {
    color: "red",
    marginTop: 4,
  },
});