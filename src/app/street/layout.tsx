import type { Metadata, Viewport } from "next";
import { StreetProvider } from "@/components/street/street-provider";

const title = "Abudora Street, a portfolio you can walk through";
const description = "A 3D shopping street in Lahore where every shop is something Abdullah Akbar built.";

export const metadata: Metadata = {
  title: { default: title, template: "%s on Abudora Street" },
  description,
  alternates: { canonical: "/street/" },
  openGraph: { type: "website", siteName: "Abdullah Akbar", title, description, images: ["/street/og.jpg"] },
};

export const viewport: Viewport = { themeColor: "#0d5b45" };

export default function StreetLayout({ children }: { children: React.ReactNode }) {
  return <StreetProvider>{children}</StreetProvider>;
}
