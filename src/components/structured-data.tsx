import { profile } from "@/content/portfolio";
import { siteUrl, socialPortrait } from "@/content/site";

export const schemaContext = "https://schema.org";

export function personData() {
  return {
    "@type": "Person",
    "@id": new URL("/#person", siteUrl).href,
    name: profile.name,
    url: siteUrl.href,
    image: new URL(socialPortrait.url, siteUrl).href,
    jobTitle: "Data Scientist & AI Automation Freelancer",
    sameAs: [profile.linkedin, profile.github],
    knowsAbout: ["Data Science", "Machine Learning", "Technical Writing", "AI Automation", "Chatbots"],
  };
}

export function StructuredData({ data }: { data: object }) {
  return <script type="application/ld+json"
    dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
