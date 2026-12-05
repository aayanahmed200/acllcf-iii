import path from 'node:path';
import sharp from 'sharp';

const SRC = process.env.RESRGAN_DIR;
const ATTACH = path.resolve('../../.cloud-attachments');
const OUT = path.resolve('public/council');

// Squares upscaled 4x by Real-ESRGAN; crops keep the face centred in 3:4.
const JOBS = [
  {
    input: path.join(SRC, 'ali-nawaz.png'),
    slug: 'ali-nawaz',
    crop: { left: 150, top: 0, width: 450, height: 600 },
    out: { width: 600, height: 800 }
  },
  {
    input: path.join(SRC, 'momin-hashim.png'),
    slug: 'momin-hashim',
    crop: { left: 75, top: 0, width: 450, height: 600 },
    out: { width: 600, height: 800 }
  },
  {
    input: path.join(SRC, 'ali-piracha.png'),
    slug: 'ali-piracha',
    crop: { left: 135, top: 0, width: 450, height: 600 },
    out: { width: 600, height: 800 }
  },
];

for (const job of JOBS) {
  await sharp(job.input)
    .extract(job.crop)
    .resize(job.out.width, job.out.height, { kernel: 'lanczos3', fit: 'fill' })
    .sharpen({ sigma: 0.5 })
    .jpeg({ quality: 92, mozjpeg: true })
    .toFile(path.join(OUT, `${job.slug}.jpg`));
  console.log('wrote', job.slug, `${job.out.width}x${job.out.height}`);
}

// Mehdi's source is already 1227x1600, so a clean resample beats an AI pass.
await sharp(path.join(ATTACH, '810619212f07ca5e25af09ade18863efe17a051d45588ab0bb7a92299cf08122.webp'))
  .extract({ left: 164, top: 0, width: 900, height: 1200 })
  .resize(900, 1200, { kernel: 'lanczos3', fit: 'fill' })
  .sharpen({ sigma: 0.4 })
  .jpeg({ quality: 92, mozjpeg: true })
  .toFile(path.join(OUT, 'mehdi-ali-syed.jpg'));
console.log('wrote mehdi-ali-syed 900x1200');
