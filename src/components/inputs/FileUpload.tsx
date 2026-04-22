import { View, Text, Pressable, StyleSheet } from "react-native";
import * as DocumentPicker from "../../native/documentPicker";

export default function FileUpload({
  label,
  value,
  onChange,
  error,
}: any) {
  const handlePickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
      });

      if (result.canceled) return;

      const file = result.assets?.[0];
      if (file) onChange(file);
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

      {/* REMOVE BUTTON */}
      {value ? (
        <Pressable onPress={handleRemove}>
          <Text style={styles.removeText}>Remove file</Text>
        </Pressable>
      ) : null}

      {/* ERROR */}
      {error && <Text style={styles.errorText}>{error}</Text>}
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
    fontWeight: "500",
  },

  uploadBox: {
    borderWidth: 1.5,
    borderColor: "#ccc",
    borderStyle: "dashed", //   makes it look like upload zone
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

  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: 4,
  },
});
