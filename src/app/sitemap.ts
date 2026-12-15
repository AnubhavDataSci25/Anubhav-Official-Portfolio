import type { MetadataRoute } from "next";
import { articleModified, indexable, routes, siteUrl } from "@/content/site";
import { posts, projects } from "@/content/restored";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexable) return [];
  return [
    ...[...routes.map(({ href }) => href), ...projects.map(({ slug }) => `/projects/${slug}/`)]
      .map((path) => ({ url: new URL(path, siteUrl).href })),
    ...posts.map(({ slug }) => {
      const path = `/blog/${slug}/`;
      return { url: new URL(path, siteUrl).href, lastModified: articleModified(path) };
    }),
  ];
}
