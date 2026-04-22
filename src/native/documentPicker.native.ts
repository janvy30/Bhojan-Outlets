import { errorCodes, isErrorWithCode, pick, types } from "@react-native-documents/picker";

type PickerOptions = {
  multiple?: boolean;
  type?: string | string[];
  copyToCacheDirectory?: boolean;
};

function normalizeType(type?: string | string[]) {
  if (!type) return [types.allFiles];
  return Array.isArray(type) ? type : [type];
}

export async function getDocumentAsync(options: PickerOptions = {}) {
  try {
    const files = await pick({
      allowMultiSelection: Boolean(options.multiple),
      type: normalizeType(options.type),
    });

    return { canceled: false, assets: files };
  } catch (error: any) {
    if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED) {
      return { canceled: true, assets: [] };
    }

    throw error;
  }
}
