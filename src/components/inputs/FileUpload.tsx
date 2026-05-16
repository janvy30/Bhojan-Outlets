import { View, Text, Pressable, StyleSheet, Alert } from "react-native";
import * as DocumentPicker from "../../native/documentPicker";

export default function FileUpload({
  label,
  value,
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

  const handlePickFile = async () => {
    if (disabled) return;

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
      });

      if (result.canceled) return;

      const file = result.assets?.[0];

      if (file) {
        if (!isValidFile(file)) {
          Alert.alert("Invalid File", "Only JPG, JPEG, PNG, and PDF files are allowed");
          return;
        }

        onChange(file);
      }
    } catch (err) {
      console.log("File pick error:", err);
    }
  };

  const handleRemove = () => {
    onChange("");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <Pressable
        style={[
          styles.uploadBox,
          value && styles.uploadBoxActive,
          error && styles.errorBorder,
          disabled && styles.disabledBox,
        ]}
        onPress={handlePickFile}
      >
        {!value ? (
          <>
            <Text style={styles.icon}>⬆️</Text>
            <Text style={styles.title}>Upload File</Text>
            <Text style={styles.subtitle}>
              Tap to browse or select file
            </Text>
          </>
        ) : (
          <>
            <Text style={styles.fileName}>{value.name}</Text>
            <Text style={styles.changeText}>Tap to replace</Text>
          </>
        )}
      </Pressable>

      {value ? (
        <Pressable onPress={disabled ? undefined : handleRemove}>
          <Text style={[styles.removeText, disabled && styles.disabledText]}>
            Remove file
          </Text>
        </Pressable>
      ) : null}

      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
  marginBottom: 16,
  width: "100%",
},

  label: {
    marginBottom: 6,
    fontWeight: "500",
  },

  uploadBox: {
    borderWidth: 1.5,
    borderColor: "#ccc",
    borderStyle: "dashed",
    borderRadius: 10,
    paddingVertical: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fafafa",
  },

  uploadBoxActive: {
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

  fileName: {
    fontWeight: "600",
    textAlign: "center",
  },

  changeText: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },

  removeText: {
    color: "red",
    marginTop: 6,
    fontSize: 12,
  },

  disabledBox: {
    opacity: 0.6,
  },

  disabledText: {
    color: "#9ca3af",
  },

  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: 4,
  },
});