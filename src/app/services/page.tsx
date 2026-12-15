import Link from "next/link";
import { Arrow, ContactBand, PageHeading, ServiceList } from "@/components/portfolio";
import { RestoredSections } from "@/components/restored";
import { ServiceQuiz } from "@/components/service-quiz";
import { restored } from "@/content/restored";
import { pageMetadata } from "@/content/site";

const description = "Tailored freelance solutions to translate intricate data concepts and requirements into reliable, production-ready deliverables.";
export const metadata = pageMetadata("Freelance services & pricing", description, "/services/");

export default function ServicesPage() {
  return (
    <div className="container subpage">
      <PageHeading label="Freelance services" title="Technical Writing, Data Science & AI Automation That Grow Your Business"><p>{restored.serviceIntro}</p></PageHeading>
      <ServiceList />
      <section className="restored-section" id="pricing">
        <h2>Transparent pricing</h2>
        <p>{restored.pricingIntro}</p>
        {restored.prices.map((group) => <section className="pricing-group" key={group.title} data-reveal>
          <h3>{group.title}</h3>
          {group.context.length > 0 && <p className="source-copy" dangerouslySetInnerHTML={{ __html: group.context.join(" · ") }} />}
          <div className="pricing-grid">
            {group.items.map((item) => <article className="bento-card price-card" key={item.title}>
              {item.popular && <p className="eyebrow"><span />Most popular</p>}
              <h4>{item.title}</h4>
              <p className="price">{item.price}<small>{item.suffix}</small></p>
              <ul>{item.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
              <Link className="text-link" href="/contact/">Discuss this plan <Arrow /></Link>
            </article>)}
          </div>
        </section>)}
      </section>
      <ServiceQuiz questions={restored.quiz} />
      <RestoredSections sections={restored.serviceSections} />
      <div className="closing"><ContactBand /></div>
    </div>
  );
}
