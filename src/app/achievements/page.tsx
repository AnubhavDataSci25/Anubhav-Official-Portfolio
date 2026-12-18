import Link from "next/link";
import { Arrow, PageHeading, ProofPoints } from "@/components/portfolio";
import { externalLinkProps } from "@/content/external-links";
import { restored } from "@/content/restored";
import { pageMetadata } from "@/content/site";

export const metadata = pageMetadata("Achievements", "Anubhav Yadav’s academic awards, hackathons, and leadership.", "/achievements/");

export default function AchievementsPage() {
  return (
    <div className="container subpage">
      <PageHeading title="Achievements" />
      <ProofPoints items={restored.achievementStats} />
      <section className="restored-section">
        <h2>Awards, competitions & leadership</h2>
        <div className="bento">
          {restored.achievements.map((item) => <article className="bento-card achievement-item" key={item.title} data-reveal>
            {item.context && <p className="eyebrow"><span />{item.context}</p>}
            <h3>{item.title}</h3>
            {item.details.map((detail, index) => <p key={`${detail}-${index}`}>{detail}</p>)}
            {item.credential && <a className="text-link" href={item.credential} {...externalLinkProps}>View certificate <Arrow /></a>}
          </article>)}
        </div>
      </section>
      <Link className="text-link" href="/qualifications/#certifications">Licenses & certifications <Arrow /></Link>
    </div>
  );
}
