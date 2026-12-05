// api/google-merchant-feed.js
// Public Google Merchant Center RSS 2.0 XML product feed
// Endpoint: /api/google-merchant-feed

import { createClient } from '@supabase/supabase-js';
import { SITE_URL, BRAND_NAME } from '../src/config.js';
import { resolveServerProductImage } from './_seoTemplate.js';

function escapeXml(val) {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function mapGoogleCategory(category) {
  const cat = (category || '').trim().toLowerCase();
  if (['bracelets', 'pendants', 'mala', 'malas', 'accessories'].includes(cat)) {
    return 'Apparel & Accessories > Jewelry';
  }
  if (['crystal trees', 'trees', 'crystal pyramids', 'pyramids', 'lamps', 'utility & decor'].includes(cat)) {
    return 'Home & Garden > Decor';
  }
  return 'Arts & Entertainment > Hobbies & Creative Arts > Collectibles > Rocks & Fossils';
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
    return res.status(500).json({ error: 'Database credentials missing' });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data: products, error } = await supabase
      .from('products')
      .select('id, name, description, details, category, price, original_price, stock, active, slug, image_url, brand')
      .order('name', { ascending: true });

    if (error) {
      console.error('Supabase error in google-merchant-feed:', error);
      return res.status(502).json({ error: 'Failed to retrieve products' });
    }

    const activeProducts = (Array.isArray(products) ? products : []).filter(
      (p) => p && p.active !== false && p.id && p.name && p.slug && p.price !== null && p.price !== undefined
    );

    const itemsXml = activeProducts
      .map((p) => {
        const isBundle = String(p.category || '').trim() === 'Bundles';
        const link = isBundle
          ? `${SITE_URL}/bundles/${encodeURIComponent(String(p.slug).trim())}`
          : `${SITE_URL}/product/${encodeURIComponent(String(p.slug).trim())}`;
        const imageLink = resolveServerProductImage(p);
        const isAvailable =
          p.stock === null || p.stock === undefined || Number(p.stock) > 0;
        const availability = isAvailable ? 'in_stock' : 'out_of_stock';
        const priceNum = Number(p.price) || 0;
        const desc = escapeXml(p.description || p.details || p.name);
        const googleCat = mapGoogleCategory(p.category);
        const brand = escapeXml(p.brand || BRAND_NAME);

        return `    <item>
      <g:id>${escapeXml(p.id)}</g:id>
      <g:title>${escapeXml(p.name)}</g:title>
      <g:description>${desc}</g:description>
      <g:link>${escapeXml(link)}</g:link>
      <g:image_link>${escapeXml(imageLink)}</g:image_link>
      <g:condition>new</g:condition>
      <g:availability>${availability}</g:availability>
      <g:price>${priceNum.toFixed(2)} INR</g:price>
      <g:brand>${brand}</g:brand>
      <g:product_type>${escapeXml(p.category || 'Crystals')}</g:product_type>
      <g:google_product_category>${escapeXml(googleCat)}</g:google_product_category>
      <g:identifier_exists>no</g:identifier_exists>
    </item>`;
      })
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>${escapeXml(BRAND_NAME)} Product Feed</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>Curated crystals, spiritual jewellery and meaningful gifts from ${escapeXml(BRAND_NAME)}.</description>
${itemsXml}
  </channel>
</rss>
`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader(
      'Cache-Control',
      'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400'
    );
    return res.status(200).send(xml);
  } catch (err) {
    console.error('Unhandled error in google-merchant-feed:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
