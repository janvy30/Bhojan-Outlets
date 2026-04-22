import { View, Text, StyleSheet } from "react-native";

export default function ReadOnlyField({ label, value }: any) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.box}>
        <Text style={styles.text}>
          {value || "—"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    flex: 1,
  },

  label: {
    marginBottom: 6,
  },

  box: {
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    padding: 12,
  },

  text: {
    color: "#555",
  },
});