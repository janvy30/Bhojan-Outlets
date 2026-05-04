import { View, Text, Pressable, StyleSheet, Alert } from "react-native";
import * as DocumentPicker from "../../native/documentPicker";

export default function MultiFileUpload({
  label,
  value = [],
  onChange,
  error,
  disabled = false,
}: any) {

  const allowedTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "application/pdf",
  ];

  const isValidFile = (file: any) => {
    const fileName = file.name?.toLowerCase() || "";

    return (
      allowedTypes.includes(file.mimeType || file.type) ||
      fileName.endsWith(".jpg") ||
      fileName.endsWith(".jpeg") ||
      fileName.endsWith(".png") ||
      fileName.endsWith(".pdf")
    );
  };

  const handlePick = async () => {
    if (disabled) return;

    try {
      const result = await DocumentPicker.getDocumentAsync({
        multiple: true,
        type: "*/*",
      });

      if (result.canceled) return;

      const files = result.assets || [];

      const validFiles = files.filter(isValidFile);

      if (validFiles.length !== files.length) {
        Alert.alert("Invalid Files", "Only JPG, JPEG, PNG, and PDF files are allowed");
      }

      onChange([...(value || []), ...validFiles]);
    } catch (err) {
      console.log("Multi file pick error:", err);
    }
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
          disabled && styles.disabledBox,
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

      {value?.map((file: any, index: number) => (
        <View key={index} style={styles.fileRow}>
          <Text style={styles.fileName}>{file.name}</Text>
          <Pressable onPress={disabled ? undefined : () => removeFile(index)}>
            <Text style={[styles.remove, disabled && styles.disabledText]}>
              Remove
            </Text>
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

  disabledBox: {
    opacity: 0.6,
  },

  disabledText: {
    color: "#9ca3af",
  },

  error: {
    color: "red",
    fontSize: 12,
  },
});