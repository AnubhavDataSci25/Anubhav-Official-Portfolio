import { profile } from "@/content/portfolio";
import { siteUrl, socialPortrait } from "@/content/site";
import { studio } from "@/content/studio";

export const schemaContext = "https://schema.org";

export function personData() {
  const personId = new URL("/#person", siteUrl).href;
  return {
    "@type": "Person",
    "@id": personId,
    name: profile.name,
    url: siteUrl.href,
    image: new URL(socialPortrait.url, siteUrl).href,
    jobTitle: ["Data Science & AI Engineer", studio.role],
    sameAs: [profile.linkedin, profile.github, profile.instagram],
    worksFor: {
      "@type": "Organization",
      "@id": new URL("/#organization", studio.website).href,
      name: studio.name,
      url: studio.website,
      email: studio.email,
      sameAs: [studio.linkedin, studio.instagram],
      founder: { "@id": personId },
    },
    knowsAbout: ["Data Science", "Machine Learning", "Technical Writing", "AI Automation", "Chatbots"],
  };
}

export function StructuredData({ data }: { data: object }) {
  return <script type="application/ld+json"
    dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
