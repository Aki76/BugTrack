// Convert the file to a data URL so it can travel in the JSON request.
export function readScreenshot(file) {
  if (file.size > 2000000) throw new Error("Choose an image up to 2 MB");
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read this image"));
    reader.readAsDataURL(file);
  });
}
