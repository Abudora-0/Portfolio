import type { Metadata, Viewport } from "next";
import { StreetProvider } from "@/components/street-provider";
import { anek, kalam, lalezar } from "./fonts";
import "./globals.css";

const description = "Abdullah Akbar builds Windows apps and web apps in Lahore. Walk down a street where every shop is one of them.";

export const metadata: Metadata = {
  metadataBase: new URL("https://abudora.netlify.app"),
  title: { default: "Abdullah Akbar, software from Lahore", template: "%s by Abdullah Akbar" },
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Abdullah Akbar", title: "Abdullah Akbar, software from Lahore", description, images: ["/og.jpg"] },
  twitter: { card: "summary_large_image", creator: "@Abudora0" },
};

export const viewport: Viewport = { themeColor: "#0d5b45", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${lalezar.variable} ${anek.variable} ${kalam.variable}`} suppressHydrationWarning>
      <body>
        {/* Until this runs, the CSS shows the plain version of the street. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.js=''" }} />
        <a href="#main" className="skip">
          Skip to content
        </a>
        <StreetProvider>{children}</StreetProvider>
      </body>
    </html>
  );
}
