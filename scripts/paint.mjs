#!/usr/bin/env node
/**
 * Bakes art/signs.html into the textures the street uses.
 * Needs Microsoft Edge or Chrome installed. Run with `npm run paint`.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";

const page_url = new URL("../art/signs.html", import.meta.url).href;
const out = fileURLToPath(new URL("../public/street/", import.meta.url));
const only = process.argv[2];

// Signs are only ever seen a few hundred pixels wide, so most are halved.
const width = (id) => ({ "wall-hero": 1536, "wall-posters": 2048, "gate-hidayah": 512, decals: 1024 })[id] ?? (id.startsWith("shutter") ? 512 : 1024);

await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PAINT_BROWSER ?? "msedge" });
const page = await browser.newPage({ viewport: { width: 2100, height: 1400 } });
await page.goto(page_url, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);

for (const el of await page.$$("body > section")) {
  const id = await el.getAttribute("id");
  if (only && !id.includes(only)) continue;
  const png = await el.screenshot({ omitBackground: true });
  const webp = await sharp(png).resize({ width: width(id) }).webp({ quality: 84 }).toBuffer();
  await writeFile(`${out}${id}.webp`, webp);
  console.log(id, `${Math.round(webp.length / 1024)} KB`);
}
await browser.close();
