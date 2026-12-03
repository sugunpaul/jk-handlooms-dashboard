// Image storage adapter — target: Cloudflare R2.
// Production flow: the browser asks the jk-handlooms API for a presigned PUT URL
// (signed with R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY, server-only), uploads the file
// straight to R2, then saves { url, key, alt, sortOrder, isPrimary } on the product.
// Until R2 credentials are added, uploads stay in this browser session (preview only).

export const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const MAX_BYTES = 10 * 1024 * 1024;

export function imageKey(weave: string, slug: string, index: number) {
  const w = weave.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "uncategorised";
  const s = slug || "untitled";
  return `products/${w}/${s}/${index === 0 ? "main" : `image-${index + 1}`}.webp`;
}

export function validateImage(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) return `${file.name}: use JPG, PNG, WebP or AVIF.`;
  if (file.size > MAX_BYTES) return `${file.name}: larger than 10MB.`;
  return null;
}

export async function uploadImage(file: File, key: string, onProgress: (p: number) => void): Promise<{ url: string; key: string }> {
  // TODO(R2): replace with presigned PUT via XMLHttpRequest for real progress events.
  for (let p = 10; p <= 100; p += 15) { await new Promise((r) => setTimeout(r, 90)); onProgress(Math.min(p, 100)); }
  return { url: URL.createObjectURL(file), key };
}
