import type { MetadataRoute } from "next";
import { cards, contactCard, site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...[...cards, contactCard].map((c) => c.key)].map((path) => ({ url: new URL(path, site.url).href }));
}
