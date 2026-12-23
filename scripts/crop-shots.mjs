#!/usr/bin/env node
/**
 * Cuts a close-up from each screenshot in public/shots, for places too small
 * to show a whole window: the shop displays and the thumbnails.
 * Each entry is [left, top, width] as a share of the screenshot. Close-ups are 16:9.
 */
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("../public/shots/", import.meta.url));

const CROPS = {
  quadra: [[0.238, 0.062, 0.6], [0.263, 0.522, 0.48], [0.36, 0.3, 0.6], [0.238, 0.062, 0.543]],
  fettle: [[0.05, 0.3, 0.68], [0.05, 0.2, 0.888], [0.05, 0.2, 0.888]],
  jhalak: [[0, 0.07, 1], [0, 0.075, 1], [0.29, 0.14, 0.54], [0.14, 0.06, 0.86]],
  darzi: [[0, 0.28, 0.73], [0, 0.06, 0.77], [0, 0.09, 0.74], [0, 0.05, 0.75]],
  warren: [[0, 0.065, 0.708]],
  wakaru: [[0.058, 0.38, 0.5], [0.04, 0.095, 0.92], [0.19, 0.14, 0.56]],
  "aab-e-panah": [[0.1, 0.1, 0.62], [0.13, 0.4, 0.56], [0.1, 0.14, 0.645]],
  nonet: [[0.01, 0.06, 0.98], [0, 0.13, 0.66], [0.18, 0.08, 0.8]],
  binbo: [[0, 0.045, 0.72], [0.03, 0.135, 0.94]],
  cortex: [[0.158, 0.02, 0.832], [0.17, 0, 0.81], [0.25, 0.2, 0.66], [0.17, 0.15, 0.8]],
  beacon: [[0.152, 0.07, 0.6], [0.152, 0.07, 0.6]],
  hidayah: [[0.01, 0.505, 0.55], [0.12, 0.12, 0.76], [0, 0.53, 0.67]],
};

async function crop(slug, n, [x, y, w]) {
  const image = sharp(`${ROOT}${slug}/${n}.webp`);
  const full = await image.metadata();
  const width = Math.round(full.width * w);
  const height = Math.round((width * 9) / 16);
  const left = Math.min(Math.round(full.width * x), full.width - width);
  const top = Math.min(Math.round(full.height * y), full.height - height);
  await image
    .extract({ left, top, width, height })
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(`${ROOT}${slug}/${n}-close.webp`);
}

const jobs = Object.entries(CROPS).flatMap(([slug, crops]) => crops.map((c, i) => crop(slug, i + 1, c)));
await Promise.all(jobs);
console.log(`${jobs.length} close-ups cut`);
