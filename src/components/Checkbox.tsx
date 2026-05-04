import { View, Text, Pressable, StyleSheet } from "react-native";
import { useMemo } from "react";

type Option = {
  label: string;
  value: string;
};

type Props = {
  label: string;
  options: (string | Option)[];
  value: string[] | any;
  onChange: (val: string[]) => void;
  required?: boolean;
  error?: string;
  disabled?: boolean;
};

export default function Checkbox({
  label,
  options = [],
  value = [],
  onChange,
  required,
  error,
  disabled = false,
}: Props) {

  // ✅ Normalize options safely
  const normalizedOptions: Option[] = useMemo(() => {
    return (options || [])
      .map((o) => {
        if (typeof o === "string") {
          return { label: o, value: o };
        }
        if (o && typeof o === "object" && o.label && o.value) {
          return o;
        }
        return null;
      })
      .filter(Boolean) as Option[];
  }, [options]);

  // ✅ Always safe array
  const safeValue: string[] = Array.isArray(value)
    ? value
    : typeof value === "string"
    ? value.split(",").map((v) => v.trim()).filter(Boolean)
    : [];

  const toggleOption = (val: string) => {
    if (disabled) return;

    let updated = [...safeValue];

    if (updated.includes(val)) {
      updated = updated.filter((v) => v !== val);
    } else {
      updated.push(val);
    }

    onChange(updated);
  };

  return (
    <View style={styles.wrapper}>

      {/* LABEL */}
      <Text style={styles.label}>
        {label}
        {required ? <Text> *</Text> : null}
      </Text>

      {/* OPTIONS */}
      <View
        style={[
          styles.input,
          error ? styles.inputError : null,     
          disabled ? styles.disabled : null,
        ]}
      >
        {normalizedOptions.map((opt) => {
          const selected = safeValue.includes(opt.value);

          return (
            <Pressable
              key={String(opt.value)}              
              onPress={() => toggleOption(opt.value)}
              style={styles.optionRow}
            >
              {/* BOX */}
              <View
                style={[
                  styles.checkbox,
                  selected ? styles.checkboxSelected : null,
                ]}
              >
                {selected ? (
                  <Text style={styles.tick}>✓</Text>
                ) : null}
              </View>

              {/* TEXT */}
              <Text style={styles.optionText}>
                {String(opt.label)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* ERROR */}
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}

    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 2,
  },

  label: {
    fontSize: 12,
    marginBottom: 2,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: "#fff",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    minHeight: 38,
  },

  inputError: {
    borderColor: "red",
  },

  disabled: {
    backgroundColor: "#f3f4f6",
    opacity: 0.6,
  },

  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 12,
    marginBottom: 4,
  },

  checkbox: {
    width: 16,
    height: 16,
    borderWidth: 1,
    borderColor: "#999",
    borderRadius: 3,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 6,
  },

  checkboxSelected: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },

  tick: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },

  optionText: {
    fontSize: 12,
  },

  errorText: {
    color: "red",
    fontSize: 11,
    marginTop: 2,
  },
});