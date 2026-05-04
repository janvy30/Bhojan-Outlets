import { View, TextInput, Text } from "react-native";
import { useEffect, useState } from "react";

export default function AddressAutocomplete({
  label,
  required,
  value,
  onSelect,
  error,
  disabled,
}: any) {
  const [query, setQuery] = useState(value || "");

  useEffect(() => {
    setQuery(value || "");
  }, [value]);

  return (
    <View>

      {/* LABEL */}
      <Text style={{ marginBottom: 5 }}>
        {label}
        {required ? <Text> *</Text> : null}
      </Text>

      {/* INPUT */}
      <TextInput
        placeholder="Enter address"
        value={query || ""}
        editable={!disabled}
        onChangeText={(text) => {
          setQuery(text);

          onSelect({
            address: text,
          });
        }}
        style={{
          borderWidth: 1,
          borderColor: error ? "red" : "#ccc",
          padding: 10,
          borderRadius: 8,
          backgroundColor: disabled ? "#E5E7EB" : "#fff",
        }}
      />

      {/* ERROR */}
      {error ? (
        <Text style={{ color: "red", fontSize: 12 }}>
          {error}
        </Text>
      ) : null}

    </View>
  );
}