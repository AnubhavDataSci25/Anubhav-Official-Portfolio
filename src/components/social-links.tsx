import type { ReactNode } from "react";
import { externalLinkProps } from "@/content/external-links";
import { profile } from "@/content/portfolio";
import { studio } from "@/content/studio";

const icons = {
  globe: <><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20Z" /></>,
  github: <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3-.3 6.1-1.5 6.1-6.8A5.3 5.3 0 0 0 18.8 5a4.9 4.9 0 0 0-.1-3.7s-1.1-.4-3.8 1.4a13.4 13.4 0 0 0-7 0C5.2.9 4 1.3 4 1.3a4.9 4.9 0 0 0-.1 3.7 5.3 5.3 0 0 0-1.4 3.7c0 5.3 3.1 6.5 6.1 6.8a3.4 3.4 0 0 0-.9 2.6V22" />,
  instagram: <><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>,
  linkedin: <><path d="M4 9v11M9 20V9m0 5a5 5 0 0 1 10 0v6" /><circle cx="4" cy="4" r="1" /></>,
  email: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m2 6 10 7L22 6" /></>,
  whatsapp: <><path d="M20.5 3.5a9.9 9.9 0 0 0-15.6 12L3 21l5.6-1.8A9.9 9.9 0 0 0 20.5 3.5Z" /><path d="M9 8c.5 2.8 2.2 4.5 5 5l1.4-1.4 2.2 1.7c-.5 2.5-2.1 2.9-4 2.1A9.6 9.6 0 0 1 7.7 9c-.4-1.6.2-2.7 2-3l1.4 2.1Z" /></>,
} satisfies Record<string, ReactNode>;

type SocialLink = { icon: keyof typeof icons; label: string; href: string };

const personalLinks = [
  { icon: "linkedin", label: "Anubhav Yadav on LinkedIn", href: profile.linkedin },
  { icon: "github", label: "Anubhav Yadav on GitHub", href: profile.github },
  { icon: "instagram", label: "Anubhav Yadav on Instagram", href: profile.instagram },
] satisfies SocialLink[];

const studioLinks = [
  { icon: "globe", label: "GridSpace Studio website", href: studio.website },
  { icon: "linkedin", label: "GridSpace Studio on LinkedIn", href: studio.linkedin },
  { icon: "instagram", label: "GridSpace Studio on Instagram", href: studio.instagram },
] satisfies SocialLink[];

function SocialLinks({ label, items }: { label: string; items: SocialLink[] }) {
  return <ul className="social-links" aria-label={label}>
    {items.map(({ icon, label, href }) => (
      <li key={href}>
        <a href={href} aria-label={label} title={label} {...externalLinkProps}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {icons[icon]}
          </svg>
        </a>
      </li>
    ))}
  </ul>;
}

export function PersonalLinks({ whatsapp }: { whatsapp: string }) {
  return <SocialLinks label="Anubhav Yadav’s social links" items={[
    ...personalLinks,
    { icon: "whatsapp", label: "Message Anubhav Yadav on WhatsApp", href: whatsapp },
  ]} />;
}

export function StudioLinks({ showEmail = false }: { showEmail?: boolean }) {
  const items: SocialLink[] = [...studioLinks];
  if (showEmail) items.push({ icon: "email", label: "Email GridSpace Studio", href: `mailto:${studio.email}` });
  return <SocialLinks label="GridSpace Studio links" items={items} />;
}
