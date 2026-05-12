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

  // FORMAT → DD-MMM-YYYY
  const formatDate = (date: string) => {
    const d = new Date(date);

    const day = String(d.getDate()).padStart(2, "0");

    const month = d.toLocaleString("en-US", {
      month: "short",
    });

    const year = d.getFullYear();

    return `${day}-${month}-${year}`;
  };

  // SAFE DEFAULT INIT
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

      {/* DATE WRAPPER */}
      <View style={{ position: "relative" }}>

        {/* REAL PICKER */}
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
              : (e) => {

                  const raw = e.target.value;

                  const parsed = new Date(raw);

                  if (isNaN(parsed.getTime())) {
                    return;
                  }

                  onChange(parsed.toISOString());
                }
          }
          disabled={disabled}
          style={{
            width: "100%",
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #ccc",
            backgroundColor: disabled ? "#f3f4f6" : "#fff",
            fontSize: "16px",
            color: "transparent",
            caretColor: "transparent",
          }}
        />

        {/* FORMATTED OVERLAY */}
        <Text
          pointerEvents="none"
          style={{
            position: "absolute",
            left: 12,
            top: 13,
            color: "#111",
            fontSize: 16,
          }}
        >
          {value
            ? formatDate(value)
            : "Select date"}
        </Text>

      </View>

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
            ? formatDate(value)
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
    minHeight: 48,
    justifyContent: "center",
  },

  disabled: {
    backgroundColor: "#f3f4f6",
    opacity: 0.6,
  },

  error: {
    color: "red",
    marginTop: 4,
  },
});