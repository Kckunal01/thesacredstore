import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const IMAGES_DIR = path.resolve('public/assets/images');

async function ensureOgAndPlaceholder() {
  const ogDest = path.resolve('public/og-image.jpg');
  if (!fs.existsSync(ogDest)) {
    const heroSrc = path.join(IMAGES_DIR, 'HeroImage.png');
    if (fs.existsSync(heroSrc)) {
      await sharp(heroSrc)
        .resize(1200, 630, { fit: 'cover', position: 'center' })
        .jpeg({ quality: 84, mozjpeg: true })
        .toFile(ogDest);
      console.log('Created public/og-image.jpg');
    }
  }

  const placeholderWebp = path.join(IMAGES_DIR, 'placeholder.webp');
  const placeholderPng = path.join(IMAGES_DIR, 'placeholder.png');
  const logoSrc = path.join(IMAGES_DIR, 'thesacredstore logo.png');
  if (fs.existsSync(logoSrc)) {
    if (!fs.existsSync(placeholderWebp)) {
      await sharp({
        create: {
          width: 480,
          height: 600,
          channels: 4,
          background: { r: 254, g: 251, b: 241, alpha: 1 },
        },
      })
        .composite([
          {
            input: await sharp(logoSrc).resize(220, 220, { fit: 'inside' }).toBuffer(),
            gravity: 'center',
          },
        ])
        .webp({ quality: 80 })
        .toFile(placeholderWebp);
      console.log('Created placeholder.webp');
    }
    if (!fs.existsSync(placeholderPng)) {
      await sharp(placeholderWebp).png({ compressionLevel: 9 }).toFile(placeholderPng);
      console.log('Created placeholder.png');
    }
  }
}

async function optimizeHeroAndEditorial() {
  const jobs = [
    {
      src: path.join(IMAGES_DIR, 'AboutUs.jpeg'),
      dest: path.join(IMAGES_DIR, 'AboutUs.webp'),
      width: 1000,
      quality: 82,
    },
    {
      src: path.join(IMAGES_DIR, 'HeroImage.png'),
      dest: path.join(IMAGES_DIR, 'HeroImage.webp'),
      width: 1200,
      quality: 82,
    },
    {
      src: path.join(IMAGES_DIR, "Rakhi Collection'26 section.png"),
      dest: path.join(IMAGES_DIR, "Rakhi Collection'26 section.webp"),
      width: 1440,
      quality: 82,
    },
  ];

  const carouselDir = path.join(IMAGES_DIR, 'Carousel');
  for (const sub of ['Desktop', 'Mobile']) {
    const dir = path.join(carouselDir, sub);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir)) {
      if (!file.toLowerCase().endsWith('.png')) continue;
      const base = file.slice(0, -4);
      jobs.push({
        src: path.join(dir, file),
        dest: path.join(dir, `${base}.webp`),
        width: sub === 'Mobile' ? 768 : 1440,
        quality: 82,
      });
    }
  }

  for (const job of jobs) {
    if (!fs.existsSync(job.src)) continue;
    if (!fs.existsSync(job.dest)) {
      await sharp(job.src)
        .resize({ width: job.width, withoutEnlargement: true })
        .webp({ quality: job.quality })
        .toFile(job.dest);
      console.log('Optimized:', path.relative(IMAGES_DIR, job.dest));
    }
  }
}

async function optimizeProductFolders(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'Carousel' || entry.name === 'Blogs') continue;
      await optimizeProductFolders(fullPath);
      continue;
    }

    const ext = path.extname(entry.name).toLowerCase();
    if (!['.png', '.jpg', '.jpeg'].includes(ext)) continue;
    if (entry.name === 'placeholder.png' || entry.name === 'HeroImage.png' || entry.name === 'AboutUs.jpeg' || entry.name === "Rakhi Collection'26 section.png") {
      continue;
    }

    const base = entry.name.slice(0, -ext.length);
    const fullWebp = path.join(dir, `${base}.webp`);
    const thumb480Webp = path.join(dir, `${base}-480.webp`);

    if (!fs.existsSync(fullWebp)) {
      await sharp(fullPath)
        .resize({ width: 1120, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(fullWebp);
    }

    if (!fs.existsSync(thumb480Webp)) {
      const sourceForThumb = fs.existsSync(fullWebp) ? fullWebp : fullPath;
      await sharp(sourceForThumb)
        .resize({ width: 480, withoutEnlargement: true })
        .webp({ quality: 78 })
        .toFile(thumb480Webp);
    }
  }
}

(async () => {
  await ensureOgAndPlaceholder();
  await optimizeHeroAndEditorial();
  await optimizeProductFolders(IMAGES_DIR);
  console.log('All image optimizations complete.');
})();
