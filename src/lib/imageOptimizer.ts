/**
 * Utility to compress and optimize uploaded images client-side.
 * Resizes images to compact avatar dimensions (max 240x240) and compresses
 * to lightweight JPEG/WebP data URLs (~15KB - 30KB).
 * This prevents memory exhaustion, main thread freezes, and QuotaExceededError in localStorage.
 */
export async function optimizeAvatarImage(file: File, maxDimension = 240, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    // Quick validation
    if (!file.type.startsWith('image/')) {
      return reject(new Error('Selected file is not an image.'));
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image.'));
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Square crop calculation for avatar
          const minDim = Math.min(width, height);
          const startX = (width - minDim) / 2;
          const startY = (height - minDim) / 2;

          const targetSize = Math.min(maxDimension, minDim);
          canvas.width = targetSize;
          canvas.height = targetSize;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            // Fallback to original reader result if canvas not supported
            return resolve(e.target?.result as string);
          }

          // Smooth rendering
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';

          // Draw cropped & scaled square
          ctx.drawImage(
            img,
            startX,
            startY,
            minDim,
            minDim,
            0,
            0,
            targetSize,
            targetSize
          );

          const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(compressedDataUrl);
        } catch (err) {
          // If canvas processing fails, fallback safely
          resolve(e.target?.result as string);
        }
      };

      img.src = e.target?.result as string;
    };

    reader.readAsDataURL(file);
  });
}
