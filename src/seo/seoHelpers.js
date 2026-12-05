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
} from '../config';
import { resolveProductImage } from '../utils/productImageResolver';

export function toAbsoluteUrl(pathOrUrl) {
  if (!pathOrUrl) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const clean = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${encodeURI(clean)}`;
}

export function buildCanonicalUrl(path = '/') {
  if (!path || path === '/') return `${SITE_URL}/`;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized.replace(/\/+$/, '')}`;
}

export function getCategoryRouteInfo(category) {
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

export function getPageSEO({
  title,
  description,
  slug = '/',
  ogImage = DEFAULT_OG_IMAGE,
  ogType = 'website',
  robots,
  jsonLd,
}) {
  const canonical = buildCanonicalUrl(slug);
  const absImage = toAbsoluteUrl(ogImage);
  return {
    title,
    description,
    canonical,
    robots,
    ogType,
    ogTitle: title,
    ogDescription: description,
    ogUrl: canonical,
    ogImage: absImage,
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: absImage,
    jsonLd,
  };
}

export function getHomeSEO() {
  const websiteSchema = {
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
  };

  const organizationSchema = {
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
  };

  return getPageSEO({
    title: `${BRAND_NAME} | Crystals, Spiritual Jewellery & Gifts`,
    description:
      'Discover thoughtfully curated crystals, spiritual jewellery and meaningful gifts at The Sacred Store. Explore crystal bracelets, gemstones, home decor and more.',
    slug: '/',
    jsonLd: [websiteSchema, organizationSchema],
  });
}

const CATEGORY_SEO_MAP = {
  '/shop': {
    title: `Shop Crystals, Spiritual Jewellery & Sacred Gifts | ${BRAND_NAME}`,
    description:
      'Explore all curated crystals, gemstone bracelets, pendants, crystal trees, pyramids, and meaningful gifts at The Sacred Store.',
    crumbName: 'Shop',
  },
  '/shop/accessories': {
    title: `Crystal Bracelets, Pendants & Spiritual Jewellery | ${BRAND_NAME}`,
    description:
      'Shop handcrafted crystal bracelets, gemstone pendants, sacred malas, and ritual coins designed for daily wear and intention.',
    crumbName: 'Accessories',
  },
  '/shop/tumbles': {
    title: `Crystal Tumbles & Polished Gemstones | ${BRAND_NAME}`,
    description:
      'Pocket-sized natural crystal tumbles including Amethyst, Citrine, Rose Quartz, Selenite, and Black Tourmaline for everyday mindfulness.',
    crumbName: 'Tumbles',
  },
  '/shop/household': {
    title: `Crystal Trees, Pyramids & Spiritual Home Decor | ${BRAND_NAME}`,
    description:
      'Elevate your living and workspaces with handcrafted crystal trees, pyramids, and ambient gemstone lamps from The Sacred Store.',
    crumbName: 'Household',
  },
  '/shop/variety-crystals': {
    title: `Raw Crystal Clusters, Spheres & Generator Points | ${BRAND_NAME}`,
    description:
      'Discover ethically sourced raw crystal clusters, spheres, freeforms, and points curated for grounding, clarity, and sacred spaces.',
    crumbName: 'Variety Crystals',
  },
  '/shop/cleaning-charging': {
    title: `Selenite Charging Plates, Bowls & Cleansing Tools | ${BRAND_NAME}`,
    description:
      'Keep your crystals clear and aligned with authentic Selenite charging plates, cleansing bowls, towers, and singing bowls.',
    crumbName: 'Cleaning & Charging',
  },
  '/gift-shop': {
    title: `Meaningful Crystal Gifts & Spiritual Gift Shop | ${BRAND_NAME}`,
    description:
      'Find thoughtful crystal gifts, luxury spiritual jewellery, and curated keepsakes ready for meaningful gifting.',
    crumbName: 'Gift Shop',
  },
  '/new-arrivals': {
    title: `New Arrivals — Latest Crystals & Jewellery | ${BRAND_NAME}`,
    description:
      'Browse the newest natural crystals, gemstone bracelets, and spiritual decor arrivals at The Sacred Store.',
    crumbName: 'New Arrivals',
  },
  '/festive-offers': {
    title: `Festive Offers on Crystals & Spiritual Gifts | ${BRAND_NAME}`,
    description:
      'Explore seasonal celebratory savings on curated crystals, bracelets, crystal trees, and spiritual gift sets.',
    crumbName: 'Festive Offers',
  },
  '/specialised-crystals': {
    title: `Specialised Crystal Combinations | ${BRAND_NAME}`,
    description:
      'High-potency crystal combinations curated for focused life intentions at The Sacred Store.',
    crumbName: 'Specialised Crystals',
  },
};

export function getCategorySEO({ path = '/shop', subcategory = null, searchQuery = '' }) {
  const base = CATEGORY_SEO_MAP[path] || CATEGORY_SEO_MAP['/shop'];

  if (searchQuery && searchQuery.trim()) {
    return getPageSEO({
      title: `Search: ${searchQuery.trim()} | ${BRAND_NAME}`,
      description: `Search results for "${searchQuery.trim()}" at ${BRAND_NAME}.`,
      slug: path,
      robots: 'noindex, follow',
    });
  }

  const title = subcategory
    ? `${subcategory} — ${base.crumbName} | ${BRAND_NAME}`
    : base.title;

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: base.crumbName, item: buildCanonicalUrl(path) },
    ],
  };

  return getPageSEO({
    title,
    description: base.description,
    slug: path,
    robots: subcategory ? 'noindex, follow' : undefined,
    jsonLd: [breadcrumb],
  });
}

