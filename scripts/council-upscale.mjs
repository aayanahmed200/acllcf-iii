/*
 * The three 150x150 snapshots (Ali Nawaz, Piracha, Momin) are lifted once with
 * Real-ESRGAN, no face enhancement, then finished at card size.
 *
 * Needs the ncnn build: set RESRGAN_DIR to the folder holding
 * realesrgan-ncnn-vulkan.exe, then run `bun scripts/council-upscale.mjs`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import sharp from 'sharp';

const BIN = process.env.RESRGAN_DIR;
const SRC = path.resolve('../../.cloud-attachments');
const OUT = path.resolve('public/council');

if (!BIN) {
  console.error('Set RESRGAN_DIR to the Real-ESRGAN ncnn folder.');
  process.exit(1);
}

const JOBS = [
  {
    file: '334fbe420d098856dc0a739d98961eb66911a7f52f30b5535cdfe3f22aff1a99.webp',
    slug: 'ali-nawaz',
    crop: { left: 19, top: 0, width: 112, height: 150 }
  },
  {
    file: '6e95a040583395a93d09cdd47b953538bc17c9371275664f870e08b9a216c6e7.webp',
    slug: 'ali-piracha',
    crop: { left: 38, top: 0, width: 112, height: 150 }
  },
  {
    file: '1a2baddfe560b9280af2c3a1e454beb5bc86543aa3f902708671b10e9d54cb76.webp',
    slug: 'momin-hashim',
    crop: { left: 19, top: 0, width: 112, height: 150 }
  }
];

const work = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'acllcf-upscale-'));

for (const job of JOBS) {
  const input = path.join(work, `${job.slug}-in.png`);
  const lifted = path.join(work, `${job.slug}-x4.png`);

  await sharp(path.join(SRC, job.file)).extract(job.crop).png().toFile(input);

  // -n realesrgan-x4plus has no face pass; -t 64 keeps the Vulkan queue small.
  const run = spawnSync(
    path.join(BIN, 'realesrgan-ncnn-vulkan.exe'),
    ['-i', input, '-o', lifted, '-n', 'realesrgan-x4plus', '-s', '4', '-t', '64'],
    { stdio: 'inherit' }
  );

  if (run.status !== 0) {
    throw new Error(`Upscale failed for ${job.slug}`);
  }

  await sharp(lifted)
    .resize(600, 800, { kernel: 'lanczos3', fit: 'fill' })
    .modulate({ saturation: 0.97 })
    .sharpen({ sigma: 0.5, m1: 0.6, m2: 1 })
    .jpeg({ quality: 92, mozjpeg: true })
    .toFile(path.join(OUT, `${job.slug}.jpg`));

  console.log('wrote', job.slug, '600x800');
}

fs.rmSync(work, { recursive: true, force: true });
