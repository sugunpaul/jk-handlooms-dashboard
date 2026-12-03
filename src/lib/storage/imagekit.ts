/**
 * Image uploads to ImageKit.
 *
 * 1. The dashboard asks the API for a one-time upload signature (POST /api/admin/imagekit/auth).
 *    The API checks the admin session and role, and signs with the ImageKit private key, which
 *    never leaves the server.
 * 2. The browser uploads the file straight to ImageKit (with real progress events), into the
 *    folder the API chose (/jk-handlooms/products, /categories, …) under a unique file name.
 * 3. Only the returned fileId is sent back when the product is saved; the API re-reads the file's
 *    details from ImageKit, checks it lives in the JK Handlooms folder, and stores its metadata
 *    (fileId, url, filePath, size, dimensions…) in MongoDB. No image bytes are stored there.
 */
import { api, ApiError, type ImageFolder } from "../api";

export const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const MAX_BYTES = 10 * 1024 * 1024;
export const MIN_DIMENSION = 400;
export const MAX_DIMENSION = 8000;

export interface UploadedImage {
  fileId: string;
  url: string;
  filePath: string;
  name: string;
  width: number | null;
  height: number | null;
  size: number;
}

/** Type and size checks, then the pixel dimensions (decoded locally, nothing is uploaded yet). */
export async function validateImage(file: File): Promise<string | null> {
  if (!ALLOWED_TYPES.includes(file.type)) return `${file.name}: use JPG, PNG, WebP or AVIF.`;
  if (file.size > MAX_BYTES) return `${file.name}: larger than 10 MB.`;
  if (file.size === 0) return `${file.name}: the file is empty.`;
  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    bitmap.close();
    if (width < MIN_DIMENSION || height < MIN_DIMENSION) return `${file.name}: at least ${MIN_DIMENSION}×${MIN_DIMENSION} pixels needed (this is ${width}×${height}).`;
    if (width > MAX_DIMENSION || height > MAX_DIMENSION) return `${file.name}: larger than ${MAX_DIMENSION} pixels on a side.`;
  } catch {
    return `${file.name}: this image could not be read. Try exporting it again as JPG or WebP.`;
  }
  return null;
}

const safeName = (name: string) => {
  const dot = name.lastIndexOf(".");
  const base = (dot > 0 ? name.slice(0, dot) : name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 60) || "image";
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "") : "jpg";
  return `${base}.${ext}`;
};

/** Uploads one file. `onProgress` receives 0–100. Pass an AbortSignal to cancel. */
export async function uploadImage(file: File, folder: ImageFolder, onProgress: (percent: number) => void, signal?: AbortSignal): Promise<UploadedImage> {
  const auth = await api.imagekit.auth(folder);
  if (file.size > auth.maxFileSize) throw new ApiError(`${file.name}: larger than the server allows.`, 413);

  const form = new FormData();
  form.append("file", file);
  form.append("fileName", safeName(file.name));
  form.append("useUniqueFileName", "true");
  form.append("folder", auth.folder);
  form.append("publicKey", auth.publicKey);
  form.append("signature", auth.signature);
  form.append("expire", String(auth.expire));
  form.append("token", auth.token);

  return new Promise<UploadedImage>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", auth.uploadUrl);
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.min(99, Math.round((e.loaded / e.total) * 100))); };
    xhr.onload = () => {
      let body: Record<string, unknown> = {};
      try { body = JSON.parse(xhr.responseText) as Record<string, unknown>; } catch { /* non-JSON error page */ }
      if (xhr.status >= 200 && xhr.status < 300 && typeof body["fileId"] === "string") {
        onProgress(100);
        resolve({
          fileId: body["fileId"] as string,
          url: body["url"] as string,
          filePath: body["filePath"] as string,
          name: body["name"] as string,
          width: (body["width"] as number | undefined) ?? null,
          height: (body["height"] as number | undefined) ?? null,
          size: (body["size"] as number | undefined) ?? file.size,
        });
      } else {
        reject(new ApiError(`${file.name}: upload failed${typeof body["message"] === "string" ? ` (${body["message"]})` : ""}.`, xhr.status));
      }
    };
    xhr.onerror = () => reject(new ApiError(`${file.name}: upload failed. Check your connection and try again.`, 0));
    xhr.onabort = () => reject(new ApiError(`${file.name}: upload cancelled.`, 0));
    signal?.addEventListener("abort", () => xhr.abort(), { once: true });
    xhr.send(form);
  });
}

/** Removes uploads that were never saved to a record (e.g. the form was cancelled). Best effort. */
export async function discardUploads(fileIds: string[]) {
  await Promise.allSettled(fileIds.map((id) => api.imagekit.discard(id)));
}
