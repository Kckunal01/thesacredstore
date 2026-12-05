import {
  SITE_URL,
  BRAND_NAME,
  BRAND_ALTERNATE_NAME,
  BRAND_DESCRIPTION,
  BRAND_EMAIL,
  BRAND_PHONE,
  BRAND_INSTAGRAM,
  BRAND_LOGO_URL,
  DEFAULT_OG_IMAGE,
} from '../src/config.js';
import { getProductImages } from '../src/data/productImageManifest.js';

export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

export function toAbsoluteUrl(pathOrUrl) {
  if (!pathOrUrl) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const clean = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${encodeURI(clean)}`;
}

export function resolveServerProductImage(item) {
  if (!item) return DEFAULT_OG_IMAGE;
  const isBackfill =
    typeof item.image_url === 'string' &&
    item.image_url.includes('/storage/v1/object/public/product-images/backfill/');

  if (item.image_url && !isBackfill && !item.image_url.startsWith('/assets/images/')) {
    return item.image_url.trim();
  }
  const manifest = getProductImages((item.name || '').trim());
  if (manifest) return toAbsoluteUrl(manifest.thumbnail);
  if (item.image_url) return toAbsoluteUrl(item.image_url);
  return DEFAULT_OG_IMAGE;
}

export function getServerCategoryRoute(category) {
  const cat = (category || '').trim().toLowerCase();
  if (['bracelets', 'pendants', 'mala', 'malas', 'accessories'].includes(cat)) {
    return { name: 'Accessories', path: '/shop/accessories' };
  }
  if (cat === 'tumbles') {
    return { name: 'Tumbles', path: '/shop/tumbles' };
  }
  if (['crystal trees', 'trees', 'crystal pyramids', 'pyramids', 'lamps', 'household'].includes(cat)) {
    return { name: 'Household', path: '/shop/household' };
  }
  if (['cluster', 'clusters', 'sphere', 'spheres', 'points', 'crystals', 'variety crystals'].includes(cat)) {
    return { name: 'Variety Crystals', path: '/shop/variety-crystals' };
  }
  if (['charging items', 'cleaning / charging', 'utility & decor'].includes(cat)) {
    return { name: 'Cleaning / Charging', path: '/shop/cleaning-charging' };
  }
  if (cat === 'specialised crystals') {
    return { name: 'Specialised Crystals', path: '/specialised-crystals' };
  }
  if (cat === 'bundles') {
    return { name: 'Curated Bundles', path: '/bundles' };
  }
  return { name: 'Shop', path: '/shop' };
}

export function cleanSnippet(text, maxLen = 158) {
  if (!text) return '';
  const cleaned = String(text).replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trimEnd()}…`;
}

export function buildProductMetaPayload(product, type = 'product') {
  const slug = encodeURIComponent(String(product.slug || product.id).trim());
  const isBundle = type === 'bundle' || String(product.category).trim() === 'Bundles';
  const canonicalPath = isBundle ? `/bundles/${slug}` : `/product/${slug}`;
  const canonical = `${SITE_URL}${canonicalPath}`;

  const rawDesc =
    product.description ||
    product.details ||
    product.effect ||
    `${product.name} from ${BRAND_NAME}. Ethically sourced ${product.category || 'crystal'} crafted for mindful living.`;
  const description = cleanSnippet(rawDesc, 158);
  const imageUrl = resolveServerProductImage(product);
  const isAvailable =
    product.active !== false &&
    (isBundle || product.stock === null || product.stock === undefined || Number(product.stock) > 0);
  const categoryInfo = getServerCategoryRoute(product.category);

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: [imageUrl],
    description,
    ...(product.id ? { sku: String(product.id) } : {}),
    brand: { '@type': 'Brand', name: product.brand || BRAND_NAME },
    category: product.category || 'Crystals',
    offers: {
      '@type': 'Offer',
      url: canonical,
      priceCurrency: 'INR',
      price: Number(product.price) || 0,
      availability: isAvailable
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      {
        '@type': 'ListItem',
        position: 2,
        name: categoryInfo.name,
        item: `${SITE_URL}${categoryInfo.path}`,
      },
      { '@type': 'ListItem', position: 3, name: product.name, item: canonical },
    ],
  };

  const priceNum = Number(product.price) || 0;
  const bodyHtml = `
    <main style="max-width:960px;margin:0 auto;padding:120px 24px 64px;font-family:sans-serif;color:#111;">
      <p style="font-size:12px;text-transform:uppercase;letter-spacing:0.2em;">${escapeHtml(product.category || 'Crystals')}</p>
      <h1>${escapeHtml(product.name)}</h1>
      <p><strong>₹${priceNum.toLocaleString('en-IN')}</strong> — ${isAvailable ? 'In Stock' : 'Out of Stock'}</p>
      <p>${escapeHtml(description)}</p>
      <p><a href="${escapeHtml(categoryInfo.path)}">Browse ${escapeHtml(categoryInfo.name)}</a> | <a href="/shop">Shop All</a></p>
    </main>
  `.trim();

  return {
    title: isBundle
      ? `${product.name} | Curated Bundles | ${BRAND_NAME}`
      : `${product.name} | ${BRAND_NAME}`,
    description,
    canonical,
    ogType: 'product',
    ogImage: imageUrl,
    jsonLd: [productSchema, breadcrumbSchema],
    bodyHtml,
  };
}

