import type { MetadataRoute } from "next";
import { SHOPS } from "@/content/shops";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...SHOPS.map((s) => `/shop/${s.slug}/`)].map((path) => ({ url: `https://abudora.netlify.app${path}` }));
}
