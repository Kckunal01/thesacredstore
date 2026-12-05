import React from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import Container from '../components/ui/Container';
import Section from '../components/ui/Section';
import Button from '../components/ui/Button';
import Seo from '../components/Seo';
import { BLOG_POSTS, getBlogBySlugOrId } from '../data/blogs';
import { getBlogSEO, getPageSEO } from '../seo/seoHelpers';
import { SITE_URL, BRAND_NAME } from '../config';

const Blogs = () => {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const blogIdParam = searchParams.get('id');

  // Redirect legacy /blogs?id=N URLs to canonical /blogs/:slug URLs
  if (!slug && blogIdParam) {
    const legacyPost = getBlogBySlugOrId(blogIdParam);
    if (legacyPost) {
      return <Navigate to={`/blogs/${legacyPost.slug}`} replace />;
    }
  }

  const activePost = slug ? getBlogBySlugOrId(slug) : null;

  if (slug && !activePost) {
    return (
      <>
        <Seo
          title={`Article Not Found | ${BRAND_NAME}`}
          description="The requested article could not be found."
          robots="noindex, nofollow"
        />
        <Section className="min-h-[70vh] pt-32 bg-background flex items-center justify-center">
          <Container className="text-center">
            <h1 className="text-3xl font-display text-primary mb-4">Article Not Found</h1>
            <p className="text-muted mb-8 font-light">This journal entry does not exist.</p>
            <Button to="/blogs" variant="primary">Back to All Blogs</Button>
          </Container>
        </Section>
      </>
    );
  }

  if (activePost) {
    const seoData = getBlogSEO(activePost);
    return (
      <>
        <Seo {...seoData} />
        <Section className="min-h-screen pt-32 bg-background">
          <Container className="max-w-3xl mx-auto">
            <Link
              to="/blogs"
              className="inline-block text-[10px] uppercase tracking-[0.2em] text-[#000000] hover:text-primary transition-colors mb-8 font-bold font-body"
            >
              ← Back to All Blogs
            </Link>

            <article className="space-y-6">
              {activePost.coverImage && (
                <picture>
                  <source
                    srcSet={`${activePost.coverImage}, ${activePost.coverImage2x} 2x`}
                    type="image/webp"
                  />
                  <img
                    src={activePost.fallbackImage}
                    alt={activePost.title}
                    width="768"
                    height="480"
                    className="w-full h-full object-cover"
                  />
                </picture>
              )}

              <span className="inline-block text-[10px] uppercase tracking-[0.2em] text-[#000000] font-bold font-body">
                {activePost.tag}
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display text-primary leading-tight font-medium">
                {activePost.title}
              </h1>

              <div className="flex items-center space-x-6 text-[10px] uppercase tracking-[0.2em] text-muted font-bold font-body border-b border-border pb-8">
                <span>{activePost.date}</span>
                <span>·</span>
                <span>{activePost.readTime}</span>
                <span>·</span>
                <span>By {activePost.author}</span>
              </div>

              <div className="space-y-6 text-muted font-light font-body text-base leading-relaxed pt-4">
                <p className="text-xl text-primary font-display font-light leading-relaxed italic mb-8 border-l-2 border-accent pl-6">
                  {activePost.excerpt}
                </p>

                {activePost.content.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-16 p-8 bg-surface border border-border flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h4 className="font-display text-lg text-primary font-medium mb-1">
                    Looking for grounding tools?
                  </h4>
                  <p className="text-xs text-muted font-body">
                    Explore our ethically sourced and cleansed crystal collection.
                  </p>
                </div>
                <Button to="/shop/variety-crystals" variant="primary">
                  Shop Collection
                </Button>
              </div>
            </article>
          </Container>
        </Section>
      </>
    );
  }

  const blogsIndexSEO = getPageSEO({
    title: `Insights & Crystal Guides Blog | ${BRAND_NAME}`,
    description:
      'Honest guidance on grounding, crystal rituals, energy hygiene, and creating mindful spaces from The Sacred Store.',
    slug: '/blogs',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${SITE_URL}/blogs` },
        ],
      },
    ],
  });

  return (
    <>
      <Seo {...blogsIndexSEO} />
      <Section className="min-h-screen pt-32 bg-background">
        <Container>
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-display font-medium text-primary mb-6">
              <span className="text-black">Insights</span> <span className="text-black">&amp; Practices</span>
            </h1>
            <p className="text-muted font-light leading-relaxed">
              Honest guidance on grounding, energy hygiene, and mindful objects. Free of excessive jargon.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 mt-16">
            {BLOG_POSTS.map((post) => (
              <Link
                key={post.id}
                to={`/blogs/${post.slug}`}
                className="group cursor-pointer flex flex-col bg-surface border border-border p-6 hover:-translate-y-1 transition-all duration-500"
              >
                <div className="w-full aspect-[16/10] bg-background border-b border-border flex items-center justify-center overflow-hidden mb-6">
                  {post.coverImage && (
                    <picture>
                      <source
                        srcSet={`${post.coverImage}, ${post.coverImage2x} 2x`}
                        type="image/webp"
                      />
                      <img
                        src={post.fallbackImage}
                        alt={post.title}
                        loading="lazy"
                        decoding="async"
                        width="350"
                        height="218"
                        className="w-full h-full object-cover"
                      />
                    </picture>
                  )}
                </div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[9px] uppercase tracking-[0.2em] text-[#000000] font-bold font-body">
                    {post.tag}
                  </span>
                  <span className="text-[9px] uppercase tracking-[0.1em] text-muted font-body">
                    {post.readTime}
                  </span>
                </div>

                <h2 className="text-2xl font-display text-primary mb-3 group-hover:text-accent transition-colors font-medium">
                  {post.title}
                </h2>

                <p className="text-xs text-muted font-light font-body leading-relaxed mb-6 flex-grow">
                  {post.excerpt}
                </p>

                <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.2em] font-bold font-body border-t border-border pt-4">
                  <span className="text-muted">{post.date}</span>
                  <span className="text-accent group-hover:translate-x-1 transition-transform">
                    Read Entry →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </Section>
    </>
  );
};

export default Blogs;