export function buildHomeSchemas() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: BRAND_NAME,
      alternateName: BRAND_ALTERNATE_NAME,
      url: `${SITE_URL}/`,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/shop?search={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: BRAND_NAME,
      alternateName: BRAND_ALTERNATE_NAME,
      url: `${SITE_URL}/`,
      logo: BRAND_LOGO_URL,
      description: BRAND_DESCRIPTION,
      email: BRAND_EMAIL,
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: BRAND_PHONE,
        contactType: 'customer service',
        areaServed: 'IN',
        availableLanguage: ['English'],
      },
      sameAs: [BRAND_INSTAGRAM],
    },
  ];
}

export function injectSeoIntoHtml(baseHtml, meta) {
  let html = baseHtml;

  // Remove default title, description, and og:site_name so Helmet/injected tags never duplicate
  html = html.replace(/<title>[\s\S]*?<\/title>/i, '');
  html = html.replace(/<meta\s+name="description"[\s\S]*?>/i, '');
  html = html.replace(/<meta\s+property="og:site_name"[\s\S]*?>/i, '');

  const tags = [];
  if (meta.title) {
    tags.push(`<title data-rh="true">${escapeHtml(meta.title)}</title>`);
  }
  if (meta.description) {
    tags.push(`<meta data-rh="true" name="description" content="${escapeHtml(meta.description)}" />`);
  }
  if (meta.robots) {
    tags.push(`<meta data-rh="true" name="robots" content="${escapeHtml(meta.robots)}" />`);
  }
  if (meta.canonical) {
    tags.push(`<link data-rh="true" rel="canonical" href="${escapeHtml(meta.canonical)}" />`);
  }

  const ogImage = meta.ogImage || DEFAULT_OG_IMAGE;
  tags.push(`<meta data-rh="true" property="og:site_name" content="${escapeHtml(BRAND_NAME)}" />`);
  tags.push(`<meta data-rh="true" property="og:type" content="${escapeHtml(meta.ogType || 'website')}" />`);
  if (meta.title) {
    tags.push(`<meta data-rh="true" property="og:title" content="${escapeHtml(meta.title)}" />`);
  }
  if (meta.description) {
    tags.push(`<meta data-rh="true" property="og:description" content="${escapeHtml(meta.description)}" />`);
  }
  if (meta.canonical) {
    tags.push(`<meta data-rh="true" property="og:url" content="${escapeHtml(meta.canonical)}" />`);
  }
  if (ogImage) {
    tags.push(`<meta data-rh="true" property="og:image" content="${escapeHtml(ogImage)}" />`);
  }

  tags.push(`<meta data-rh="true" name="twitter:card" content="summary_large_image" />`);
  if (meta.title) {
    tags.push(`<meta data-rh="true" name="twitter:title" content="${escapeHtml(meta.title)}" />`);
  }
  if (meta.description) {
    tags.push(`<meta data-rh="true" name="twitter:description" content="${escapeHtml(meta.description)}" />`);
  }
  if (ogImage) {
    tags.push(`<meta data-rh="true" name="twitter:image" content="${escapeHtml(ogImage)}" />`);
  }

  if (Array.isArray(meta.jsonLd)) {
    for (const schema of meta.jsonLd) {
      if (schema) {
        tags.push(`<script data-rh="true" type="application/ld+json">${escapeJsonLd(schema)}</script>`);
      }
    }
  }

  html = html.replace('</head>', `  ${tags.join('\n  ')}\n</head>`);

  if (meta.bodyHtml) {
    html = html.replace('<div id="root"></div>', `<div id="root">${meta.bodyHtml}</div>`);
  }

  return html;
}
