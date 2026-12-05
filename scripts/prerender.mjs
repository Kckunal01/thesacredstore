import fs from 'fs';
import path from 'path';
import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { SITE_URL, BRAND_NAME, DEFAULT_OG_IMAGE } from '../src/config.js';
import { BLOG_POSTS } from '../src/data/blogs.js';
import {
  buildHomeSchemas,
  buildProductMetaPayload,
  escapeHtml,
  injectSeoIntoHtml,
  toAbsoluteUrl,
} from '../api/_seoTemplate.js';

const DIST_DIR = path.resolve('dist');
const BASE_HTML_PATH = path.join(DIST_DIR, 'index.html');

function writeRouteHtml(routePath, html) {
  const clean = routePath === '/' ? '' : routePath.replace(/^\/+|\/+$/g, '');
  const outDir = clean ? path.join(DIST_DIR, clean) : DIST_DIR;
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf-8');
}

function getStaticPagesMeta() {
  const crumb = (name, p) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name, item: `${SITE_URL}${p}` },
    ],
  });

  return [
    {
      path: '/',
      title: `${BRAND_NAME} | Crystals, Spiritual Jewellery & Gifts`,
      description:
        'Discover thoughtfully curated crystals, spiritual jewellery and meaningful gifts at The Sacred Store. Explore crystal bracelets, gemstones, home decor and more.',
      canonical: `${SITE_URL}/`,
      jsonLd: buildHomeSchemas(),
      bodyHtml: `<main style="max-width:1024px;margin:0 auto;padding:120px 24px;font-family:sans-serif;color:#111;"><h1>The Sacred Store — Crystals, Spiritual Jewellery &amp; Gifts</h1><p>Discover thoughtfully curated crystals, spiritual jewellery and meaningful gifts at The Sacred Store.</p><nav><a href="/shop">Shop All</a> | <a href="/shop/accessories">Accessories</a> | <a href="/shop/tumbles">Tumbles</a> | <a href="/shop/household">Household</a> | <a href="/shop/variety-crystals">Variety Crystals</a> | <a href="/shop/cleaning-charging">Cleaning &amp; Charging</a> | <a href="/bundles">Curated Bundles</a> | <a href="/blogs">Blogs</a> | <a href="/aboutus">About Us</a></nav></main>`,
    },
    {
      path: '/shop',
      title: `Shop Crystals, Spiritual Jewellery & Sacred Gifts | ${BRAND_NAME}`,
      description:
        'Explore all curated crystals, gemstone bracelets, pendants, crystal trees, pyramids, and meaningful gifts at The Sacred Store.',
      canonical: `${SITE_URL}/shop`,
      jsonLd: [crumb('Shop', '/shop')],
      bodyHtml: `<main style="max-width:1024px;margin:0 auto;padding:120px 24px;font-family:sans-serif;color:#111;"><h1>Shop Sacred Crystals &amp; Jewellery</h1><p>Authentic spiritual tools, intentional jewellery, and energised crystals.</p></main>`,
    },
    {
      path: '/shop/accessories',
      title: `Crystal Bracelets, Pendants & Spiritual Jewellery | ${BRAND_NAME}`,
      description:
        'Shop handcrafted crystal bracelets, gemstone pendants, sacred malas, and ritual coins designed for daily wear and intention.',
      canonical: `${SITE_URL}/shop/accessories`,
      jsonLd: [crumb('Accessories', '/shop/accessories')],
      bodyHtml: `<main style="max-width:1024px;margin:0 auto;padding:120px 24px;font-family:sans-serif;color:#111;"><h1>Accessories — Crystal Bracelets, Pendants &amp; Malas</h1><p>Intentional bracelets, pendants, sacred malas, and ritual jube coins.</p></main>`,
    },
    {
      path: '/shop/tumbles',
      title: `Crystal Tumbles & Polished Gemstones | ${BRAND_NAME}`,
      description:
        'Pocket-sized natural crystal tumbles including Amethyst, Citrine, Rose Quartz, Selenite, and Black Tourmaline for everyday mindfulness.',
      canonical: `${SITE_URL}/shop/tumbles`,
      jsonLd: [crumb('Tumbles', '/shop/tumbles')],
      bodyHtml: `<main style="max-width:1024px;margin:0 auto;padding:120px 24px;font-family:sans-serif;color:#111;"><h1>Crystal Tumbles &amp; Gemstones</h1><p>Pocket-sized, polished gemstone tumbles for daily energetic alignment.</p></main>`,
    },
    {
      path: '/shop/household',
      title: `Crystal Trees, Pyramids & Spiritual Home Decor | ${BRAND_NAME}`,
      description:
        'Elevate your living and workspaces with handcrafted crystal trees, pyramids, and ambient gemstone lamps from The Sacred Store.',
      canonical: `${SITE_URL}/shop/household`,
      jsonLd: [crumb('Household', '/shop/household')],
      bodyHtml: `<main style="max-width:1024px;margin:0 auto;padding:120px 24px;font-family:sans-serif;color:#111;"><h1>Household — Crystal Trees, Pyramids &amp; Lamps</h1><p>Handcrafted crystal trees, pyramids, and ambient lamps to anchor harmony in your home.</p></main>`,
    },
    {
      path: '/shop/variety-crystals',
      title: `Raw Crystal Clusters, Spheres & Generator Points | ${BRAND_NAME}`,
      description:
        'Discover ethically sourced raw crystal clusters, spheres, freeforms, and points curated for grounding, clarity, and sacred spaces.',
      canonical: `${SITE_URL}/shop/variety-crystals`,
      jsonLd: [crumb('Variety Crystals', '/shop/variety-crystals')],
      bodyHtml: `<main style="max-width:1024px;margin:0 auto;padding:120px 24px;font-family:sans-serif;color:#111;"><h1>Variety Crystals — Clusters, Spheres &amp; Points</h1><p>Raw crystal clusters, sacred spheres, and energy generator points.</p></main>`,
    },
    {
      path: '/shop/cleaning-charging',
      title: `Selenite Charging Plates, Bowls & Cleansing Tools | ${BRAND_NAME}`,
      description:
        'Keep your crystals clear and aligned with authentic Selenite charging plates, cleansing bowls, towers, and singing bowls.',
      canonical: `${SITE_URL}/shop/cleaning-charging`,
      jsonLd: [crumb('Cleaning & Charging', '/shop/cleaning-charging')],
      bodyHtml: `<main style="max-width:1024px;margin:0 auto;padding:120px 24px;font-family:sans-serif;color:#111;"><h1>Cleaning &amp; Charging</h1><p>Selenite charging plates, cleansing bowls, and sound healing tools.</p></main>`,
    },
    {
      path: '/gift-shop',
      title: `Meaningful Crystal Gifts & Spiritual Gift Shop | ${BRAND_NAME}`,
      description:
        'Find thoughtful crystal gifts, luxury spiritual jewellery, and curated keepsakes ready for meaningful gifting.',
      canonical: `${SITE_URL}/gift-shop`,
      jsonLd: [crumb('Gift Shop', '/gift-shop')],
      bodyHtml: `<main style="max-width:1024px;margin:0 auto;padding:120px 24px;font-family:sans-serif;color:#111;"><h1>Gift Shop</h1><p>Thoughtfully curated crystal gifts and spiritual keepsakes.</p></main>`,
    },
    {
      path: '/new-arrivals',
      title: `New Arrivals — Latest Crystals & Jewellery | ${BRAND_NAME}`,
      description:
        'Browse the newest natural crystals, gemstone bracelets, and spiritual decor arrivals at The Sacred Store.',
      canonical: `${SITE_URL}/new-arrivals`,
      jsonLd: [crumb('New Arrivals', '/new-arrivals')],
      bodyHtml: `<main style="max-width:1024px;margin:0 auto;padding:120px 24px;font-family:sans-serif;color:#111;"><h1>New Arrivals</h1></main>`,
    },
    {
      path: '/festive-offers',
      title: `Festive Offers on Crystals & Spiritual Gifts | ${BRAND_NAME}`,
      description:
        'Explore seasonal celebratory savings on curated crystals, bracelets, crystal trees, and spiritual gift sets.',
      canonical: `${SITE_URL}/festive-offers`,
      jsonLd: [crumb('Festive Offers', '/festive-offers')],
      bodyHtml: `<main style="max-width:1024px;margin:0 auto;padding:120px 24px;font-family:sans-serif;color:#111;"><h1>Festive Offers</h1></main>`,
    },
    {
      path: '/specialised-crystals',
      title: `Specialised Crystal Combinations | ${BRAND_NAME}`,
      description:
        'High-potency crystal combinations curated for focused life intentions at The Sacred Store.',
      canonical: `${SITE_URL}/specialised-crystals`,
      jsonLd: [crumb('Specialised Crystals', '/specialised-crystals')],
      bodyHtml: `<main style="max-width:1024px;margin:0 auto;padding:120px 24px;font-family:sans-serif;color:#111;"><h1>Specialised Crystals</h1></main>`,
    },
    {
      path: '/bundles',
      title: `Curated Crystal Bundles & Gift Sets | ${BRAND_NAME}`,
      description:
        'Explore thoughtfully paired crystal bundles and build your own custom spiritual gift set with progressive bundle savings at The Sacred Store.',
      canonical: `${SITE_URL}/bundles`,
      jsonLd: [crumb('Curated Bundles', '/bundles')],
      bodyHtml: `<main style="max-width:1024px;margin:0 auto;padding:120px 24px;font-family:sans-serif;color:#111;"><h1>Curated Bundles</h1></main>`,
    },
    {
      path: '/aboutus',
      title: `About Us — Ethically Sourced Crystals & Reiki Wisdom | ${BRAND_NAME}`,
      description:
        'Discover the story of The Sacred Store, founded by a certified Reiki master to offer ethically sourced, spiritually cleansed crystals and mindful tools.',
      canonical: `${SITE_URL}/aboutus`,
      jsonLd: [crumb('About Us', '/aboutus')],
      bodyHtml: `<main style="max-width:1024px;margin:0 auto;padding:120px 24px;font-family:sans-serif;color:#111;"><h1>About The Sacred Store</h1><p>Ethically sourced, spiritually cleansed crystals curated by a certified Reiki master.</p></main>`,
    },
    {
      path: '/book-a-call',
      title: `Book a Crystal Consultation | ${BRAND_NAME}`,
      description:
        'Book a 10-minute private crystal consultation with certified Reiki practitioners at The Sacred Store for personalized gemstone recommendations.',
      canonical: `${SITE_URL}/book-a-call`,
      jsonLd: [crumb('Book Consultation', '/book-a-call')],
      bodyHtml: `<main style="max-width:1024px;margin:0 auto;padding:120px 24px;font-family:sans-serif;color:#111;"><h1>Book a Crystal Consultation</h1></main>`,
    },
    {
      path: '/blogs',
      title: `Insights & Crystal Guides Blog | ${BRAND_NAME}`,
      description:
        'Honest guidance on grounding, crystal rituals, energy hygiene, and creating mindful spaces from The Sacred Store.',
      canonical: `${SITE_URL}/blogs`,
      jsonLd: [crumb('Blogs', '/blogs')],
      bodyHtml: `<main style="max-width:1024px;margin:0 auto;padding:120px 24px;font-family:sans-serif;color:#111;"><h1>Insights &amp; Practices</h1><ul>${BLOG_POSTS.map((p) => `<li><a href="/blogs/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a></li>`).join('')}</ul></main>`,
    },
    {
      path: '/privacy-policy',
      title: `Privacy Policy | ${BRAND_NAME}`,
      description:
        'Read how The Sacred Store collects, uses, and protects your personal information when shopping or booking consultations.',
      canonical: `${SITE_URL}/privacy-policy`,
    },
    {
      path: '/refund-policy',
      title: `Refund & Cancellation Policy | ${BRAND_NAME}`,
      description:
        'Learn about The Sacred Store replacement, cancellation, and refund policies for crystals, spiritual gifts, and consultation bookings.',
      canonical: `${SITE_URL}/refund-policy`,
    },
    {
      path: '/terms-conditions',
      title: `Terms & Conditions | ${BRAND_NAME}`,
      description:
        'Review the Terms and Conditions for purchasing crystals, spiritual jewellery, and consultation services from The Sacred Store.',
      canonical: `${SITE_URL}/terms-conditions`,
    },
    // Legacy category paths kept accessible with canonical pointing to primary category URL
    {
      path: '/shop-crystals',
      title: `Raw Crystal Clusters, Spheres & Generator Points | ${BRAND_NAME}`,
      description: 'Discover ethically sourced raw crystal clusters, spheres, and points.',
      canonical: `${SITE_URL}/shop/variety-crystals`,
    },
    {
      path: '/shop-jewellery',
      title: `Crystal Bracelets, Pendants & Spiritual Jewellery | ${BRAND_NAME}`,
      description: 'Shop handcrafted crystal bracelets, pendants, and sacred malas.',
      canonical: `${SITE_URL}/shop/accessories`,
    },
    {
      path: '/shop-bracelets',
      title: `Crystal Bracelets, Pendants & Spiritual Jewellery | ${BRAND_NAME}`,
      description: 'Shop handcrafted crystal bracelets at The Sacred Store.',
      canonical: `${SITE_URL}/shop/accessories`,
    },
    {
      path: '/shop-pendants',
      title: `Crystal Bracelets, Pendants & Spiritual Jewellery | ${BRAND_NAME}`,
      description: 'Shop natural crystal pendants at The Sacred Store.',
      canonical: `${SITE_URL}/shop/accessories`,
    },
    {
      path: '/shop-utility',
      title: `Crystal Trees, Pyramids & Spiritual Home Decor | ${BRAND_NAME}`,
      description: 'Shop crystal trees, pyramids, and lamps at The Sacred Store.',
      canonical: `${SITE_URL}/shop/household`,
    },
    // Private / utility routes with explicit noindex
    {
      path: '/admin',
      title: `Admin | ${BRAND_NAME}`,
      description: 'Internal operations portal.',
      robots: 'noindex, nofollow',
    },
    {
      path: '/checkout',
      title: `Checkout | ${BRAND_NAME}`,
      description: 'Complete your order at The Sacred Store.',
      robots: 'noindex, nofollow',
    },
    {
      path: '/track-order',
      title: `Track Your Order | ${BRAND_NAME}`,
      description: 'Track your order status at The Sacred Store.',
      robots: 'noindex, nofollow',
    },
  ];
}

