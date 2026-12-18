import Link from "next/link";
import Image from "next/image";
import { externalLinkProps, prepareRestoredLinks } from "@/content/external-links";
import { type SourceSection, type Post, type Project, restored, resume } from "@/content/restored";
import { Arrow } from "./portfolio";
import { FilterCard } from "./filter";

export function ResumeLink({ className = "text-link" }: { className?: string }) {
  return <a className={className} href={resume} download data-magnetic>Download résumé <Arrow direction="down" /></a>;
}

export function RestoredSections({ sections }: { sections: SourceSection[] }) {
  return sections.map(({ title, html }) => (
    <section key={title} className="restored-section" data-reveal>
      <h2>{title}</h2>
      <div className="source-copy" dangerouslySetInnerHTML={{ __html: prepareRestoredLinks(html) }} />
    </section>
  ));
}

export function TechnicalEcosystem() {
  return (
    <section className="restored-section">
      <h2>Technical expertise</h2>
      <div className="bento">
        {restored.skills.map((group) => (
          <article className="bento-card" key={group.title} data-reveal>
            <h3>{group.title}</h3>
            <ul className="tags">{group.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
          </article>
        ))}
      </div>
    </section>
  );
}

export function PostCover({ post, priority = false }: { post: Post; priority?: boolean }) {
  return <Image className="post-cover" src={post.cover} alt={post.alt} width={1200} height={630}
    loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} />;
}

export function PostCards({ items }: { items: Post[] }) {
  return <div className="post-grid" data-filter-grid>
    {items.map((post) => (
      <FilterCard className="post-card" key={post.slug} id={post.slug}>
        <Link className="post-card-link" href={`/blog/${post.slug}/`} prefetch={false}>
          <PostCover post={post} />
          <div className="post-card-copy">
            <p className="post-meta">{post.category} · <time dateTime={post.date}>{post.dateLabel}</time></p>
            <h2>{post.title}</h2>
            <p>{post.excerpt}</p>
            <div className="card-read"><span>{post.minutes} min read</span><Arrow /></div>
          </div>
        </Link>
      </FilterCard>
    ))}
  </div>;
}

export function ProjectLinks({ project, detail = false }: { project: Project; detail?: boolean }) {
  const links = detail
    ? project.caseStudy.links.map((link) => link.url.endsWith("/Student-Habit-vs-Academic-Performance-Prediction")
        ? { ...link, url: project.links[0].url } : link)
    : project.links;
  if (project.slug === "victor-ai") return <p className="project-actions">The source repository is currently unavailable.</p>;
  return <ul className="project-actions">
    {links.map((link) => <li key={link.url}><a href={link.url} className="text-link" {...externalLinkProps}>{link.label} <Arrow /></a></li>)}
  </ul>;
}
