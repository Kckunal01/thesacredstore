import { createClient } from '@supabase/supabase-js';
import { SITE_URL } from '../src/config.js';
import { BLOG_POSTS } from '../src/data/blogs.js';

const MAX_URLS_PER_SITEMAP = 45000;

const STATIC_PUBLIC_ROUTES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/shop', changefreq: 'daily', priority: '0.9' },
  { path: '/shop/accessories', changefreq: 'daily', priority: '0.9' },
  { path: '/shop/tumbles', changefreq: 'daily', priority: '0.9' },
  { path: '/shop/household', changefreq: 'daily', priority: '0.9' },
  { path: '/shop/variety-crystals', changefreq: 'daily', priority: '0.9' },
  { path: '/shop/cleaning-charging', changefreq: 'daily', priority: '0.9' },
  { path: '/gift-shop', changefreq: 'weekly', priority: '0.8' },
  { path: '/new-arrivals', changefreq: 'daily', priority: '0.8' },
  { path: '/festive-offers', changefreq: 'daily', priority: '0.8' },
  { path: '/bundles', changefreq: 'weekly', priority: '0.8' },
  { path: '/specialised-crystals', changefreq: 'weekly', priority: '0.8' },
  { path: '/blogs', changefreq: 'weekly', priority: '0.7' },
  { path: '/aboutus', changefreq: 'monthly', priority: '0.7' },
  { path: '/book-a-call', changefreq: 'monthly', priority: '0.7' },
  { path: '/privacy-policy', changefreq: 'yearly', priority: '0.3' },
  { path: '/refund-policy', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms-conditions', changefreq: 'yearly', priority: '0.3' },
];

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatLastmod(dateVal) {
  if (!dateVal) return null;
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

function buildUrlEntry({ loc, lastmod, changefreq, priority }) {
  const parts = [`  <url>`, `    <loc>${escapeXml(loc)}</loc>`];
  if (lastmod) parts.push(`    <lastmod>${escapeXml(lastmod)}</lastmod>`);
  if (changefreq) parts.push(`    <changefreq>${escapeXml(changefreq)}</changefreq>`);
  if (priority) parts.push(`    <priority>${escapeXml(priority)}</priority>`);
  parts.push(`  </url>`);
  return parts.join('\n');
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).send('Method Not Allowed');
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error('Sitemap error: missing Supabase credentials');
    return res.status(503).send('Service Unavailable');
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data: products, error } = await supabase
      .from('products')
      .select('id, slug, name, category, price, active, created_at, updated_at')
      .order('updated_at', { ascending: false, nullsFirst: false });

    if (error) {
      console.error('Sitemap Supabase query error:', error);
      res.setHeader('Retry-After', '300');
      return res.status(503).send('Database temporarily unavailable');
    }

    const seen = new Set();
    const entries = [];

    const addEntry = (path, opts = {}) => {
      const normalizedPath = path === '/' ? '/' : path.replace(/\/+$/, '');
      const loc = `${SITE_URL}${normalizedPath}`;
      if (seen.has(loc)) return;
      seen.add(loc);
      entries.push({ loc, ...opts });
    };

    // 1. Static public routes
    for (const route of STATIC_PUBLIC_ROUTES) {
      addEntry(route.path, {
        changefreq: route.changefreq,
        priority: route.priority,
      });
    }

    // 2. Canonical Blog Post URLs
    for (const post of BLOG_POSTS) {
      addEntry(`/blogs/${post.slug}`, {
        lastmod: formatLastmod(post.publishedAt),
        changefreq: 'monthly',
        priority: '0.7',
      });
    }

    // 3. Active, valid Products and Curated Bundles from Supabase
    const validRows = Array.isArray(products)
      ? products.filter(
          (p) =>
            p &&
            p.active !== false &&
            p.id &&
            p.slug &&
            String(p.slug).trim() !== '' &&
            p.name &&
            String(p.name).trim() !== '' &&
            p.category &&
            p.price !== null &&
            p.price !== undefined
        )
      : [];

    for (const item of validRows) {
      const cleanSlug = encodeURIComponent(String(item.slug).trim());
      const lastmod = formatLastmod(item.updated_at || item.created_at);
      if (String(item.category).trim() === 'Bundles') {
        addEntry(`/bundles/${cleanSlug}`, {
          lastmod,
          changefreq: 'weekly',
          priority: '0.8',
        });
      } else {
        addEntry(`/product/${cleanSlug}`, {
          lastmod,
          changefreq: 'weekly',
          priority: '0.8',
        });
      }
    }

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader(
      'Cache-Control',
      'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400'
    );

    // Support sitemap index if catalog ever exceeds MAX_URLS_PER_SITEMAP
    const pageParam = req.query?.page ? parseInt(req.query.page, 10) : null;
    if (entries.length > MAX_URLS_PER_SITEMAP) {
      const totalPages = Math.ceil(entries.length / MAX_URLS_PER_SITEMAP);
      if (!pageParam || pageParam < 1 || pageParam > totalPages) {
        const sitemapsXml = Array.from({ length: totalPages }, (_, i) => {
          return `  <sitemap>\n    <loc>${escapeXml(`${SITE_URL}/sitemap.xml?page=${i + 1}`)}</loc>\n  </sitemap>`;
        }).join('\n');
        const indexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapsXml}\n</sitemapindex>\n`;
        return res.status(200).send(indexXml);
      }
      const slice = entries.slice(
        (pageParam - 1) * MAX_URLS_PER_SITEMAP,
        pageParam * MAX_URLS_PER_SITEMAP
      );
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${slice.map(buildUrlEntry).join('\n')}\n</urlset>\n`;
      return res.status(200).send(xml);
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.map(buildUrlEntry).join('\n')}\n</urlset>\n`;

    return res.status(200).send(xml);
  } catch (err) {
    console.error('Unhandled sitemap error:', err);
    res.setHeader('Retry-After', '300');
    return res.status(500).send('Internal Server Error');
  }
}
