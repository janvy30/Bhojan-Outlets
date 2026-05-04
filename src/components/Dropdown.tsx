import {
  View,
  Text,
  Pressable,
  TextInput,
  FlatList,
  StyleSheet,
} from "react-native";
import { useState, useRef, useMemo } from "react";
import { useOverlay } from "../context/OverlayProvider";

type Option = {
  label: string;
  value: any;
};

export default function Dropdown({
  label,
  options = [],
  value,
  onChange,
  required,
  error,
  loading = false,
  disabled = false,
}: any) {
  const { setOverlay } = useOverlay();
  const ref = useRef<any>(null);

  const normalizedOptions: Option[] = useMemo(() => {
    return (options || [])
      .map((o) => {
        if (o && typeof o === "object" && o.label && o.value) {
          return o;
        }
        if (typeof o === "string") {
          return { label: o, value: o };
        }
        return null;
      })
      .filter(Boolean) as Option[];
  }, [options]);

  const openDropdown = () => {
    if (!ref.current) return;

    ref.current.measureInWindow((x, y, width, height) => {
      setOverlay(
        <OverlayUI
          x={x}
          y={y}
          width={width}
          height={height}
          options={normalizedOptions}
          onChange={onChange}
          close={() => setOverlay(null)}
          disabled={disabled}
        />
      );
    });
  };

  const selectedLabel =
    normalizedOptions.find((o) => o.value === value)?.label;

  return (
    <View>

      {/* LABEL */}
      <Text style={styles.label}>
        {label}
        {required ? <Text> *</Text> : null}
      </Text>

      {/* DROPDOWN */}
      <Pressable
        ref={ref}
        style={[
          styles.input,
          error ? styles.inputError : null,
          disabled ? { backgroundColor: "#f3f4f6", opacity: 0.6 } : null,
        ]}
        onPress={disabled ? undefined : openDropdown}
      >
        <Text style={{ flex: 1, color: value ? "#000" : "#999" }}>
          {loading
            ? "Loading..."
            : (selectedLabel || "Select option")}
        </Text>

        <Text style={styles.icon}>▼</Text>
      </Pressable>

      {/* ERROR */}
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}

    </View>
  );
}

/* ================= OVERLAY ================= */

function OverlayUI({
  x,
  y,
  width,
  height,
  options,
  onChange,
  close,
  disabled,
}: any) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return (options || []).filter((o) => {
      if (!o || !o.label) return false;

      return o.label
        .toString()
        .toLowerCase()
        .includes(search.toLowerCase());
    });
  }, [options, search]);

  return (
    <View style={styles.overlay} pointerEvents="box-none">

      {/* BACKDROP */}
      <Pressable style={StyleSheet.absoluteFill} onPress={close} />

      {/* PANEL */}
      <View
        style={[
          styles.panel,
          {
            position: "absolute",
            top: y + height,
            left: x,
            width: width,
          },
        ]}
      >
        <TextInput
          placeholder="Search..."
          value={search || ""}
          onChangeText={setSearch}
          style={styles.search}
          autoFocus
        />

        <FlatList
          data={filtered}
          keyExtractor={(item, index) =>
            item?.value ? String(item.value) : String(index)
          }
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <Pressable
              style={styles.item}
              onPress={() => {
                if (disabled) return;
                onChange(item.value);
                close();
              }}
            >
              <Text>{String(item.label)}</Text>
            </Pressable>
          )}
        />
      </View>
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
    flexDirection: "row",
    alignItems: "center",
  },

  inputError: {
    borderColor: "red",
  },

  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: 4,
  },

  icon: {
    fontSize: 12,
    color: "#555",
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
  },

  panel: {
    backgroundColor: "#fff",
    borderRadius: 10,
    maxHeight: 250,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },

  search: {
    padding: 10,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },

  item: {
    padding: 12,
  },
});