import { Arrow, PageHeading, Timeline } from "@/components/portfolio";
import { CollectionFilter, FilterCard } from "@/components/filter";
import { CredentialPreview } from "@/components/credential-preview";
import { ResumeLink, TechnicalEcosystem } from "@/components/restored";
import { StudioFounder } from "@/components/studio";
import { externalLinkProps } from "@/content/external-links";
import { type Credential, restored } from "@/content/restored";
import { pageMetadata } from "@/content/site";

export const metadata = pageMetadata("Qualifications", "Anubhav Yadav’s education, industry experience, technical skills, and professional certifications.", "/qualifications/");

export default function QualificationsPage() {
  const credentials: Credential[] = restored.credentials;
  return (
    <div className="container subpage">
      <PageHeading title="Experience & education"><ResumeLink /></PageHeading>
      <div className="timeline-grid">
        <section className="restored-section"><h2>Education</h2><Timeline items={restored.education} /></section>
        <section className="restored-section">
          <h2>Experience</h2>
          <StudioFounder />
          <Timeline items={restored.experience} />
        </section>
      </div>
      <TechnicalEcosystem />
      <section className="restored-section" id="certifications">
        <h2>Licenses & certifications</h2>
        <CollectionFilter search={false} label="certifications" records={credentials.map((item) => ({
          id: item.title, category: item.group, search: item.title,
        }))}>
          <div className="bento" data-filter-grid>
            {credentials.map((item) => <FilterCard className="bento-card credential-card" key={item.title} id={item.title}>
              <p className="eyebrow"><span />{item.group}</p>
              <h3>{item.title}</h3><p>{item.issuer} · {item.date}</p>
              {item.credential && <a className="text-link" href={item.credential} {...externalLinkProps}>Verify credential <Arrow /></a>}
              <CredentialPreview item={item} />
            </FilterCard>)}
          </div>
        </CollectionFilter>
      </section>
    </div>
  );
}