async function run() {
  if (!fs.existsSync(BASE_HTML_PATH)) {
    console.error('Missing dist/index.html. Run vite build first.');
    process.exit(1);
  }

  const baseHtml = fs.readFileSync(BASE_HTML_PATH, 'utf-8');

  // Persist raw Vite shell HTML for serverless product fallback (/api/product-meta)
  const shellModule = `// Auto-generated by scripts/prerender.mjs\nexport const SHELL_HTML = ${JSON.stringify(baseHtml)};\n`;
  fs.writeFileSync(path.resolve('api/_shellHtml.js'), shellModule, 'utf-8');

  let count = 0;

  // 1. Prerender static + category + private routes
  for (const page of getStaticPagesMeta()) {
    const html = injectSeoIntoHtml(baseHtml, {
      ...page,
      ogImage: DEFAULT_OG_IMAGE,
    });
    writeRouteHtml(page.path, html);
    count++;
  }

  // 2. Prerender blog posts
  for (const post of BLOG_POSTS) {
    const canonical = `${SITE_URL}/blogs/${post.slug}`;
    const ogImage = toAbsoluteUrl(post.coverImage || post.fallbackImage);
    const articleSchema = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      image: [ogImage],
      author: { '@type': 'Organization', name: post.author || BRAND_NAME },
      publisher: { '@type': 'Organization', name: BRAND_NAME },
      datePublished: post.publishedAt,
      mainEntityOfPage: canonical,
      url: canonical,
    };
    const html = injectSeoIntoHtml(baseHtml, {
      title: `${post.title} | ${BRAND_NAME}`,
      description: post.excerpt,
      canonical,
      ogType: 'article',
      ogImage,
      jsonLd: [articleSchema],
      bodyHtml: `<main style="max-width:768px;margin:0 auto;padding:120px 24px;font-family:sans-serif;color:#111;"><h1>${escapeHtml(post.title)}</h1><p>${escapeHtml(post.excerpt)}</p>${post.content.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}</main>`,
    });
    writeRouteHtml(`/blogs/${post.slug}`, html);
    count++;
  }

  // 3. Prerender 404.html for unknown routes
  const notFoundHtml = injectSeoIntoHtml(baseHtml, {
    title: `Page Not Found | ${BRAND_NAME}`,
    description: 'The requested page could not be found.',
    robots: 'noindex, nofollow',
  });
  fs.writeFileSync(path.join(DIST_DIR, '404.html'), notFoundHtml, 'utf-8');

  // 4. Prerender active Supabase products & bundles
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (supabaseUrl && supabaseKey) {
    try {
      const supabase = createClient(supabaseUrl, supabaseKey);
      const { data: products, error } = await supabase
        .from('products')
        .select('id, name, slug, category, price, original_price, stock, active, description, details, effect, image_url, brand');

      if (error) {
        console.warn('[prerender] Supabase query error (skipping dynamic products):', error.message);
      } else if (Array.isArray(products)) {
        const activeRows = products.filter(
          (p) => p && p.active !== false && p.slug && p.name && p.price !== null && p.price !== undefined
        );
        for (const p of activeRows) {
          const isBundle = String(p.category || '').trim() === 'Bundles';
          const meta = buildProductMetaPayload(p, isBundle ? 'bundle' : 'product');
          const html = injectSeoIntoHtml(baseHtml, meta);
          const routePath = isBundle ? `/bundles/${p.slug.trim()}` : `/product/${p.slug.trim()}`;
          writeRouteHtml(routePath, html);
          count++;
        }
        console.log(`[prerender] Prerendered ${activeRows.length} Supabase products & bundles.`);
      }
    } catch (err) {
      console.warn('[prerender] Could not reach Supabase during build (skipping product prerender; dynamic /api/product-meta fallback remains active):', err.message);
    }
  } else {
    console.warn('[prerender] Missing Supabase env vars during build; prerendered static routes only.');
  }

  console.log(`[prerender] Total HTML files generated: ${count}`);
}

run();
