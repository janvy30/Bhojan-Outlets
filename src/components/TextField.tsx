import { View, Text, TextInput, StyleSheet } from "react-native";

export default function TextField({
  label,
  required,
  value,
  onChange,
  error,
  editable = true,
  secureTextEntry = false,
  autoComplete = "off",
}: any) {
  return (
    <View style={styles.container}>

      {/* LABEL */}
      <Text style={styles.label}>
        {label}
        {required ? <Text> *</Text> : null}
      </Text>

      {/* INPUT */}
      <TextInput
        value={value || ""}               // prevent uncontrolled warning
        editable={editable}
        onChangeText={onChange}
        secureTextEntry={secureTextEntry}
        autoComplete={autoComplete}
        textContentType="none"
        importantForAutofill="no"
        autoCorrect={false}
        style={[
          styles.input,
          error ? styles.inputError : null,
          !editable ? styles.disabled : null,
        ]}
      />

      {/* ERROR */}
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}

    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 6 },
  label: { fontSize: 13, marginBottom: 5 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#fff",
  },
  inputError: { borderColor: "red" },
  disabled: { backgroundColor: "#E5E7EB" },
  errorText: { color: "red", fontSize: 12, marginTop: 4 },
});