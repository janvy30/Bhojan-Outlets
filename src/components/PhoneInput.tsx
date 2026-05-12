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
import { useOnboarding } from "../context/OnboardingContext";
import { COUNTRIES } from "../constants/countries";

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

  let onboardingContext: any = null;

  try {
    onboardingContext = useOnboarding();
  } catch {
    onboardingContext = null;
  }

  const [localSelected, setLocalSelected] = useState<any>(null);

  const selected =
    onboardingContext?.selectedCountry ??
    localSelected;

  const setSelected =
    onboardingContext?.setSelectedCountry ||
    setLocalSelected;

  /* SYNC VALUE */
  useEffect(() => {
    if (!value) return;

    const found = COUNTRIES.find((c) =>
      value.startsWith(c.dial)
    );

    if (found) {
      setSelected(found);
    }
  }, [value]);

  const number =
    value && selected
      ? value.replace(selected.dial, "")
      : "";

  const isValidLength =
    selected &&
    number.length >= selected.minLength &&
    number.length <= selected.maxLength;

  const handleNumberChange = (num: string) => {
    if (!editable) return;
    if (!selected) return;

    let clean = num.replace(/[^0-9]/g, "");

    if (clean.length > selected.maxLength) {
      clean = clean.slice(0, selected.maxLength);
    }

    onChange(selected.dial + clean, selected);
  };

  const openDropdown = () => {
    if (!ref.current) return;

    if (Platform.OS === "web") {
      const rect = ref.current.getBoundingClientRect();
      renderOverlay(rect.left, rect.top, rect.width, rect.height);
      return;
    }

    ref.current.measureInWindow((x, y, width, height) => {
      renderOverlay(x, y, width, height);
    });
  };

  const renderOverlay = (left: number, top: number, width: number, height: number) => {
    setOverlay(
      <CountryOverlay
        left={left}
        top={top}
        width={width}
        height={height}
        onSelect={(item: any) => {
          setSelected(item);

          const currentNumber = value
            ? value.replace(/^\+\d+/, "")
            : "";

          onChange(item.dial + currentNumber, item);

          setOverlay(null);
        }}
        close={() => setOverlay(null)}
      />
    );
  };

  return (
    <View>

      {/* LABEL */}
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text> *</Text> : null}
        </Text>
      ) : null}

      {/* INPUT */}
      <View
        ref={ref}
        style={[
          styles.container,
          error ? styles.inputError : null,
          !editable ? styles.disabled : null,
        ]}
      >
        <Pressable
          style={[
            styles.codeBox,
            !editable ? styles.disabledCode : null,
          ]}
          onPress={editable ? openDropdown : undefined}
        >
          <Text>{selected ? selected.dial : "Select"}</Text>
        </Pressable>

       <TextInput
  value={number || ""}
  onChangeText={editable ? handleNumberChange : undefined}
  editable={editable}
  keyboardType="numeric"
  style={styles.input}
placeholder="Enter phone number"
  
  maxLength={selected?.maxLength}
  returnKeyType="done"
  onSubmitEditing={rest?.onSubmitEditing}
/>
      </View>

      {/* ERROR */}
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}

      {/* VALIDATION */}
{/* DIGIT HINT */}
{required && !error && selected ? (
  <Text style={styles.helperText}>
    {selected.minLength === selected.maxLength
      ? `Enter ${selected.minLength} digit number`
      : `Enter ${selected.minLength}-${selected.maxLength} digit number`}
  </Text>
) : null}
    </View>
  );
}

/* OVERLAY */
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

      <Pressable style={StyleSheet.absoluteFill} onPress={close} />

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
          value={search || ""}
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
              <Text>{item.name} ({item.dial})</Text>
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

  helperText: {
  fontSize: 11,
  color: "#806b6b",
  marginTop: 4,
  marginLeft: 2,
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

  disabledCode: {
    opacity: 0.5,
  },

  disabled: {
    backgroundColor: "#f3f4f6",
  },

  input: {
    flex: 1,
    padding: 10,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    elevation: 9999,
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