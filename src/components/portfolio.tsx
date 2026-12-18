import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { ViewTransition } from "react";
import { FilterCard } from "./filter";
import { externalLinkProps } from "@/content/external-links";
import { type ProofPoint, profile, proof, services, skills } from "@/content/portfolio";
import { type Post, type Project, type TimelineEntry, resume } from "@/content/restored";
import { routes } from "@/content/site";
import { studio } from "@/content/studio";
import { Navigation } from "./controls";
import { PersonalLinks } from "./social-links";

export function Arrow({ direction = "diagonal" }: { direction?: "diagonal" | "down" | "right" | "up" }) {
  const arrows = { diagonal: "↗", down: "↓", right: "→", up: "↑" };
  return <span className="arrow" aria-hidden="true">{arrows[direction]}</span>;
}

export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="Anubhav Yadav, home">
          <span className="brand-mark"><Image src="/media/mark.png" alt="" width={35} height={35} /></span>
          <span>Anubhav Yadav</span>
        </Link>
        <Navigation />
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-links">
          <div>
            <p className="availability"><span />{profile.availability}</p>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <a className="footer-resume" href={resume} download>Download résumé <Arrow direction="down" /></a>
          </div>
          <nav aria-label="Footer navigation">{routes.slice(1).map((route) => <Link key={route.href} href={route.href} prefetch={false}>{route.label}</Link>)}</nav>
          <div className="footer-socials">
            <PersonalLinks whatsapp={profile.whatsapp} />
            <a className="footer-studio" href={studio.website} {...externalLinkProps}>{studio.name} <Arrow /></a>
          </div>
        </div>
        <p className="footer-wordmark" aria-hidden="true">ANUBHAV YADAV</p>
        <div className="footer-bottom"><span>© 2026 Anubhav Yadav</span><a href="#top">Back to top <Arrow direction="up" /></a></div>
      </div>
    </footer>
  );
}

export function Portrait({ priority = false, cutout = false }: { priority?: boolean; cutout?: boolean }) {
  if (cutout) return (
    <div className="portrait portrait-cutout" data-depth>
      <div className="portrait-orbit" aria-hidden="true" />
      <div className="portrait-orbit portrait-orbit-inner" aria-hidden="true" />
      <Image src="/media/portrait-cutout.webp" alt="Portrait of Anubhav Yadav" width={324} height={517}
        loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} />
      <div className="portrait-grid" aria-hidden="true" />
      <span className="portrait-corner" aria-hidden="true">✳</span>
      <span className="portrait-caption">Anubhav Yadav <Arrow /></span>
    </div>
  );
  return (
    <div className="portrait">
      <picture>
        <source media="(max-width: 550px)" srcSet="/media/profile-384.webp 1x, /media/profile-720.webp 2x" />
        <Image src="/media/profile-720.webp" alt="Anubhav Yadav" width={720} height={1080}
          loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} />
      </picture>
      <div className="portrait-grid" aria-hidden="true" />
      <span className="portrait-corner" aria-hidden="true">✳</span>
      <span className="portrait-caption">Anubhav Yadav <Arrow /></span>
    </div>
  );
}

export function SectionHeading({ label, title, action }: {
  label?: string; title: string; action?: { href: string; label: string };
}) {
  return (
    <div className="section-heading">
      <div>{label && <p className="eyebrow"><span />{label}</p>}<h2>{title}</h2></div>
      {action && <Link className="text-link" href={action.href}>{action.label} <Arrow /></Link>}
    </div>
  );
}

export function PageHeading({ title, label, children }: { title: string; label?: string; children?: ReactNode }) {
  return (
    <header className="page-heading">
      {label && <p className="eyebrow"><span />{label}</p>}
      <h1>{title}</h1>
      {children && <div className="page-intro">{children}</div>}
    </header>
  );
}

export function ProofPoints({ items = proof }: { items?: ProofPoint[] }) {
  return (
    <dl className="proof-grid">
      {items.map(({ value, label }) => (
        <div key={label} data-reveal><dt>{label}</dt><dd><span className="sr-only">{value}</span><span aria-hidden="true" data-count={value}>{value}</span></dd></div>
      ))}
    </dl>
  );
}

export function SkillList() {
  return (
    <div className="skill-list">
      <h2>Core skills</h2>
      <ul className="tags">{skills.map(({ name }) => <li key={name}>{name}</li>)}</ul>
      <h2>Tools I work with</h2>
      <ul className="tags">{profile.tools.map((name) => <li key={name}>{name}</li>)}</ul>
    </div>
  );
}

