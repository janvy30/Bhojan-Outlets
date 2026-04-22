import { View, Text, Pressable, StyleSheet } from "react-native";
import * as DocumentPicker from "../../native/documentPicker";

export default function MultiFileUpload({
  label,
  value = [],
  onChange,
  error,
}: any) {

  const handlePick = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      multiple: true,
      type: "*/*",
    });

    if (result.canceled) return;

    const files = result.assets || [];
    onChange([...(value || []), ...files]);
  };

  const removeFile = (index: number) => {
    const updated = [...value];
    updated.splice(index, 1);
    onChange(updated);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <Pressable
        style={[
          styles.uploadBox,
          value.length > 0 && styles.activeBox,
          error && styles.errorBorder,
        ]}
        onPress={handlePick}
      >
        <Text style={styles.icon}>📁</Text>

        <Text style={styles.title}>
          {value.length > 0
            ? `${value.length} file(s) selected`
            : "Upload KYC Documents"}
        </Text>

        <Text style={styles.subtitle}>
          Tap to upload multiple files
        </Text>
      </Pressable>

      {/* FILE LIST */}
      {value?.map((file: any, index: number) => (
        <View key={index} style={styles.fileRow}>
          <Text style={styles.fileName}>{file.name}</Text>
          <Pressable onPress={() => removeFile(index)}>
            <Text style={styles.remove}>Remove</Text>
          </Pressable>
        </View>
      ))}

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16, flex: 1 },

  label: { marginBottom: 6, fontWeight: "500" },

  uploadBox: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#ccc",
    borderRadius: 10,
    paddingVertical: 20,
    alignItems: "center",
    backgroundColor: "#fafafa",
  },

  activeBox: {
    borderColor: "#4CAF50",
    backgroundColor: "#f0fff4",
  },

  errorBorder: {
    borderColor: "red",
  },

  icon: {
    fontSize: 24,
    marginBottom: 6,
  },

  title: {
    fontWeight: "600",
  },

  subtitle: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },

  fileRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },

  fileName: {
    flex: 1,
  },

  remove: {
    color: "red",
  },

  error: {
    color: "red",
    fontSize: 12,
  },
});
