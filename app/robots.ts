import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";

/** The dashboard is kept out of search by its own "noindex", which only works if search engines may open it. */
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${SITE}/sitemap.xml` }; }
