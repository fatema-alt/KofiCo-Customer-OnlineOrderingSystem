/**
 * Menu item images are stored on the Positive backend at /uploads/menu/{filename}.
 * In dev, Vite proxies /uploads → localhost:8080.
 * For production, set VITE_MEDIA_BASE_URL to your backend origin if needed.
 */
const MEDIA_BASE = (import.meta.env.VITE_MEDIA_BASE_URL ?? "").replace(/\/$/, "");

export function getMenuImageUrl(image) {
  if (!image) return null;
  if (image.startsWith("http://") || image.startsWith("https://")) return image;
  return `${MEDIA_BASE}/uploads/menu/${image}`;
}
