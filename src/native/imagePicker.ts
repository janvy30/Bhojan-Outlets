import { Platform } from "react-native";
import {
  ImageLibraryOptions,
  launchImageLibrary,
} from "react-native-image-picker";

export const MediaTypeOptions = {
  Images: "photo",
};

export async function requestMediaLibraryPermissionsAsync() {
  return { granted: true };
}

async function launchWebPicker() {
  return new Promise<any>((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = () => {
      const file = input.files?.[0];

      if (!file) {
        resolve({ canceled: true, assets: [] });
        return;
      }

      resolve({
        canceled: false,
        assets: [
          {
            uri: URL.createObjectURL(file),
            fileName: file.name,
            type: file.type,
            fileSize: file.size,
          },
        ],
      });
    };

    input.click();
  });
}

export async function launchImageLibraryAsync(options: {
  mediaTypes?: string;
  quality?: number;
}) {
  if (Platform.OS === "web") {
    return launchWebPicker();
  }

  const nativeOptions: ImageLibraryOptions = {
    mediaType: options.mediaTypes === MediaTypeOptions.Images ? "photo" : "mixed",
    quality: options.quality as ImageLibraryOptions["quality"],
    selectionLimit: 1,
  };

  const result = await launchImageLibrary(nativeOptions);

  if (result.didCancel || !result.assets?.length) {
    return { canceled: true, assets: [] };
  }

  return { canceled: false, assets: result.assets };
}
