import Link from "next/link";
import { Arrow, PageHeading } from "@/components/portfolio";
import { PostCards, PostCover } from "@/components/restored";
import { CollectionFilter } from "@/components/filter";
import { posts } from "@/content/restored";
import { pageMetadata } from "@/content/site";

const description = "Practical guides and engineering breakdowns on workflow automation, reliable ML practices, and developer-centric technical writing.";
export const metadata = pageMetadata("Writing", description, "/blog/");

export default function BlogPage() {
  const featured = posts[0];
  return <div className="container subpage">
    <PageHeading title="Writing"><p>{description}</p></PageHeading>
    <Link className="featured-post" href={`/blog/${featured.slug}/`}>
      <PostCover post={featured} priority />
      <div className="featured-post-copy">
        <p className="eyebrow"><span />Featured article</p>
        <h2>{featured.title}</h2>
        <p>{featured.excerpt}</p>
        <span className="text-link">Read the article <Arrow /></span>
      </div>
    </Link>
    <CollectionFilter label="articles" records={posts.map((post) => ({
      id: post.slug, category: post.category, search: `${post.title} ${post.excerpt}`,
    }))}><PostCards items={posts} /></CollectionFilter>
  </div>;
}
