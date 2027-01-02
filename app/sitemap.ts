import type { MetadataRoute } from "next";
import { HOME, PAGES, SITE } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE}/`, lastModified: HOME.updated }, { url: `${SITE}/guides`, lastModified: HOME.updated }, ...PAGES.map((p) => ({ url: SITE + p.path, lastModified: p.updated })), { url: `${SITE}/privacy` }];
}
