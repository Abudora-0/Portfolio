import type { Metadata, Viewport } from "next";
import { anek, kalam, lalezar } from "./fonts";
import "./globals.css";

const title = "Abdullah Akbar, full stack developer in Lahore";
const description = "I build web apps and small, fast Windows apps. Computer science student at UET Lahore, looking for a software engineering internship.";

export const metadata: Metadata = {
  metadataBase: new URL("https://abudora.netlify.app"),
  title: { default: title, template: "%s by Abdullah Akbar" },
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Abdullah Akbar", title, description, images: ["/og.jpg"] },
  twitter: { card: "summary_large_image", creator: "@Abudora0" },
};

export const viewport: Viewport = { themeColor: "#0b4636", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${lalezar.variable} ${anek.variable} ${kalam.variable}`} suppressHydrationWarning>
      <body>
        {/* Until this runs, the street shows its plain version. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.js=''" }} />
        <a href="#main" className="skip">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
