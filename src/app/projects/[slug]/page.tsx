import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { PageHeading, ProjectArt } from "@/components/portfolio";
import { ProjectLinks } from "@/components/restored";
import { projects } from "@/content/restored";
import { pageMetadata, staticSlugs } from "@/content/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return staticSlugs(projects);
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  return project ? pageMetadata(project.title, project.summary, `/projects/${slug}/`) : {};
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();

  return (
    <article className="container subpage">
      <Link className="text-link breadcrumb" href="/projects/">← All projects</Link>
      <PageHeading title={project.caseStudy.title} label={project.category}><p>{project.caseStudy.tagline}</p></PageHeading>
      <div className="detail-hero"><ViewTransition name={`project-${project.slug}`}><ProjectArt project={project} /></ViewTransition></div>
      <div className="detail-grid">
        <section className="prose">
          <h2>Overview</h2><p>{project.caseStudy.description}</p>
          <h2>Objectives</h2><ul>{project.caseStudy.objectives.map((item) => <li key={item}>{item}</li>)}</ul>
          <h2>Approach</h2><p>{project.caseStudy.approach}</p>
          <h2>Results</h2><p>{project.caseStudy.results}</p>
          <h2>Technology</h2><ul className="tags">{project.caseStudy.stack.map((tag) => <li key={tag}>{tag}</li>)}</ul>
        </section>
        <aside className="detail-aside">
          <dl><dt>Status</dt><dd>{project.status}</dd>{project.metric && <><dt>Reported outcome</dt><dd>{project.metric}</dd></>}</dl>
          <ProjectLinks project={project} detail />
        </aside>
      </div>
    </article>
  );
}
