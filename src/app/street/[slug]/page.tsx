import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Memo } from "@/components/street/memo";
import { PROJECTS, projectBySlug } from "@/content/projects";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => PROJECTS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const shop = projectBySlug((await params).slug);
  if (!shop) return {};
  return { title: shop.name, description: shop.line, alternates: { canonical: `/street/${shop.slug}/` } };
}

export default async function ShopPage({ params }: Params) {
  const shop = projectBySlug((await params).slug);
  if (!shop) notFound();
  return <Memo key={shop.slug} shop={shop} />;
}
