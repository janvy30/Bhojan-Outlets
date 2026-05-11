import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  ScrollView,
  Platform,
} from "react-native";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "../src/context/AuthContext";
import { launchImageLibrary } from "react-native-image-picker";
import Svg, { Path } from "react-native-svg";
import api from "../src/services/api";
import BASE_URL from "../src/config/api";
import ImageResizer from "react-native-image-resizer";




const compressWebImage = (file: File): Promise<File> => {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    const reader = new FileReader();

    reader.readAsDataURL(file);

    reader.onload = (event: any) => {
      img.src = event.target.result;
    };

    img.onload = () => {
      const canvas = document.createElement("canvas");

   const MAX_WIDTH = 800;

const finalWidth =
  img.width > MAX_WIDTH
    ? MAX_WIDTH
    : img.width;

const scaleSize =
  img.width > 0
    ? finalWidth / img.width
    : 1;

canvas.width = finalWidth;

canvas.height =
  Math.max(1, img.height * scaleSize);

      const ctx = canvas.getContext("2d");

      ctx?.drawImage(
        img,
        0,
        0,
        canvas.width,
        canvas.height
      );

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Compression failed"));
            return;
          }

          const compressedFile = new File(
            [blob],
            file.name,
            {
              type: "image/jpeg",
            }
          );

          resolve(compressedFile);
        },
        "image/jpeg",
        0.7
      );
    };

    img.onerror = reject;
  });
};


const FILE_BASE_URL = BASE_URL.replace("/api", "");


const MAX_SIZE = 2 * 1024 * 1024;

const compressMobileImage = async (asset: any) => {
  try {
    const resized = await ImageResizer.createResizedImage(
      asset.uri,
      800,
      800,
      "JPEG",
      70
    );

    return {
      uri: resized.uri,
      name: asset.fileName || "profile.jpg",
      type: "image/jpeg",
    };
  } catch (error) {
    console.log("Compression error:", error);
    throw error;
  }
};

export default function ProfileScreen({ navigation }) {
  const { user, setUser } = useAuth();

  const [image, setImage] = useState<any>(null);
const [previewUrl, setPreviewUrl] = useState<string | null>(null);

useEffect(() => {
  return () => {
   if (Platform.OS === "web" && previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }
  };
}, [previewUrl]);
const handleSaveProfile = async () => {
  try {
    if (!image) {
      alert("Please select profile image");
      return;
    }

    const formData = new FormData();

   if (Platform.OS === "web") {
      formData.append("profile_image", image.file);
    } else {
      formData.append("profile_image", {
        uri: image.uri,
        name: image.name,
        type: image.type,
      } as any);
    }

    formData.append("user_id", user?.id);
    formData.append("role", user?.role);

    const response = await api.post(
      "/profile/upload-image",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          "x-user-id": user?.id,
        },
      }
    );

    console.log("UPLOAD SUCCESS:", response.data);

    const updatedUser = {
  ...user,
  profile_image_path: response.data.profile_image_path,
};

await AsyncStorage.setItem(
  "user",
  JSON.stringify(updatedUser)
);

setUser(updatedUser);

    alert("Profile updated successfully");

  } catch (error: any) {
    console.log("Save error:", error?.response?.data || error.message);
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
        <View style={styles.avatarWrapper}>
              {Platform.OS === "web" && (
      <input
        type="file"
        accept="image/*"
        onChange={async (e: any) => {
        try {
          const selectedFile = e.target.files[0];

          if (!selectedFile) return;

          let finalFile = selectedFile;

          if (selectedFile.size > MAX_SIZE) {
            finalFile = await compressWebImage(selectedFile);

            if (finalFile.size > MAX_SIZE) {
              alert("Unable to compress image below 2MB");
              return;
            }
          }

        const localUrl = URL.createObjectURL(finalFile);

        setPreviewUrl(localUrl);

        setImage({
          file: finalFile,
          uri: localUrl,
          name: finalFile.name,
          type: finalFile.type,
        });

        } catch (error) {
          console.log("Web compression error:", error);
          alert("Failed to process image");
        }
      }}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          opacity: 0,
          cursor: "pointer",
          zIndex: 999,
        }}
      />
    )}
        {Platform.OS !== "web" && (
          <Pressable
            onPress={async () => {
              try {
                const result = await launchImageLibrary({
                  mediaType: "photo",
                  quality: 0.7,
                });

                if (result.didCancel) return;

                if (!result.assets || result.assets.length === 0) {
                  return;
                }
            
                 const asset = result.assets[0];

              let finalImage = {
                uri: asset.uri,
                name: asset.fileName || "profile.jpg",
                type: asset.type || "image/jpeg",
              };

              if ((asset.fileSize || 0) > MAX_SIZE) {
                finalImage = await compressMobileImage(asset);
              }

              if (!finalImage?.uri) {
                alert("Failed to compress image");
                return;
              } 
              {
              alert("Failed to compress image");
              return;
            }

              setImage(finalImage);
                  
              } catch (error) {
                console.log("Image pick error:", error);
              }
            }}
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              zIndex: 998,
            }}
          />
        )}
 
      
        {image?.uri || user?.profile_image_path ? (
              <Image
                source={{
                  uri:
                      image?.uri ||
                      (user?.profile_image_path
                        ? `${FILE_BASE_URL}${user.profile_image_path}`
                        : undefined)
                }}
                style={styles.avatarImage}
              />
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
        <Text style={styles.avatarName}>{user?.name || "User"}</Text>
        <Text style={styles.avatarRole}>
          {user?.role?.replace("_", " ").toUpperCase() || "Member"}
        </Text>
      </View>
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
    resizeMode: "cover",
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