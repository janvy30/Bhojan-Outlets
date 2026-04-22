import { View, TextInput, FlatList, Pressable, Text } from "react-native";
import { useState } from "react";

export default function AddressAutocomplete({
  label,
  required,
  onSelect,
  error,
}: any) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);

  return (
    <View>
      {/* ✅ LABEL FIX */}
      <Text style={{ marginBottom: 5 }}>
        {label} {required && "*"}
      </Text>

      <TextInput
        placeholder="Search address..."
        value={query}
        onChangeText={(text) => {
          setQuery(text);

          // mock
          setResults([
            {
              address: text,
              city: "Auto City",
              state: "Auto State",
              pin: "000000",
              lat: 12.97,
              lng: 77.59,
            },
          ]);
        }}
        style={{
          borderWidth: 1,
          borderColor: error ? "red" : "#ccc",
          padding: 10,
          borderRadius: 8,
        }}
      />

      {error && (
        <Text style={{ color: "red", fontSize: 12 }}>
          {error}
        </Text>
      )}

      {results.length > 0 && (
        <FlatList
          data={results}
          keyExtractor={(_, i) => i.toString()}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                onSelect(item);
                setQuery(item.address);
                setResults([]);
              }}
              style={{ padding: 10 }}
            >
              <Text>{item.address}</Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}