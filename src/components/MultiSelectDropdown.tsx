// components/MultiSelectDropdown.tsx
import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  Pressable,
} from "react-native";

interface Props {
  label: string;
  options: string[];
  value: string[];           // array of selected values
  onChange: (selected: string[]) => void;
  error?: string;
  disabled?: boolean; 
}

export default function MultiSelectDropdown({
  label,
  options,
  value = [],
  onChange,
  error,
  disabled = false, 
}: Props) {
  const [open, setOpen] = useState(false);

  const toggleOption = (option: string) => {
    const normalized = option.toLowerCase();
    if (value.includes(normalized)) {
      onChange(value.filter((v) => v !== normalized));
    } else {
      onChange([...value, normalized]);
    }
  };

  const displayText =
    value.length > 0
      ? value.map((v) => v.charAt(0).toUpperCase() + v.slice(1)).join(", ")
      : "Select option";

  return (
    <View style={styles.container}>
      {/* Label */}
      <Text style={styles.label}>
        {label}
      </Text>

      {/* Trigger */}
      <TouchableOpacity
  style={[
    styles.trigger,
    error ? styles.triggerError : null,
    disabled && { backgroundColor: "#f3f4f6", opacity: 0.6 }, // 👈 visual
  ]}
  onPress={disabled ? undefined : () => setOpen(true)}   // 👈 block
  activeOpacity={disabled ? 1 : 0.8}
>
        <Text
          style={[
            styles.triggerText,
            value.length === 0 && styles.placeholderText,
          ]}
          numberOfLines={1}
        >
          {displayText}
        </Text>
        <Text style={styles.arrow}>▼</Text>
      </TouchableOpacity>

      {/* Error */}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {/* Dropdown Modal */}
      <Modal
        visible={disabled ? false : open} 
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <View style={styles.dropdown}>
            <Text style={styles.dropdownLabel}>{label}</Text>
            <FlatList
              data={options}
              keyExtractor={(item) => item}
              renderItem={({ item }) => {
                const normalized = item.toLowerCase();
                const selected = value.includes(normalized);
                return (
                  <TouchableOpacity
                    style={styles.option}
                    onPress={() => {
                      if (disabled) return;   // 👈 IMPORTANT
                      toggleOption(item);
                    }}
                    activeOpacity={0.7}
                  >
                    {/* Checkbox */}
                    <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
                      {selected && <Text style={styles.checkmark}>✓</Text>}
                    </View>
                    <Text style={styles.optionText}>{item}</Text>
                  </TouchableOpacity>
                );
              }}
            />
            {/* Done button */}
           <TouchableOpacity
            style={[
              styles.doneBtn,
              disabled && { opacity: 0.6 },
            ]}
            onPress={disabled ? undefined : () => setOpen(false)}
          >
              <Text style={styles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  label: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 4,
  },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
    minHeight: 42,
  },
  triggerError: {
    borderColor: "#EF4444",
  },
  triggerText: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
  },
  placeholderText: {
    color: "#9CA3AF",
  },
  arrow: {
    fontSize: 10,
    color: "#6B7280",
    marginLeft: 8,
  },
  errorText: {
    fontSize: 11,
    color: "#EF4444",
    marginTop: 3,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  dropdown: {
    backgroundColor: "#fff",
    borderRadius: 10,
    width: 300,
    maxHeight: 360,
    paddingBottom: 8,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  dropdownLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#D1D5DB",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  checkboxSelected: {
    backgroundColor: "#1E3A5F",   // matches your dark navy theme
    borderColor: "#1E3A5F",
  },
  checkmark: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  optionText: {
    fontSize: 14,
    color: "#374151",
  },
  doneBtn: {
    margin: 12,
    backgroundColor: "#1E3A5F",
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: "center",
  },
  doneBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
});