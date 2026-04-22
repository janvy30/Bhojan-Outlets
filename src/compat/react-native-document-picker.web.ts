const types = {
  allFiles: '*/*',
};

function isCancel() {
  return false;
}

function normalizeType(type?: string | string[]) {
  if (!type) {
    return types.allFiles;
  }

  return Array.isArray(type) ? type.join(',') : type;
}

function pickFile(options: { allowMultiSelection?: boolean; type?: string | string[] } = {}) {
  return new Promise<any>((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = Boolean(options.allowMultiSelection);

    const accept = normalizeType(options.type);
    if (accept && accept !== '*/*') {
      input.accept = accept;
    }

    input.onchange = () => {
      const files = Array.from(input.files || []).map((file) => ({
        uri: URL.createObjectURL(file),
        name: file.name,
        size: file.size,
        type: file.type,
        fileCopyUri: null,
      }));

      if (options.allowMultiSelection) {
        resolve(files);
        return;
      }

      if (files[0]) {
        resolve(files[0]);
        return;
      }

      reject(new Error('No file selected'));
    };

    input.click();
  });
}

async function pick(options?: { allowMultiSelection?: boolean; type?: string | string[] }) {
  return pickFile({ ...options, allowMultiSelection: true });
}

async function pickSingle(options?: { type?: string | string[] }) {
  return pickFile(options);
}

export default {
  types,
  isCancel,
  pick,
  pickSingle,
};
