export const MAX_IMAGES_PER_TURF = 8;
export const MAX_TURF_FILES_PER_BATCH = 5;
export const MAX_TURF_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_TURF_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export function validateTurfImageBatch(
  files: File[],
  existingCount: number,
  maxTotal: number = MAX_IMAGES_PER_TURF,
): string | null {
  if (files.length === 0) return null;

  if (files.length > MAX_TURF_FILES_PER_BATCH) {
    return `You can upload at most ${MAX_TURF_FILES_PER_BATCH} images at a time.`;
  }

  const remaining = Math.max(0, maxTotal - existingCount);
  if (existingCount + files.length > maxTotal) {
    return `A turf can have at most ${maxTotal} images (${remaining} slots remaining).`;
  }

  for (const file of files) {
    if (!ALLOWED_TURF_IMAGE_TYPES.has(file.type)) {
      return "Only JPEG, PNG, and WebP images are allowed.";
    }
    if (file.size > MAX_TURF_IMAGE_BYTES) {
      return `"${file.name}" exceeds the 5 MB file limit.`;
    }
  }

  return null;
}
