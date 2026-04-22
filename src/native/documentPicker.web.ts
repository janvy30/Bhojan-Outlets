type PickerOptions = {
  multiple?: boolean;
  type?: string | string[];
  copyToCacheDirectory?: boolean;
};

function normalizeType(type?: string | string[]) {
  if (!type) return "*/*";
  return Array.isArray(type) ? type.join(",") : type;
}

async function pickWeb(options: PickerOptions = {}) {
  return new Promise<any>((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = Boolean(options.multiple);

    const accept = normalizeType(options.type);
    if (accept && accept !== "*/*") {
      input.accept = accept;
    }

    input.onchange = () => {
      const files = Array.from(input.files || []).map((file) => ({
        uri: URL.createObjectURL(file),
        name: file.name,
        size: file.size,
        mimeType: file.type,
        file,
      }));

      resolve({
        canceled: files.length === 0,
        assets: files,
      });
    };

    input.click();
  });
}

export async function getDocumentAsync(options: PickerOptions = {}) {
  return pickWeb(options);
}
