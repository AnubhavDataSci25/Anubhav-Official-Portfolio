import { Arrow, PageHeading } from "@/components/portfolio";
import { CopyEmail } from "@/components/controls";
import { ResumeLink } from "@/components/restored";
import { ContactForm } from "@/components/contact-form";
import { profile } from "@/content/portfolio";
import { restored } from "@/content/restored";
import { pageMetadata } from "@/content/site";

export const metadata = pageMetadata("Contact", "Contact Anubhav Yadav about freelance data science, technical writing, and AI automation.", "/contact/");

export default function ContactPage() {
  return (
    <div className="container subpage">
      <PageHeading title="Let’s talk" label={profile.availability}>
        <p>Tell me what you’re working on and where you could use help.</p>
      </PageHeading>
      <div className="contact-layout">
        <ContactForm email={profile.email} />
        <div className="contact-options" data-depth>
          <h2>Contact directly</h2>
          <a className="contact-email" href={`mailto:${profile.email}`}>{profile.email} <Arrow /></a>
          <CopyEmail email={profile.email} />
          <div className="contact-socials" aria-label="Other ways to connect">
            <a href={profile.projectWhatsapp}>WhatsApp <Arrow /></a>
            <a href={profile.github}>GitHub <Arrow /></a>
            <a href={profile.linkedin}>LinkedIn <Arrow /></a>
          </div>
          <ResumeLink />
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
