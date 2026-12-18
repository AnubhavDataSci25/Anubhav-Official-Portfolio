import { Arrow, PageHeading } from "@/components/portfolio";
import { CopyEmail } from "@/components/controls";
import { ResumeLink } from "@/components/restored";
import { ContactForm } from "@/components/contact-form";
import { PersonalLinks, StudioLinks } from "@/components/social-links";
import { profile } from "@/content/portfolio";
import { restored } from "@/content/restored";
import { pageMetadata } from "@/content/site";
import { studio } from "@/content/studio";

export const metadata = pageMetadata("Contact", "Contact Anubhav Yadav about careers and research, or reach GridSpace Studio for web development and AI automation.", "/contact/");

export default function ContactPage() {
  return (
    <div className="container subpage">
      <PageHeading title="Let’s talk" label={profile.availability}>
        <p>Tell me what you’re working on and where you could use help.</p>
      </PageHeading>
      <div className="contact-layout">
        <ContactForm email={profile.email} />
        <div className="contact-options">
          <section className="contact-channel" aria-labelledby="personal-contact">
            <p className="eyebrow"><span />Personal</p>
            <h2 id="personal-contact">Careers &amp; research</h2>
            <a className="contact-email" href={`mailto:${profile.email}`}>{profile.email} <Arrow /></a>
            <CopyEmail email={profile.email} />
            <PersonalLinks whatsapp={profile.projectWhatsapp} />
            <ResumeLink />
          </section>
          <section className="contact-channel" aria-labelledby="studio-contact">
            <p className="eyebrow"><span />GridSpace Studio</p>
            <h2 id="studio-contact">Business &amp; agency inquiries</h2>
            <a className="contact-email" href={`mailto:${studio.email}`}>{studio.email} <Arrow /></a>
            <StudioLinks />
          </section>
        </div>
      </div>
      <section className="restored-section" id="what-happens-next">
        <h2>What happens next?</h2>
        <div className="pricing-grid">{restored.contactSteps.map((step) => <article key={step.title} className="bento-card" data-reveal>
          <h3>{step.title}</h3><p>{step.description}</p>
        </article>)}</div>
      </section>
    </div>
  );
}
