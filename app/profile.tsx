import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  ScrollView,
} from "react-native";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { launchImageLibrary } from "react-native-image-picker";
import Svg, { Path } from "react-native-svg";

export default function ProfileScreen({ navigation }) {
  const { user } = useAuth();

  const [image, setImage] = useState(null);

  const pickImage = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: "photo",
        quality: 0.7,
      });

      if (result.didCancel) return;

      if (result.assets && result.assets.length > 0) {
        setImage(result.assets[0].uri);
      }
    } catch (error) {
      console.log("Image pick error:", error);
    }
  };

  const handleSaveProfile = async () => {
    try {
      console.log("Saving profile...");
      alert("Profile updated successfully");
    } catch (error) {
      console.log("Save error:", error);
      alert("Failed to update profile");
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
            <Path
              d="M15 18l-6-6 6-6"
              stroke="#111827"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </Pressable>
        <Text style={styles.title}>Profile</Text>
        <Pressable style={styles.saveButton} onPress={handleSaveProfile}>
          <Text style={styles.saveButtonText}>Save</Text>
        </Pressable>
      </View>

      {/* Avatar Section */}
      <View style={styles.avatarSection}>
        <Pressable onPress={pickImage} style={styles.avatarWrapper}>
          {image ? (
            <Image source={{ uri: image }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {(user?.name || "U")[0].toUpperCase()}
              </Text>
            </View>
          )}
          <View style={styles.cameraBadge}>
            <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
              <Path
                d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"
                stroke="#fff"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M12 17a4 4 0 100-8 4 4 0 000 8z"
                stroke="#fff"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </View>
        </Pressable>
        <Text style={styles.avatarName}>{user?.name || "User"}</Text>
        <Text style={styles.avatarRole}>
          {user?.role?.replace("_", " ").toUpperCase() || "Member"}
        </Text>
      </View>

      {/* Info Card */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Personal Information</Text>

        {/* Full Name */}
        <View style={styles.fieldRow}>
          <View style={styles.fieldIcon}>
            {/* Person / User icon */}
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
              <Path
                d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"
                stroke="#6B7280"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M12 11a4 4 0 100-8 4 4 0 000 8z"
                stroke="#6B7280"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </View>
          <View style={styles.fieldContent}>
            <Text style={styles.fieldLabel}>Full Name</Text>
            <Text style={styles.fieldValue}>{user?.name || "N/A"}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Email Address */}
        <View style={styles.fieldRow}>
          <View style={styles.fieldIcon}>
            {/* Envelope / Mail icon */}
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
              <Path
                d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
                stroke="#6B7280"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M22 6l-10 7L2 6"
                stroke="#6B7280"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </View>
          <View style={styles.fieldContent}>
            <Text style={styles.fieldLabel}>Email Address</Text>
            <Text style={styles.fieldValue}>{user?.email || "N/A"}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Role */}
        <View style={styles.fieldRow}>
          <View style={styles.fieldIcon}>
            {/* Shield icon */}
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
              <Path
                d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                stroke="#6B7280"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </View>
          <View style={styles.fieldContent}>
            <Text style={styles.fieldLabel}>Role</Text>
            <Text style={styles.fieldValue}>
              {user?.role?.replace("_", " ").toUpperCase() || "N/A"}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },

  contentContainer: {
    paddingBottom: 40,
  },

  /* Header */
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 16,
    backgroundColor: "#F9FAFB",
  },

  backButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    fontSize: 17,
    fontWeight: "600",
    color: "#111827",
  },

  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#2f55ff",
  },

  saveButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },

  /* Avatar */
  avatarSection: {
    alignItems: "center",
    paddingVertical: 28,
  },

  avatarWrapper: {
    position: "relative",
    marginBottom: 12,
  },

  avatarPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "#2f55ff",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarImage: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },

  avatarText: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "700",
  },

  cameraBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#2f55ff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#F9FAFB",
  },

  avatarName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },

  avatarRole: {
    fontSize: 13,
    color: "#6B7280",
    letterSpacing: 0.5,
  },

  /* Card */
  card: {
    marginHorizontal: 20,
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  cardLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6B7280",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    marginTop: 12,
    marginBottom: 8,
  },

  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },

  fieldIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },

  fieldContent: {
    flex: 1,
  },

  fieldLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 2,
  },

  fieldValue: {
    fontSize: 15,
    fontWeight: "500",
    color: "#111827",
  },

  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginLeft: 50,
  },
});