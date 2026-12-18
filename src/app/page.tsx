import Link from "next/link";
import Image from "next/image";
import { Arrow, ContactBand, PostList, ProjectCards, ProofPoints, SectionHeading, ServiceList, SkillList } from "@/components/portfolio";
import { ResumeLink, TechnicalEcosystem } from "@/components/restored";
import { ProfessionalRoles } from "@/components/motion/roles";
import { StudioFeature } from "@/components/studio";
import { StructuredData, personData, schemaContext } from "@/components/structured-data";
import { externalLinkProps } from "@/content/external-links";
import { profile } from "@/content/portfolio";
import { featuredPosts, featuredProjects, restored } from "@/content/restored";
import { pageMetadata, siteUrl } from "@/content/site";
import { studio } from "@/content/studio";
import "./home-hero.css";

export const metadata = pageMetadata("Data Science, Technical Writing & AI Automation", profile.introduction, "/");

export default function Home() {
  return (
    <>
      <StructuredData data={{ "@context": schemaContext, "@graph": [
        { "@type": "WebSite", "@id": new URL("/#website", siteUrl).href, url: siteUrl.href, name: profile.name },
        personData(),
      ] }} />
      <section className="home-hero" aria-labelledby="home-name" data-depth>
        <div className="container home-hero-inner">
          <h1 className="home-hero-name" id="home-name" aria-label={profile.name}>
            <span className="name-mask"><span>Anubhav</span></span>{" "}
            <span className="name-mask"><span>Yadav<span className="home-hero-period" aria-hidden="true">.</span></span></span>
          </h1>
          <div className="hero-content">
            <p className="availability"><span />{profile.availability}</p>
            <ul className="disciplines">{profile.disciplines.map((area) => <li key={area}>{area}</li>)}</ul>
            <div className="hero-description">
              <ProfessionalRoles roles={restored.roles} />
              <p><strong>Data Science &amp; AI Engineer.</strong> {profile.introduction}</p>
            </div>
            <a href={studio.website} className="hero-founder" {...externalLinkProps}>Founder @ {studio.name}</a>
            <div className="actions">
              <Link href="/contact/" className="button button-outline" data-magnetic>Get in touch <Arrow /></Link>
              <ResumeLink />
              <a href={studio.website} className="button button-outline studio-cta" {...externalLinkProps} data-magnetic>
                Visit GridSpace Studio <Arrow />
              </a>
            </div>
            <div className="hero-socials">
              <a href={profile.github} className="text-link" {...externalLinkProps} data-magnetic>GitHub <Arrow /></a>
              <a href={profile.linkedin} className="text-link" {...externalLinkProps} data-magnetic>LinkedIn <Arrow /></a>
            </div>
          </div>
          <div className="home-hero-visual" data-depth>
            <div className="home-hero-halo" aria-hidden="true" />
            <picture className="home-hero-photo">
              <source srcSet="/media/home-portrait-768.webp 768w, /media/home-portrait-1440.webp 1440w, /media/home-portrait-1920.webp 1920w"
                sizes="(max-width: 740px) 94vw, (max-width: 1440px) 53vw, 770px" />
              <Image src="/media/home-portrait-768.webp" alt="Portrait of Anubhav Yadav"
                width={768} height={826} loading="eager" fetchPriority="high" />
            </picture>
          </div>
          <Link href="#work" className="home-hero-work" data-magnetic>
            Explore my work <Arrow direction="down" />
          </Link>
        </div>
      </section>

      <section className="work-section" id="work">
        <div className="container section">
          <SectionHeading label="Portfolio" title="Selected work" action={{ href: "/projects/", label: "All projects" }} />
          <StudioFeature heading="h3" />
          <ProjectCards items={featuredProjects} showcase />
        </div>
      </section>

      <section className="container section">
        <SectionHeading label="About" title="Data, writing & automation" action={{ href: "/about/", label: "More about me" }} />
        <ProofPoints />
        <SkillList />
        <TechnicalEcosystem />
      </section>

      <section className="service-section">
        <div className="container section">
          <SectionHeading label="Freelance" title="How I can help" action={{ href: "/services/", label: "All services" }} />
          <ServiceList preview />
        </div>
      </section>

      <section className="container section">
        <SectionHeading label="Engineering & insights" title="Featured writing" action={{ href: "/blog/", label: "All writing" }} />
        <PostList items={featuredPosts} />
      </section>

      <div className="container closing"><ContactBand /></div>
    </>
  );
}
