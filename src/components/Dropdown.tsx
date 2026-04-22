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
}: {
  label: string;
  options: any[];
  value: any;
  onChange: (val: any) => void;
  required?: boolean;
  error?: string;
  loading?: boolean;
  disabled?: boolean;
}) {
  const { setOverlay } = useOverlay();
  const ref = useRef<any>(null);

  //   NORMALIZE OPTIONS (THIS IS THE REAL FIX)
  const normalizedOptions: Option[] = useMemo(() => {
    return (options || [])
      .map((o) => {
        // already correct
        if (o && typeof o === "object" && o.label && o.value) {
          return o;
        }

        // string fallback (legacy support)
        if (typeof o === "string") {
          return { label: o, value: o };
        }

        return null;
      })
      .filter(Boolean) as Option[];
  }, [options]);

  const openDropdown = () => {
    if (!ref.current) return;

    ref.current.measureInWindow(
      (x: number, y: number, width: number, height: number) => {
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
      }
    );
  };

  //   SAFE LABEL FIND
  const selectedLabel =
    normalizedOptions.find((o) => o.value === value)?.label;

  return (
    <View>
      <Text style={styles.label}>
        {label} {required && "*"}
      </Text>

      <Pressable
        ref={ref}
        style={[
       styles.input,
       error && styles.inputError,
       disabled && { backgroundColor: "#f3f4f6", opacity: 0.6 }, 
      ]}
      onPress={disabled ? undefined : openDropdown} 
     >
        <Text style={{ flex: 1, color: value ? "#000" : "#999" }}>
          {loading ? "Loading..." : selectedLabel || "Select option"}
        </Text>
        <Text style={styles.icon}>▼</Text>
      </Pressable>

      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

/*   OVERLAY */
function OverlayUI({
  x,
  y,
  width,
  height,
  options,
  onChange,
  close,
  disabled,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  options: Option[];
  onChange: (val: any) => void;
  close: () => void;
   disabled?: boolean;
}) {
  const [search, setSearch] = useState("");

  //   BULLETPROOF FILTER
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
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={close}
      />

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
          value={search}
          onChangeText={setSearch}
          style={styles.search}
          autoFocus
        />

        <FlatList
          data={filtered}
          keyExtractor={(item, index) =>
            item?.value ? item.value.toString() : index.toString()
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
              <Text>{item.label}</Text>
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
