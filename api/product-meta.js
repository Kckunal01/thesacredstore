import { createClient } from '@supabase/supabase-js';
import { buildProductMetaPayload, injectSeoIntoHtml } from './_seoTemplate.js';
import { BRAND_NAME } from '../src/config.js';
import { SHELL_HTML } from './_shellHtml.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).send('Method Not Allowed');
  }

  const slug = String(req.query?.slug || '').trim();
  const type = String(req.query?.type || 'product').trim();

  if (!slug) {
    const html = injectSeoIntoHtml(SHELL_HTML, {
      title: `Page Not Found | ${BRAND_NAME}`,
      description: 'The requested page could not be found.',
      robots: 'noindex, nofollow',
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(404).send(html);
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(SHELL_HTML);
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);

    let { data: product, error } = await supabase
      .from('products')
      .select('id, name, slug, category, price, original_price, stock, active, description, details, effect, image_url, brand')
      .eq('slug', slug)
      .maybeSingle();

    // Fallback: only query by UUID id if slug looks like a valid UUID
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
    if (!product && !error && isUuid) {
      const byId = await supabase
        .from('products')
        .select('id, name, slug, category, price, original_price, stock, active, description, details, effect, image_url, brand')
        .eq('id', slug)
        .maybeSingle();
      product = byId.data;
      error = byId.error;
    }

    if (error) {
      console.error('product-meta Supabase error:', error);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(200).send(SHELL_HTML);
    }

    if (!product || product.active === false) {
      const notFoundHtml = injectSeoIntoHtml(SHELL_HTML, {
        title: `Product Not Found | ${BRAND_NAME}`,
        description: `The requested product could not be found at ${BRAND_NAME}.`,
        robots: 'noindex, nofollow',
      });
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
      return res.status(404).send(notFoundHtml);
    }

    const meta = buildProductMetaPayload(product, type);
    const html = injectSeoIntoHtml(SHELL_HTML, meta);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader(
      'Cache-Control',
      'public, max-age=0, s-maxage=600, stale-while-revalidate=3600'
    );
    return res.status(200).send(html);
  } catch (err) {
    console.error('Unhandled error in product-meta:', err);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(SHELL_HTML);
  }
}
