#!/usr/bin/env node
/** Serves out/ the way Netlify will. Run `npm run build` first. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = fileURLToPath(new URL("../out/", import.meta.url));
const port = Number(process.env.PORT ?? 3000);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "text/xml",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
};

/**
 * A Windows build nests Next's prefetch files in folders, while the page asks
 * for them with dots: __next.street.$d$slug.__PAGE__.txt.
 */
const nested = (path) => path.replace(/__next\.(.+)\.txt$/, (_, parts) => `__next.${parts.replaceAll(".", "/")}.txt`);

async function find(path) {
  const tries = extname(path) ? [path, nested(path)] : [join(path, "index.html")];
  for (const file of tries) {
    const body = await readFile(join(root, normalize(file))).catch(() => null);
    if (body) return { body, type: types[extname(file)] ?? "application/octet-stream", status: 200 };
  }
  return { body: await readFile(join(root, "404.html")), type: types[".html"], status: 404 };
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  const { body, type, status } = await find(decodeURIComponent(pathname));
  const zip = /text|svg/.test(type) && /gzip/.test(req.headers["accept-encoding"] ?? "");
  res.writeHead(status, { "content-type": type, ...(zip && { "content-encoding": "gzip" }) });
  res.end(zip ? gzipSync(body) : body);
}).listen(port, () => console.log(`Portfolio is open at http://localhost:${port}`));
