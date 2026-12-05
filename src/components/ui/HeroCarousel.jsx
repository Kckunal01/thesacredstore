import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const slides = [
  {
    id: 0,
    desktopWebp: '/assets/images/Carousel/Desktop/carosuel 0.webp',
    desktopFallback: '/assets/images/Carousel/Desktop/carosuel 0.png',
    mobileWebp: '/assets/images/Carousel/Mobile/Carosuel 0.webp',
    mobileFallback: '/assets/images/Carousel/Mobile/Carosuel 0.png',
    alt: 'The Sacred Store — Curated Crystals, Spiritual Jewellery & Meaningful Gifts',
    objectPositionDesktop: 'center',
    objectPositionMobile: 'center 15%',
  },
  {
    id: 1,
    desktopWebp: '/assets/images/Carousel/Desktop/carousel 1.webp',
    desktopFallback: '/assets/images/Carousel/Desktop/carousel 1.png',
    mobileWebp: '/assets/images/Carousel/Mobile/Carosuel 1.webp',
    mobileFallback: '/assets/images/Carousel/Mobile/Carosuel 1.png',
    alt: 'Handpicked Natural Gemstones & Crystal Bracelets — The Sacred Store',
    objectPositionDesktop: 'center',
    objectPositionMobile: 'center 15%',
  },
  {
    id: 2,
    desktopWebp: '/assets/images/Carousel/Desktop/carosuel 2.webp',
    desktopFallback: '/assets/images/Carousel/Desktop/carosuel 2.png',
    mobileWebp: '/assets/images/Carousel/Mobile/Carosuel 2.webp',
    mobileFallback: '/assets/images/Carousel/Mobile/Carosuel 2.png',
    alt: 'Sacred Space Decor, Crystal Trees & Gift Sets — The Sacred Store',
    objectPositionDesktop: 'center',
    objectPositionMobile: 'center 15%',
  },
];

const HeroCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  // Breakpoint detection
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Autoplay — 5 seconds infinite loop
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isPaused]);

  // Swipe handlers
  const handleTouchStart = (e) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };
  const handleTouchMove = (e) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };
  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > 50) setCurrentIndex((p) => (p + 1) % slides.length);
    if (distance < -50) setCurrentIndex((p) => (p - 1 + slides.length) % slides.length);
    touchStartX.current = 0;
    touchEndX.current = 0;
  };

  const slide = slides[currentIndex];

  return (
    <div
      onMouseEnter={() => { if (!isMobile) setIsPaused(true); }}
      onMouseLeave={() => { if (!isMobile) setIsPaused(false); }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative w-full overflow-hidden bg-background border-b border-border"
      aria-label="Hero Carousel"
    >
      {/* Slide */}
      <div className="relative w-full h-[30dvh] sm:h-[40dvh] md:h-[48dvh] lg:h-[52dvh]">
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
            className="absolute inset-0 w-full h-full"
          >
            <picture className="w-full h-full block">
              <source
                media="(max-width: 767px)"
                srcSet={encodeURI(slide.mobileWebp)}
                type="image/webp"
              />
              <source
                media="(max-width: 767px)"
                srcSet={encodeURI(slide.mobileFallback)}
              />
              <source
                media="(min-width: 768px)"
                srcSet={encodeURI(slide.desktopWebp)}
                type="image/webp"
              />
              <img
                src={encodeURI(slide.desktopFallback)}
                alt={slide.alt}
                width="1440"
                height="720"
                loading="eager"
                fetchpriority={currentIndex === 0 ? 'high' : 'auto'}
                decoding={currentIndex === 0 ? 'sync' : 'async'}
                className="w-full h-full object-cover"
                style={{
                  objectPosition: isMobile ? slide.objectPositionMobile : slide.objectPositionDesktop,
                }}
              />
            </picture>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Pagination indicators (Dots for inactive, Progress pill for active) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2.5 items-center">
        {slides.map((_, idx) => {
          const isActive = currentIndex === idx;
          return (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`relative rounded-full transition-all duration-300 cursor-pointer overflow-hidden ${
                isActive ? 'h-1.5 w-8 bg-white/30' : 'h-1.5 w-1.5 bg-white/50'
              }`}
            >
              {isActive && (
                <motion.div
                  key={`progress-${currentIndex}`}
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 5, ease: 'linear' }}
                  className="absolute left-0 top-0 h-full bg-accent"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default HeroCarousel;
