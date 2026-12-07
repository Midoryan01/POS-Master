import fs from "fs/promises";
import path from "path";
import { UTApi } from "uploadthing/server";

export const utapi = new UTApi();

const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

/**
 * Mengekstrak file key dari URL UploadThing (*.ufs.sh/f/<key> atau utfs.io/f/<key>).
 */
export function extractUploadThingKey(
  url: string | null | undefined
): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (
      !parsed.hostname.endsWith(".ufs.sh") &&
      parsed.hostname !== "utfs.io"
    ) {
      return null;
    }
    const match = parsed.pathname.match(/\/f\/([^/?#]+)/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

/**
 * Mengunggah File langsung dari server ke UploadThing (fallback jika request mengirim FormData File).
 */
export async function uploadProductImageToUploadThing(
  file: File
): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Format gambar harus JPG, PNG, atau WEBP.");
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error("Ukuran gambar maksimal 2MB.");
  }

  const uploaded = await utapi.uploadFiles(file);
  if (uploaded.error || !uploaded.data) {
    throw new Error(
      uploaded.error?.message || "Gagal mengunggah gambar ke UploadThing."
    );
  }

  return uploaded.data.ufsUrl;
}

/**
 * Menghapus file gambar lama dari UploadThing (atau file lokal legacy di /images/products/).
 */
export async function deleteStoredProductImage(
  url: string | null | undefined
): Promise<void> {
  if (!url) return;

  const utKey = extractUploadThingKey(url);
  if (utKey) {
    try {
      await utapi.deleteFiles(utKey);
    } catch (error) {
      console.warn(`Gagal menghapus file UploadThing (${utKey}):`, error);
    }
    return;
  }

  // Bersihkan file lokal lama jika ada produk sebelum migrasi ke UploadThing
  if (url.startsWith("/images/products/")) {
    try {
      const relativePath = url.replace(/^\/+/, "");
      await fs.unlink(path.join(process.cwd(), "public", relativePath));
    } catch (unlinkError: any) {
      if (unlinkError?.code !== "ENOENT") {
        console.warn(`Gagal menghapus gambar lokal (${url}):`, unlinkError);
      }
    }
  }
}
