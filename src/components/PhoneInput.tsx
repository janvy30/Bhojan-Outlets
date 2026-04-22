import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  Platform,
} from "react-native";
import { useState, useRef, useEffect } from "react";
import { useOverlay } from "../context/OverlayProvider";
import { COUNTRIES } from "../constants/countries";

/*   DEFAULT INDIA */
const DEFAULT_COUNTRY =
  COUNTRIES.find((c) => c.code === "IN") ||
  COUNTRIES.find((c) => c.dial === "+91") ||
  COUNTRIES[0];

  export default function PhoneInput({
  label,
  value,
  onChange,
  required,
  error,
  editable = true,
  ...rest
}: any) {
  const { setOverlay } = useOverlay();

  const ref = useRef<any>(null);

  const [selected, setSelected] = useState(DEFAULT_COUNTRY);

  /*   SYNC WITH VALUE */
  useEffect(() => {
    if (!value) {
      setSelected(DEFAULT_COUNTRY);
      return;
    }

    const found = COUNTRIES.find((c) =>
      value.startsWith(c.dial)
    );

    if (found) {
      setSelected(found);
    }
  }, [value]);

  const number = value?.replace(selected.dial, "") || "";

  const isValidLength =
    number.length >= selected.minLength &&
    number.length <= selected.maxLength;

  const handleNumberChange = (num: string) => {
    if (!editable) return;
    let clean = num.replace(/[^0-9]/g, "");

  //  LIMIT based on selected country
    if (clean.length > selected.maxLength) {
      clean = clean.slice(0, selected.maxLength);
    }

  // Store FULL number with dial code
    onChange(selected.dial + clean, selected);
  };

  const openDropdown = () => {
    if (!ref.current) return;

    if (Platform.OS === "web") {
      const rect = ref.current.getBoundingClientRect();
      renderOverlay(rect.left, rect.top, rect.width, rect.height);
      return;
    }

    ref.current.measureInWindow(
      (x: number, y: number, width: number, height: number) => {
        renderOverlay(x, y, width, height);
      }
    );
  };

  const renderOverlay = (
    left: number,
    top: number,
    width: number,
    height: number
  ) => {
    setOverlay(
      <CountryOverlay
        left={left}
        top={top}
        width={width}
        height={height}
        onSelect={(item: any) => {
          setSelected(item);
          onChange(item.dial, item);
          setOverlay(null);
        }}
        close={() => setOverlay(null)}
      />
    );
  };

  return (
    <View>
      {/* ✅ SAFE LABEL */}
      {label && (
        <Text style={styles.label}>
          {label} {required && "*"}
        </Text>
      )}

      <View
        ref={ref}
        style={[
          styles.container,
          error && styles.inputError,
          !editable && { backgroundColor: "#f3f4f6" }
        ]}
      >
        <Pressable
          style={[
            styles.codeBox,
            !editable && { opacity: 0.5 }
        ]}
        onPress={editable ? openDropdown : undefined}
      >
          <Text>{selected.dial}</Text>
        </Pressable>

        <TextInput
          value={number}
          onChangeText={editable ? handleNumberChange : undefined}
          editable={editable}
          keyboardType="numeric"
          style={styles.input}
          placeholder="Enter number"
          returnKeyType="done"
          onSubmitEditing={rest?.onSubmitEditing} 
        />
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}
      {!isValidLength && number.length > 0 && (
        <Text style={styles.errorText}>
          Number must be {selected.minLength}
          {selected.minLength !== selected.maxLength
            ? `-${selected.maxLength}`
            : ""} digits
        </Text>
      )}
    </View>
  );
}

/*   CLEAN OVERLAY */
function CountryOverlay({
  left,
  top,
  width,
  height,
  onSelect,
  close,
}: any) {
  const [search, setSearch] = useState("");

  const filtered = COUNTRIES.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.dial.includes(search)
  );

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
            top: top + height,
            left: left,
            width: width,
          },
        ]}
      >
        <TextInput
          placeholder="Search country..."
          value={search}
          onChangeText={setSearch}
          style={styles.search}
          autoFocus
        />

        <FlatList
          data={filtered}
          keyExtractor={(item) => item.code}
          keyboardShouldPersistTaps="handled"
          style={{ maxHeight: 250 }}
          renderItem={({ item }) => (
            <Pressable
              style={styles.item}
              onPress={() => onSelect(item)}
            >
              <Text>
                {item.name} ({item.dial})
              </Text>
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

  container: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    overflow: "hidden",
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

  codeBox: {
    paddingHorizontal: 12,
    justifyContent: "center",
    backgroundColor: "#eee",
  },

  input: {
    flex: 1,
    padding: 10,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
     zIndex: 9999,
     elevation: 9999
  },

  panel: {
    backgroundColor: "#fff",
    borderRadius: 10,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    zIndex: 10000,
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