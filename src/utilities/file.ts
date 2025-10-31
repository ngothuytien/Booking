export function getBase64(file: Blob) {
  return new Promise<string>((resolve, reject) => {
    var reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = function () {
      if (reader.result) {
        resolve(
          reader.result instanceof ArrayBuffer
            ? arrayBufferToBase64(reader.result)
            : reader.result
        );
      }
    };

    reader.onerror = function (error) {
      reject(error);
    };
  });
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

export function downloadFileUrlToFile(
  url: string,
  fileName: string,
  fileType: string
) {
  return new Promise<File>((resolve, reject) => {
    fetch(url)
      .then((res) => res.blob())
      .then((blob) => {
        resolve(
          new File([blob], fileName ?? "", {
            type: fileType,
          })
        );
      })
      .catch(reject);
  });
}
