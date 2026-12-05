/**
 * Centralized Product Image Resolver
 *
 * Priority:
 * 1. Custom Admin-uploaded DB URLs (non-backfill)
 * 2. Local WebP Manifest lookup by product name (fast CDN WebP + 480w thumbnails)
 * 3. Backfill DB fields (image_url, gallery_images, images)
 * 4. Placeholder fallback
 */

import { getProductImages } from '../data/productImageManifest';

const DEFAULT_PLACEHOLDER = '/assets/images/placeholder.webp';

function isBackfillUrl(url) {
  return typeof url === 'string' && url.includes('/storage/v1/object/public/product-images/backfill/');
}

function collectDbImages(item) {
  const dbImages = [];
  if (item.image_url && typeof item.image_url === 'string' && item.image_url.trim()) {
    dbImages.push(item.image_url.trim());
  }
  if (item.imageUrl && item.imageUrl !== item.image_url) {
    dbImages.push(item.imageUrl);
  }

  if (item.gallery_images) {
    if (Array.isArray(item.gallery_images)) {
      item.gallery_images.forEach(img => {
        if (img && typeof img === 'string' && img.trim()) dbImages.push(img.trim());
      });
    } else if (typeof item.gallery_images === 'string') {
      try {
        const parsed = JSON.parse(item.gallery_images);
        if (Array.isArray(parsed)) {
          parsed.forEach(img => {
            if (img && typeof img === 'string' && img.trim()) dbImages.push(img.trim());
          });
        }
      } catch {
        if (item.gallery_images.trim()) dbImages.push(item.gallery_images.trim());
      }
    }
  }

  if (item.images && Array.isArray(item.images)) {
    item.images.forEach(img => {
      if (img && typeof img === 'string' && img.trim()) dbImages.push(img.trim());
    });
  }

  return [...new Set(dbImages)];
}

/**
 * Resolves the product gallery images.
 * @param {Object} item - Product object with at least `name` or DB image fields.
 * @returns {string[]} Array of image URLs.
 */
export function resolveProductImages(item) {
  if (!item) return [DEFAULT_PLACEHOLDER];

  const dbImages = collectDbImages(item);
  const hasCustomUpload = dbImages.some(url => !isBackfillUrl(url) && !url.startsWith('/assets/images/'));

  if (hasCustomUpload) {
    return dbImages;
  }

  const productName = (item.name || item.title || '').trim();
  const manifest = getProductImages(productName);
  if (manifest) return [...manifest.gallery];

  if (dbImages.length > 0) return dbImages;

  return [DEFAULT_PLACEHOLDER];
}

/**
 * Resolves the single primary/thumbnail image for a product.
 * @param {Object} item - Product object.
 * @returns {string} Primary image URL.
 */
export function resolveProductImage(item) {
  if (!item) return DEFAULT_PLACEHOLDER;

  if (
    item.image_url &&
    typeof item.image_url === 'string' &&
    item.image_url.trim() &&
    !isBackfillUrl(item.image_url) &&
    !item.image_url.startsWith('/assets/images/')
  ) {
    return item.image_url.trim();
  }

  const productName = (item.name || item.title || '').trim();
  const manifest = getProductImages(productName);
  if (manifest) return manifest.thumbnail;

  if (item.image_url && typeof item.image_url === 'string' && item.image_url.trim()) {
    return item.image_url.trim();
  }

  const images = resolveProductImages(item);
  return images[0] || DEFAULT_PLACEHOLDER;
}

/**
 * Returns responsive srcSet + fallback src for local WebP product assets.
 * @param {string} src - Resolved image URL.
 * @returns {{ src: string, srcSet?: string }}
 */
export function getResponsiveImageProps(src) {
  if (!src || typeof src !== 'string') {
    return { src: DEFAULT_PLACEHOLDER };
  }
  if (
    src.startsWith('/assets/images/') &&
    src.endsWith('.webp') &&
    !src.endsWith('-480.webp') &&
    !src.endsWith('@2x.webp') &&
    !src.endsWith('placeholder.webp')
  ) {
    const thumb480 = src.replace(/\.webp$/, '-480.webp');
    return {
      src: thumb480,
      srcSet: `${encodeURI(thumb480)} 480w, ${encodeURI(src)} 1120w`,
    };
  }
  return { src };
}
