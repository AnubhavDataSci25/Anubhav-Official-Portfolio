import type { Metadata } from "next";
import { profile } from "./portfolio";
import originalSeo from "./original-seo.json";

const originalOrigin = "https://anubhav-yadav-portfolio-website.vercel.app";
export const siteUrl = new URL("/", process.env.SITE_URL || originalOrigin);
export const indexable = process.env.VERCEL_ENV !== "preview" && process.env.SEO_NOINDEX !== "1";

type OriginalMetadata = {
  title: string;
  description: string;
  shareTitle?: string;
  shareDescription?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  modified?: string;
};

const originals: Partial<Record<string, OriginalMetadata>> = originalSeo;
export const socialPortrait = { url: "/media/home-portrait-1440.webp", width: 1440, height: 1549, alt: profile.name };

export const routes = [
  { href: "/", label: "Home" },
  { href: "/projects/", label: "Work" },
  { href: "/blog/", label: "Writing" },
  { href: "/about/", label: "About" },
  { href: "/services/", label: "Services" },
  { href: "/qualifications/", label: "Qualifications" },
  { href: "/achievements/", label: "Achievements" },
  { href: "/contact/", label: "Contact" },
] as const;

export function staticSlugs(records: readonly { slug: string; title: string }[]) {
  const seen = new Set<string>();
  return records.map(({ slug, title }) => {
    if (!title.trim() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || seen.has(slug)) {
      throw new Error(`Invalid or duplicate portfolio record: ${slug}`);
    }
    seen.add(slug);
    return { slug };
  });
}

export function pageMetadata(title: string, summary: string, path: string, article?: {
  cover: string;
  alt: string;
  date: string;
  category: string;
}): Metadata {
  const original = originals[path];
  const pageTitle = original?.title ?? `${title} | ${profile.name}`;
  const description = original?.description ?? summary;
  const images = article ? [{ url: article.cover, alt: article.alt }] : [socialPortrait];
  const graph = {
    title: original?.shareTitle ?? pageTitle,
    description: original?.shareDescription ?? description,
    url: path,
    siteName: profile.name,
    locale: "en_IN",
    images,
  };
  return {
    title: { absolute: pageTitle },
    description,
    alternates: { canonical: path },
    openGraph: article ? {
      ...graph, type: "article", publishedTime: article.date, modifiedTime: original?.modified,
      authors: [new URL("/about/", siteUrl).href], section: article.category,
    } : { ...graph, type: "website" },
    twitter: {
      card: "summary_large_image",
      title: original?.twitterTitle ?? graph.title,
      description: original?.twitterDescription ?? graph.description,
      images,
    },
  };
}

export function articleModified(path: string) {
  return originals[path]?.modified;
}
