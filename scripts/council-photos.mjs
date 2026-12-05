import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC = path.resolve('../../.cloud-attachments');
const OUT = path.resolve('public/council');
fs.mkdirSync(OUT, { recursive: true });

// Order given by the festival: mehdi, aayan, tawassal, ali nawaz, momin, piracha.
const PHOTOS = [
  {
    file: '810619212f07ca5e25af09ade18863efe17a051d45588ab0bb7a92299cf08122.webp',
    slug: 'mehdi-ali-syed',
    // 1227x1600 full-length shot: crop to the head and shoulders so the face
    // matches the other cards.
    crop: { width: 620, height: 827, left: 302, top: 18 }
  },
  {
    file: '0eadfa40f458b8473fda65b687f9b9d87f7e7887a5495d77b952deefd0710e60.webp',
    slug: 'aayan-ahmed',
    // 701x984 full-length shot: crop to the head and shoulders.
    crop: { width: 420, height: 560, left: 164, top: 388 }
  },
  {
    file: '9d354f1f79b2741f1ccf965e9fcd24984d99e0964e1f14cd52ff43319f9a7fea.webp',
    slug: 'tawassal-khan',
    // 499x850: keep the head and shoulders, cut the ceiling.
    crop: { width: 499, height: 665, left: 0, top: 90 }
  },
  {
    file: '334fbe420d098856dc0a739d98961eb66911a7f52f30b5535cdfe3f22aff1a99.webp',
    slug: 'ali-nawaz',
    // 150x150 snapshot: take the tallest 3:4 strip and upscale gently.
    crop: { width: 112, height: 150, left: 19, top: 0 },
    out: { width: 450, height: 600 }
  },
  {
    file: '1a2baddfe560b9280af2c3a1e454beb5bc86543aa3f902708671b10e9d54cb76.webp',
    slug: 'momin-hashim',
    crop: { width: 112, height: 150, left: 19, top: 0 },
    out: { width: 450, height: 600 }
  },
  {
    file: '6e95a040583395a93d09cdd47b953538bc17c9371275664f870e08b9a216c6e7.webp',
    slug: 'ali-piracha',
    // The face sits right of centre, so take the right-hand strip.
    crop: { width: 112, height: 150, left: 38, top: 0 },
    out: { width: 450, height: 600 }
  }
];

for (const photo of PHOTOS) {
  const out = photo.out || { width: 600, height: 800 };
  await sharp(path.join(SRC, photo.file))
    .extract(photo.crop)
    .resize(out.width, out.height, { kernel: 'lanczos3', fit: 'fill' })
    .modulate({ saturation: 0.97 })
    .sharpen({ sigma: 0.6 })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(path.join(OUT, `${photo.slug}.jpg`));
  console.log('wrote', photo.slug, `${out.width}x${out.height}`);
}