function cleanSnippet(text, maxLen = 158) {
  if (!text) return '';
  const cleaned = String(text).replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trimEnd()}…`;
}

export function getProductSEO(product) {
  const slug = product.slug || product.id;
  const canonical = buildCanonicalUrl(`/product/${slug}`);
  const rawDesc =
    product.description ||
    product.details ||
    product.effect ||
    `${product.name} from ${BRAND_NAME}. Ethically sourced ${product.category || 'crystal'} crafted for mindful living.`;
  const description = cleanSnippet(rawDesc, 158);
  const imageUrl = toAbsoluteUrl(resolveProductImage(product));
  const isAvailable =
    product.active !== false &&
    (product.stock === null || product.stock === undefined || Number(product.stock) > 0);
  const categoryInfo = getCategoryRouteInfo(product.category);

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: (product.images && product.images.length > 0
      ? product.images.map(toAbsoluteUrl)
      : [imageUrl]),
    description,
    ...(product.id ? { sku: String(product.id) } : {}),
    brand: {
      '@type': 'Brand',
      name: product.brand || BRAND_NAME,
    },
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
        item: buildCanonicalUrl(categoryInfo.path),
      },
      { '@type': 'ListItem', position: 3, name: product.name, item: canonical },
    ],
  };

  return getPageSEO({
    title: `${product.name} | ${BRAND_NAME}`,
    description,
    slug: `/product/${slug}`,
    ogImage: imageUrl,
    ogType: 'product',
    jsonLd: [productSchema, breadcrumbSchema],
  });
}

export function getBundleSEO(bundle, coverImageOverride = '') {
  const slug = bundle.slug || bundle.id;
  const canonical = buildCanonicalUrl(`/bundles/${slug}`);
  const description = cleanSnippet(
    bundle.description ||
      `${bundle.name} — thoughtfully curated crystal bundle from ${BRAND_NAME}.`,
    158
  );
  const imageUrl = toAbsoluteUrl(
    coverImageOverride || bundle.imageUrl || bundle.image_url
  );
  const isAvailable = bundle.active !== false;

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: bundle.name,
    image: [imageUrl],
    description,
    ...(bundle.id ? { sku: String(bundle.id) } : {}),
    brand: { '@type': 'Brand', name: BRAND_NAME },
    category: 'Bundles',
    offers: {
      '@type': 'Offer',
      url: canonical,
      priceCurrency: 'INR',
      price: Number(bundle.price) || 0,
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
        name: 'Curated Bundles',
        item: buildCanonicalUrl('/bundles'),
      },
      { '@type': 'ListItem', position: 3, name: bundle.name, item: canonical },
    ],
  };

  return getPageSEO({
    title: `${bundle.name} | Curated Bundles | ${BRAND_NAME}`,
    description,
    slug: `/bundles/${slug}`,
    ogImage: imageUrl,
    ogType: 'product',
    jsonLd: [productSchema, breadcrumbSchema],
  });
}

export function getBlogSEO(post) {
  const canonical = buildCanonicalUrl(`/blogs/${post.slug}`);
  const description = cleanSnippet(post.excerpt || post.title, 158);
  const imageUrl = toAbsoluteUrl(post.coverImage || post.fallbackImage);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description,
    image: [imageUrl],
    author: {
      '@type': 'Organization',
      name: post.author || BRAND_NAME,
    },
    publisher: {
      '@type': 'Organization',
      name: BRAND_NAME,
      logo: {
        '@type': 'ImageObject',
        url: BRAND_LOGO_URL,
      },
    },
    ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
    mainEntityOfPage: canonical,
    url: canonical,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blogs & Insights',
        item: buildCanonicalUrl('/blogs'),
      },
      { '@type': 'ListItem', position: 3, name: post.title, item: canonical },
    ],
  };

  return {
    ...getPageSEO({
      title: `${post.title} | ${BRAND_NAME}`,
      description,
      slug: `/blogs/${post.slug}`,
      ogImage: imageUrl,
      ogType: 'article',
      jsonLd: [articleSchema, breadcrumbSchema],
    }),
    articlePublishedTime: post.publishedAt,
    articleAuthor: post.author || BRAND_NAME,
  };
}
