import { supabase } from './supabase.js';
import { resolveProductImages, resolveProductImage } from '../utils/productImageResolver.js';

let cachedProducts = null;
let inFlightFetch = null;
const SESSION_CACHE_KEY = 'tss_products_cache_v1';
const SESSION_CACHE_TTL_MS = 2 * 60 * 1000;

const PRODUCT_SELECT_COLUMNS = [
  'id',
  'name',
  'slug',
  'category',
  'price',
  'original_price',
  'stamp',
  'description',
  'philosophy',
  'details',
  'origin',
  'chakra',
  'effect',
  'usage',
  'stock',
  'active',
  'featured',
  'dimensions',
  'cleansing_charging',
  'certification',
  'certification_number',
  'intentions',
  'created_at',
  'updated_at',
  'is_gift_shop',
  'is_new_arrival',
  'is_festive_offer',
  'image_url',
  'gallery_images',
  'bundle_products',
  'bundle_product_descriptions',
  'bundle_discount_percent',
  'brand',
].join(', ');

function getChakraColor(chakra) {
  const colors = {
    Root: '#C23B22',
    Heart: '#2ECC71',
    'Third Eye & Crown': '#8E44AD',
    'Third Eye': '#8E44AD',
    Crown: '#8E44AD',
    'Solar Plexus': '#F1C40F',
    Throat: '#3498DB',
    Sacral: '#E67E22',
    All: '#D5D8DC',
  };
  return colors[chakra] || '#D5D8DC';
}

function cleanDbRows(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.filter(r => r && r.slug).map(r => ({
    ...r,
    image_url: r.image_url && r.image_url.trim() ? r.image_url.trim() : undefined,
  }));
}

function mergeRow(item) {
  const images = resolveProductImages(item);
  const image = resolveProductImage(item);

  return {
    id: item.id,
    db_id: item.id,
    slug: item.slug,
    title: item.name || '',
    name: item.name || '',
    category: item.category || '',
    collection: item.collection || '',
    brand: item.brand || 'The Sacred Store',
    price: Number(item.price) || 0,
    originalPrice: item.original_price ? Number(item.original_price) : null,
    stamp: item.stamp === 'none' ? null : item.stamp,
    description: item.description || '',
    philosophy: item.philosophy || '',
    details: item.details || '',
    origin: item.origin || '',
    chakra: item.chakra || '',
    chakraColor: getChakraColor(item.chakra || ''),
    effect: item.effect || '',
    usage: item.usage || '',
    stock: item.stock !== undefined ? Number(item.stock) : 10,
    active: item.active !== undefined ? item.active : true,
    featured: item.featured !== undefined ? item.featured : false,
    visible: item.active !== undefined ? item.active : true,
    material_integrity: item.material_integrity || '',
    intentions: item.intentions || '',
    dimensions: item.dimensions || '',
    cleansing_charging: item.cleansing_charging || '',
    certification: item.certification || '',
    certification_number: item.certification_number || '',
    created_at: item.created_at || null,
    updated_at: item.updated_at || null,
    is_gift_shop: item.is_gift_shop || false,
    is_new_arrival: item.is_new_arrival || false,
    is_festive_offer: item.is_festive_offer || false,
    images,
    image,
    image_url: item.image_url || '',
    gallery_images: item.gallery_images || [],
    original_price: item.original_price || null,
    bundle_products: item.bundle_products || [],
    bundle_product_descriptions: item.bundle_product_descriptions || {},
    bundle_discount_percent: item.bundle_discount_percent || 0,
  };
}

function finalSanitize(arr) {
  return arr.filter(Boolean).filter(p => p.id && p.slug && p.title && p.category && p.price !== undefined);
}

function readSessionCache() {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(SESSION_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.data) || Date.now() - parsed.ts > SESSION_CACHE_TTL_MS) {
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function writeSessionCache(data) {
  try {
    if (typeof sessionStorage === 'undefined') return;
    sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // ignore storage quota errors
  }
}

export async function fetchProducts(forceRefetch = false) {
  if (cachedProducts && !forceRefetch) return cachedProducts;

  if (!forceRefetch) {
    const sessionCached = readSessionCache();
    if (sessionCached && sessionCached.length > 0) {
      cachedProducts = sessionCached;
      return cachedProducts;
    }
  } else {
    try {
      if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(SESSION_CACHE_KEY);
    } catch {}
  }

  if (inFlightFetch && !forceRefetch) return inFlightFetch;

  inFlightFetch = (async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select(PRODUCT_SELECT_COLUMNS)
        .order('name', { ascending: true });
      if (error) throw error;

      if (data && data.length > 0) {
        const cleanData = cleanDbRows(data);
        const dbMapped = cleanData.map(mergeRow);
        cachedProducts = finalSanitize(dbMapped);
        writeSessionCache(cachedProducts);
        return cachedProducts;
      }
      return [];
    } catch (err) {
      console.error('Supabase fetch failed:', err);
      return cachedProducts || [];
    } finally {
      inFlightFetch = null;
    }
  })();

  return inFlightFetch;
}

export async function fetchFeaturedProducts(forceRefetch = false) {
  const all = await fetchProducts(forceRefetch);
  return all.filter(p => p.featured === true);
}
