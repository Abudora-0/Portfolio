import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Memo } from "@/components/memo";
import { SHOPS, shopBySlug } from "@/content/shops";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => SHOPS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const shop = shopBySlug((await params).slug);
  if (!shop) return {};
  return { title: shop.name, description: shop.line, alternates: { canonical: `/shop/${shop.slug}/` } };
}

export default async function ShopPage({ params }: Params) {
  const shop = shopBySlug((await params).slug);
  if (!shop) notFound();
  return <Memo key={shop.slug} shop={shop} />;
}
