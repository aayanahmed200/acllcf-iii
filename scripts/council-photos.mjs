import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC = path.resolve('../../.cloud-attachments');
const OUT = path.resolve('public/council');
fs.mkdirSync(OUT, { recursive: true });

// Order given by the festival: mehdi, aayan, tawassal, ali nawaz, momin, piracha.
// This is the plain resample fallback. The three 150x150 snapshots in the live
// build come from scripts/council-upscale.mjs, which lifts them without a face pass.
const PHOTOS = [
  {
    file: '810619212f07ca5e25af09ade18863efe17a051d45588ab0bb7a92299cf08122.webp',
    slug: 'mehdi-ali-syed',
    // 1227x1600: keep the full height at the resolution the photo has.
    crop: { width: 900, height: 1200, left: 164, top: 0 }
  },
  {
    file: '0eadfa40f458b8473fda65b687f9b9d87f7e7887a5495d77b952deefd0710e60.webp',
    slug: 'aayan-ahmed',
    // 701x984: centre the face in the frame instead of letting it sit left.
    crop: { width: 480, height: 640, left: 128, top: 340 }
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
    // 150x150 snapshot: take the tallest 3:4 strip and sharpen it softly.
    crop: { width: 112, height: 150, left: 19, top: 0 },
    out: { width: 600, height: 800 }, sharpen: 1.8
  },
  {
    file: '1a2baddfe560b9280af2c3a1e454beb5bc86543aa3f902708671b10e9d54cb76.webp',
    slug: 'momin-hashim',
    crop: { width: 112, height: 150, left: 19, top: 0 },
    out: { width: 600, height: 800 }, sharpen: 1.6
  },
  {
    file: '6e95a040583395a93d09cdd47b953538bc17c9371275664f870e08b9a216c6e7.webp',
    slug: 'ali-piracha',
    // The face sits right of centre, so take the right-hand strip.
    crop: { width: 112, height: 150, left: 38, top: 0 },
    out: { width: 600, height: 800 }, sharpen: 1.8
  }
];

for (const photo of PHOTOS) {
  let image = sharp(path.join(SRC, photo.file)).extract(photo.crop);

  if (photo.out) {
    image = image.resize(photo.out.width, photo.out.height, {
      kernel: 'lanczos3',
      fit: 'fill'
    });
  }

  image = image.modulate({ saturation: 0.97 });

  image = photo.sharpen
    ? image.sharpen({ sigma: photo.sharpen, m1: 1.2, m2: 2.6 }).linear(1.06, -8)
    : image.sharpen({ sigma: 0.6 });

  await image
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(path.join(OUT, `${photo.slug}.jpg`));

  const size = photo.out || photo.crop;
  console.log('wrote', photo.slug, `${size.width}x${size.height}`);
}
