function openImageInput() {
  return new Promise<any>((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';

    input.onchange = () => {
      const file = input.files?.[0];

      if (!file) {
        resolve({ didCancel: true, assets: [] });
        return;
      }

      resolve({
        didCancel: false,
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

export async function launchImageLibrary() {
  return openImageInput();
}

export async function launchCamera() {
  return { didCancel: true, assets: [] };
}
