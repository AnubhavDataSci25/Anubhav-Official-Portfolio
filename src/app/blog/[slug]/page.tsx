import { readFile } from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow, PageHeading, PostList } from "@/components/portfolio";
import { ArticleBody } from "@/components/article-body";
import { PostCover } from "@/components/restored";
import { StructuredData, personData, schemaContext } from "@/components/structured-data";
import { prepareRestoredLinks } from "@/content/external-links";
import { posts } from "@/content/restored";
import { articleModified, pageMetadata, siteUrl, staticSlugs } from "@/content/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return staticSlugs(posts);
}

const widgetStyles: Record<string, string> = {
  "local-rag-500-pdf-manuals": "/article-widgets/workflow.css",
  "open-vs-closed-llms-how-to-choose": "/article-widgets/llm-widgets.css",
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = posts.find((item) => item.slug === slug);
  return post ? pageMetadata(post.title, post.description, `/blog/${slug}/`, post) : {};
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = posts.find((item) => item.slug === slug);
  if (!post) notFound();
  const route = `/blog/${slug}/`;
  const canonical = new URL(route, siteUrl).href;
  const author = personData();
  const article = await readFile(path.join(process.cwd(), "src", "content", "restored", "articles", `${slug}.html`), "utf-8");
  const related = post.related.flatMap((item) => {
    const article = posts.find((entry) => entry.slug === item);
    return article ? [article] : [];
  });

  return (
    <article className="container subpage reading article-page">
      <StructuredData data={{ "@context": schemaContext, "@graph": [
        {
          "@type": "BlogPosting", "@id": `${canonical}#article`, url: canonical, mainEntityOfPage: canonical,
          headline: post.title, description: post.description, image: new URL(post.cover, siteUrl).href,
          datePublished: post.date, dateModified: articleModified(route), articleSection: post.category,
          author: { "@type": "Person", "@id": author["@id"], name: author.name, url: new URL("/about/", siteUrl).href },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteUrl.href },
            { "@type": "ListItem", position: 2, name: "Blog & Insights", item: new URL("/blog/", siteUrl).href },
            { "@type": "ListItem", position: 3, name: post.title, item: canonical },
          ],
        },
      ] }} />
      {widgetStyles[slug] && <link rel="stylesheet" href={widgetStyles[slug]} precedence="article" />}
      <Link className="text-link breadcrumb" href="/blog/">← All writing</Link>
      <PageHeading label={post.category} title={post.title}>
        <p className="article-meta"><Link href="/about/">{post.author}</Link> · <time dateTime={post.date}>{post.dateLabel}</time> · {post.minutes} min read</p>
      </PageHeading>
      <PostCover post={post} priority />
      <ArticleBody html={prepareRestoredLinks(article)} slug={slug} />
      {related.length > 0 && <section className="restored-section"><h2>Related articles</h2><PostList items={related} /></section>}
      <Link href="/blog/" className="text-link">Back to all writing <Arrow /></Link>
    </article>
  );
}
