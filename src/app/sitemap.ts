import type { MetadataRoute } from "next";
import { FEATURED } from "@/content/featured";
import { PROJECTS } from "@/content/projects";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...FEATURED.map((f) => `/work/${f.slug}/`), "/street/", ...PROJECTS.map((s) => `/street/${s.slug}/`)].map((path) => ({ url: `https://abudora.netlify.app${path}` }));
}
