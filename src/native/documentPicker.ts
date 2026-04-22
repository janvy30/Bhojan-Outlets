import { Platform } from "react-native";

const documentPickerModule =
  Platform.OS === "web"
    ? require("./documentPicker.web")
    : require("./documentPicker.native");

export const getDocumentAsync = documentPickerModule.getDocumentAsync;
