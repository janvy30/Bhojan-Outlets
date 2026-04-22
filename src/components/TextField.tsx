import { View, TextInput, Text, StyleSheet } from "react-native";

export default function TextField({
  label,
  value,
  onChange,
  required,
  error,
  editable = true,
}: any) {
  return (
    <View style={styles.container}>
      
      <Text style={styles.label}>
        {label} {required && "*"}
      </Text>

      <TextInput
        value={value}
        onChangeText={editable ? onChange : undefined}
        editable={editable}
        style={[
          styles.input,
          error && styles.inputError,
          !editable && { backgroundColor: "#f3f4f6" },
        ]}
      />

      {/*   ERROR TEXT */}
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },

  label: { marginBottom: 5 },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
  },

  inputError: {
    borderColor: "red",
  },

  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: 4,
  },
});