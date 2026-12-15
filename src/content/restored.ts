import projectRecords from "./restored/projects.json";
import postRecords from "./restored/posts.json";
import sourceProfile from "./restored/profile.json";

export type Destination = { label: string; url: string };
export type Project = {
  slug: string;
  title: string;
  summary: string;
  category: string;
  status: string;
  metric: string | null;
  theme: string;
  stack: string[];
  thumbnailStack: string[];
  links: Destination[];
  caseStudy: {
    title: string;
    tagline: string;
    description: string;
    objectives: string[];
    approach: string;
    results: string;
    stack: string[];
    links: Destination[];
  };
  assetPath: string;
};

export type Post = {
  slug: string;
  title: string;
  category: string;
  date: string;
  dateLabel: string;
  minutes: number;
  excerpt: string;
  cover: string;
  alt: string;
  author: string;
  description: string;
  related: string[];
};

export type TimelineEntry = {
  title: string;
  organization: string;
  period: string;
  paragraphs: string[];
  responsibilities: string[];
};

export type Credential = { title: string; issuer: string; date: string; credential: string | null; group: string };
export type SourceSection = { title: string; html: string };

export const projects: Project[] = projectRecords;
export const posts: Post[] = postRecords;
export const restored = sourceProfile;
export const resume = "/docs/Anubhav_Yadav_AI_Resume_Updated.pdf";

const projectBySlug = new Map(projects.map((project) => [project.slug, project]));
export const featuredProjects = ["legal-hr-assistant", "victor-ai", "clat-oracle-ai"].map((slug) => {
  const project = projectBySlug.get(slug);
  if (!project) throw new Error(`Missing featured project: ${slug}`);
  const featured = restored.featuredProjects.find((item) => item.slug === slug);
  return featured ? { ...project, summary: featured.summary, status: featured.status || project.status } : project;
});

const featuredSlugs = new Set([
  "open-vs-closed-llms-how-to-choose", "local-rag-500-pdf-manuals", "whatsapp-automation-small-business",
  "data-cleaning-mistakes-ml", "technical-blog-posts-that-rank",
]);
export const featuredPosts = posts.filter((post) => featuredSlugs.has(post.slug));
