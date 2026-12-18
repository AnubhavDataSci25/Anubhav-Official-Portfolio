import { PageHeading, ProjectCards } from "@/components/portfolio";
import { projects } from "@/content/restored";
import { CollectionFilter } from "@/components/filter";
import { StudioFeature } from "@/components/studio";
import { pageMetadata } from "@/content/site";

const description = "Selected projects in applied machine learning, retrieval-augmented generation, and AI automation.";
export const metadata = pageMetadata("Projects", description, "/projects/");

export default function ProjectsPage() {
  return (
    <div className="container subpage">
      <PageHeading title="Projects"><p>{description}</p></PageHeading>
      <StudioFeature />
      <CollectionFilter label="projects" records={projects.map((project) => ({
        id: project.slug, category: project.category,
        search: [project.title, project.caseStudy.title, project.summary, ...project.caseStudy.stack].join(" "),
      }))}><ProjectCards items={projects} /></CollectionFilter>
    </div>
  );
}
