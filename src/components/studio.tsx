import { Arrow } from "@/components/portfolio";
import { StudioLinks } from "@/components/social-links";
import { externalLinkProps } from "@/content/external-links";
import { studio } from "@/content/studio";

export function StudioFounder() {
  return <article className="bento-card studio-founder" data-reveal>
    <p className="eyebrow"><span />Current venture</p>
    <h3>{studio.name}</h3>
    <p className="studio-role">{studio.role}</p>
    <p>{studio.summary}</p>
    <ul className="studio-highlights">{studio.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
    <StudioLinks showEmail />
  </article>;
}

export function StudioFeature({ heading: Heading = "h2" }: { heading?: "h2" | "h3" }) {
  return <article className="bento-card studio-feature" data-reveal>
    <div className="studio-feature-copy">
      <p className="eyebrow"><span />Live venture</p>
      <Heading>{studio.name}</Heading>
      <p>{studio.description}</p>
      <ul className="tags">{studio.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
    </div>
    <div className="studio-feature-links">
      <a className="button button-primary" href={studio.website} {...externalLinkProps} data-magnetic>Live Site <Arrow /></a>
      <ul aria-label="Interactive industry demos">
        {studio.demos.map(({ label, url }) => <li key={url}>
          <a className="text-link" href={url} {...externalLinkProps}>{label} <Arrow /></a>
        </li>)}
      </ul>
    </div>
  </article>;
}
