import type { MetadataRoute } from "next";
import { indexable, siteUrl } from "@/content/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", ...(indexable ? { allow: "/" } : { disallow: "/" }) },
    sitemap: indexable ? new URL("/sitemap.xml", siteUrl).href : undefined,
  };
}
