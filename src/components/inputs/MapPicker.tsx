import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  StyleSheet,
} from "react-native";
import { useState } from "react";

export default function AddressAutocomplete({
  label,
  required,
  onSelect,
  error,
}: any) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);

  const searchAddress = async (text: string) => {
    setQuery(text);

    if (!text) {
      setResults([]);
      return;
    }

    //   TEMP MOCK (REPLACE WITH GOOGLE API)
    const fake = [
      {
        address: "MG Road",
        city: "Bangalore",
        state: "Karnataka",
        pin: "560001",
        lat: 12.97,
        lng: 77.59,
      },
      {
        address: "Indiranagar",
        city: "Bangalore",
        state: "Karnataka",
        pin: "560038",
        lat: 12.97,
        lng: 77.64,
      },
    ];

    setResults(
      fake.filter((item) =>
        item.address.toLowerCase().includes(text.toLowerCase())
      )
    );
  };

  return (
    <View style={{ position: "relative" }}>
      
      {/* ✅ LABEL */}
      <Text style={styles.label}>
        {label} {required && "*"}
      </Text>

      {/* INPUT */}
      <TextInput
        placeholder="Search address..."
        value={query}
        onChangeText={searchAddress}
        style={[
          styles.input,
          error && styles.inputError,
        ]}
      />

      {/* ERROR */}
      {error && <Text style={styles.errorText}>{error}</Text>}

      {/* RESULTS DROPDOWN */}
      {results.length > 0 && (
        <View style={styles.dropdown}>
          <FlatList
            data={results}
            keyExtractor={(_, i) => i.toString()}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <Pressable
                style={styles.item}
                onPress={() => {
                  onSelect(item);
                  setQuery(item.address);
                  setResults([]);
                }}
              >
                <Text style={styles.itemText}>
                  {item.address}, {item.city}
                </Text>
              </Pressable>
            )}
          />
        </View>
      )}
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

  dropdown: {
    position: "absolute",
    top: 60,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderRadius: 10,
    elevation: 10,
    zIndex: 999,

    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },

  item: {
    padding: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },

  itemText: {
    fontSize: 14,
  },
});