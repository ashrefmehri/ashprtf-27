import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/content/site";
import { Stage } from "@/components/Stage";
import { EARLY } from "@/lib/loading";
import "./site.css";

const text = localFont({ src: "./fonts/outfit.woff2", weight: "100 900", variable: "--font-text" });
const head = localFont({ src: "./fonts/instrument-sans.woff2", weight: "400 700", variable: "--font-head" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: "%s | Achref Mehri" },
  description: site.description,
  authors: [{ name: "Achref Mehri" }],
  creator: "Achref Mehri",
  // "./" is the address of each page. Titles and descriptions are filled in from the page itself
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: site.title, url: "./" },
};

export const viewport: Viewport = { themeColor: "#fdfefd", colorScheme: "light" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${text.variable} ${head.variable}`}>
      {/* the early script adds a class to the body before React looks at it */}
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: EARLY }} />
        <Stage>{children}</Stage>
      </body>
    </html>
  );
}