export function ProjectArt({ project }: { project: Project }) {
  return (
    <div className={`project-art art-${project.theme}`} aria-hidden="true">
      <span className="art-lines" />
      <span className="art-orbit art-orbit-one" />
      <span className="art-orbit art-orbit-two" />
      <span className="art-orbit art-orbit-three" />
      <span className="art-orbit art-orbit-four" />
      <span className="art-tag">{project.thumbnailStack.slice(0, 3).join(" / ")}</span>
      <span className="art-title">{project.title}</span>
      <span className="art-arrow"><Arrow /></span>
    </div>
  );
}

export function ProjectCards({ items, showcase = false }: { items: readonly Project[]; showcase?: boolean }) {
  const ProjectHeading = showcase ? "h3" : "h2";
  return (
    <div className={showcase ? "project-grid project-showcase" : "project-grid"} data-filter-grid>
      {items.map((project) => (
        <FilterCard className="project-card" key={project.slug} id={project.slug} project={showcase}>
          <Link className="project-visual-link" href={`/projects/${project.slug}/`} prefetch={false}
            aria-label={`${project.thumbnailStack.slice(0, 3).join(" / ")} · ${project.title}`}>
            <ViewTransition name={`project-${project.slug}`}><ProjectArt project={project} /></ViewTransition>
          </Link>
          <div className="project-copy">
            <div className="project-meta"><span className="status">{project.status}</span><span>{project.metric ?? project.category}</span></div>
            <ProjectHeading><Link href={`/projects/${project.slug}/`} prefetch={false}>{project.title}</Link></ProjectHeading>
            <p>{project.summary}</p>
            <ul className="tags">{project.stack.map((item) => <li key={item}>{item}</li>)}</ul>
            {!showcase && <div className="project-actions">
              {project.slug !== "victor-ai" && project.links.map((link) => <a key={link.url} className="text-link" href={link.url} {...externalLinkProps}>{link.label} <Arrow /></a>)}
              <Link className="text-link" href={`/projects/${project.slug}/`} prefetch={false}>Case study <Arrow /></Link>
            </div>}
          </div>
        </FilterCard>
      ))}
    </div>
  );
}

export function PostList({ items }: { items: readonly Post[] }) {
  return (
    <ul className="post-list">
      {items.map((post) => (
        <li key={post.slug} data-reveal>
          <Link href={`/blog/${post.slug}/`} className="post-row" prefetch={false}>
            <span className="post-meta"><time dateTime={post.date}>{post.dateLabel}</time><span>{post.category}</span></span>
            <span className="post-information"><strong>{post.title}</strong><span>{post.excerpt}</span></span>
            <span className="post-end"><span>{post.minutes} min read</span><Arrow /></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ServiceList({ preview = false }: { preview?: boolean }) {
  return (
    <div className="service-grid">
      {services.map((service) => (
        <article className="service-card" id={preview ? undefined : service.slug} key={service.slug} data-reveal>
          <h3>{service.title}</h3>
          <p>{service.description}</p>
          <Link className="text-link" href={preview ? `/services/#${service.slug}` : "/contact/"}>
            {preview ? "Explore service" : "Get in touch"} <Arrow />
          </Link>
        </article>
      ))}
    </div>
  );
}

export function Timeline({ items }: { items: readonly TimelineEntry[] }) {
  return (
    <ol className="timeline" data-timeline>
      {items.map((item) => (
        <li key={item.title} data-reveal>
          <span>{item.period}</span>
          <div><h3>{item.title}</h3><p>{item.organization}</p>
            {item.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {item.responsibilities.length > 0 && <ul>{item.responsibilities.map((task) => <li key={task}>{task}</li>)}</ul>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ContactBand() {
  return (
    <section className="contact-band" data-depth data-reveal>
      <div>
        <p className="eyebrow"><span />{profile.availability}</p>
        <h2 data-reveal>Have a project<br />in mind?</h2>
      </div>
      <div className="contact-band-copy">
        <p>Whether you need predictive ML models, custom AI automation, or high-ranking technical articles, let’s discuss your goals.</p>
        <div className="actions">
          <Link className="button button-light" href="/contact/" data-magnetic>Get in touch <Arrow /></Link>
          <a className="button button-outline" href={profile.projectWhatsapp} {...externalLinkProps}>WhatsApp <Arrow /></a>
        </div>
      </div>
    </section>
  );
}
