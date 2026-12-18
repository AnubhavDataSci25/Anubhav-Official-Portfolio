import Link from "next/link";
import { Arrow, PageHeading, Portrait, ProofPoints, SkillList } from "@/components/portfolio";
import { RestoredSections, ResumeLink, TechnicalEcosystem } from "@/components/restored";
import { StudioFounder } from "@/components/studio";
import { prepareRestoredLinks } from "@/content/external-links";
import { profile } from "@/content/portfolio";
import { StructuredData, personData, schemaContext } from "@/components/structured-data";
import { restored } from "@/content/restored";
import { pageMetadata, siteUrl } from "@/content/site";

export const metadata = pageMetadata("About", profile.introduction, "/about/");

export default function AboutPage() {
  return (
    <div className="container subpage">
      <StructuredData data={{
        "@context": schemaContext, "@type": "ProfilePage", url: new URL("/about/", siteUrl).href, mainEntity: personData(),
      }} />
      <div className="about-grid about-introduction">
        <div>
          <PageHeading title={restored.about.title} label="About Anubhav" />
          <div className="source-copy" dangerouslySetInnerHTML={{ __html: prepareRestoredLinks(restored.about.intro.join("")) }} />
          <div className="actions">
            <Link className="button button-primary" href="/qualifications/">Qualifications <Arrow /></Link>
            <ResumeLink className="button button-outline" />
          </div>
        </div>
        <Portrait cutout />
      </div>
      <ProofPoints />
      <section className="restored-section">
        <h2>Founder experience</h2>
        <StudioFounder />
      </section>
      <RestoredSections sections={restored.about.sections} />
      <SkillList />
      <TechnicalEcosystem />
    </div>
  );
}
