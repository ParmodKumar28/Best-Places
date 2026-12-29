const MAX_SIDE = 1600;

// Makes a photo small enough to upload quickly. Redrawing it also drops hidden
// details such as the exact spot where it was taken.
const shrink = async (file) => {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff"; // behind see-through images
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("empty");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
};

export const preparePhotos = async (files) => {
  try {
    return await Promise.all([...files].map(shrink));
  } catch {
    throw new Error("One of those photos could not be opened. Try a JPG or PNG.");
  }
};
