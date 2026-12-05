import React from 'react';
import { Helmet } from 'react-helmet-async';
import { BRAND_NAME, DEFAULT_OG_IMAGE } from '../config';

export default function Seo({
  title,
  description,
  canonical,
  robots,
  ogSiteName = BRAND_NAME,
  ogType = 'website',
  ogTitle,
  ogDescription,
  ogUrl,
  ogImage,
  twitterTitle,
  twitterDescription,
  twitterImage,
  articlePublishedTime,
  articleAuthor,
  jsonLd,
}) {
  const schemas = Array.isArray(jsonLd)
    ? jsonLd.filter(Boolean)
    : jsonLd
      ? [jsonLd]
      : [];

  const resolvedOgImage = ogImage || DEFAULT_OG_IMAGE;
  const resolvedTwitterImage = twitterImage || resolvedOgImage;

  return (
    <Helmet>
      {title && <title>{title}</title>}
      {description && <meta name="description" content={description} />}
      {robots && <meta name="robots" content={robots} />}
      {canonical && <link rel="canonical" href={canonical} />}

      {/* Open Graph */}
      <meta property="og:site_name" content={ogSiteName} />
      <meta property="og:type" content={ogType} />
      {(ogTitle || title) && <meta property="og:title" content={ogTitle || title} />}
      {(ogDescription || description) && (
        <meta property="og:description" content={ogDescription || description} />
      )}
      {(ogUrl || canonical) && <meta property="og:url" content={ogUrl || canonical} />}
      {resolvedOgImage && <meta property="og:image" content={resolvedOgImage} />}

      {/* Article metadata */}
      {articlePublishedTime && (
        <meta property="article:published_time" content={articlePublishedTime} />
      )}
      {articleAuthor && <meta property="article:author" content={articleAuthor} />}

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      {(twitterTitle || title) && (
        <meta name="twitter:title" content={twitterTitle || title} />
      )}
      {(twitterDescription || description) && (
        <meta name="twitter:description" content={twitterDescription || description} />
      )}
      {resolvedTwitterImage && (
        <meta name="twitter:image" content={resolvedTwitterImage} />
      )}

      {/* Structured Data (JSON-LD) */}
      {schemas.map((schema, idx) => (
        <script key={idx} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}
