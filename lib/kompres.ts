// Gambar: WebP lossless (Chrome, kualitas 1), sisi maks 1080px. Pakai file asli jika sudah lebih kecil.
export async function kompresGambar(file: File, maks = 1080): Promise<Blob> {
  const img = await createImageBitmap(file);
  const skala = Math.min(1, maks / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * skala);
  c.height = Math.round(img.height * skala);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  const hasil = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/webp", 1));
  return hasil && (skala < 1 || hasil.size < file.size) ? hasil : file;
}
