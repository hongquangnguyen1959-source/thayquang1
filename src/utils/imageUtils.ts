import { getApiUrl } from './apiConfig';

export interface ProcessedImage {
  base64: string; // Pure base64 without data URI prefix
  mimeType: string;
  previewUrl: string; // Full data URI scheme URL for <img> src
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (e) => reject(e);
    reader.readAsDataURL(file);
  });
}

export function dataURItoBlob(dataURI: string): Blob {
  const byteString = atob(dataURI.split(',')[1]);
  const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ab], { type: mimeString });
}

export async function processImageFile(
  file: File,
  maxWidth = 1600,
  maxHeight = 1600,
  quality = 0.88
): Promise<ProcessedImage> {
  let activeFile = file;

  // Detect HEIC / HEIF format
  const isHeic =
    file.name.toLowerCase().endsWith('.heic') ||
    file.name.toLowerCase().endsWith('.heif') ||
    file.type === 'image/heic' ||
    file.type === 'image/heif' ||
    file.type === 'image/heic-sequence';

  if (isHeic) {
    try {
      const rawHeicBase64 = await fileToBase64(file);
      const response = await fetch(getApiUrl('/api/convert-heic'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: rawHeicBase64 }),
      });
      if (response.ok) {
        const data = await response.json();
        if (data.imageBase64) {
          const blob = dataURItoBlob(data.imageBase64);
          activeFile = new File([blob], file.name.replace(/\.(heic|heif)$/i, '.jpg'), {
            type: 'image/jpeg',
            lastModified: Date.now(),
          });
        }
      }
    } catch (e) {
      console.warn('Server HEIC convert failed, trying client fallback', e);
      try {
        const heic2anyModule = await import('heic2any');
        const heic2anyFn = heic2anyModule.default || heic2anyModule;
        const result = await heic2anyFn({
          blob: file,
          toType: 'image/jpeg',
          quality,
        });
        const blobResult = Array.isArray(result) ? result[0] : result;
        activeFile = new File([blobResult], file.name.replace(/\.(heic|heif)$/i, '.jpg'), {
          type: 'image/jpeg',
          lastModified: Date.now(),
        });
      } catch (err) {
        console.error('HEIC fallback failed', err);
      }
    }
  }

  return compressAndResizeImage(activeFile, maxWidth, maxHeight, quality);
}

function compressAndResizeImage(
  file: File,
  maxWidth: number,
  maxHeight: number,
  quality: number
): Promise<ProcessedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          const rawResult = event.target?.result as string;
          const mime = file.type || 'image/jpeg';
          const pure = rawResult.replace(/^data:image\/[a-zA-Z+.-]+;base64,/, '');
          resolve({ base64: pure, mimeType: mime, previewUrl: rawResult });
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const mimeType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, quality);
        const pureBase64 = dataUrl.replace(/^data:image\/[a-zA-Z+.-]+;base64,/, '');

        resolve({
          base64: pureBase64,
          mimeType,
          previewUrl: dataUrl,
        });
      };
      img.onerror = (err) => reject(err);
      img.src = event.target?.result as string;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}
