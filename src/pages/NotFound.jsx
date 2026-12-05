import React from 'react';
import Container from '../components/ui/Container';
import Section from '../components/ui/Section';
import Button from '../components/ui/Button';
import Seo from '../components/Seo';
import { BRAND_NAME } from '../config';

const NotFound = () => {
  return (
    <>
      <Seo
        title={`Page Not Found | ${BRAND_NAME}`}
        description="The page you requested could not be found at The Sacred Store."
        robots="noindex, nofollow"
      />
      <Section className="min-h-[70vh] flex items-center justify-center bg-background pt-32">
        <Container className="text-center max-w-lg">
          <span className="text-[10px] uppercase tracking-[0.3em] text-accent font-bold block mb-3">
            404
          </span>
          <h1 className="text-4xl md:text-5xl font-display text-primary mb-4">
            Page Not Found
          </h1>
          <p className="text-muted mb-8 font-light">
            The page you are looking for may have moved or no longer exists.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button to="/" variant="primary">
              Return Home
            </Button>
            <Button to="/shop" variant="secondary">
              Explore Shop
            </Button>
          </div>
        </Container>
      </Section>
    </>
  );
};

export default NotFound;
