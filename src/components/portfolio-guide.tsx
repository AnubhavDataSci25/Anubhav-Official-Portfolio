"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { externalLinkProps } from "@/content/external-links";
import { studio } from "@/content/studio";

export function PortfolioGuide({ whatsapp }: { whatsapp: string }) {
  const panel = useRef<HTMLDetailsElement>(null);
  const route = usePathname();
  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    element.open = false;
    const controller = new AbortController();
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && element.open) {
        element.open = false;
        element.querySelector("summary")?.focus();
      }
    }, { signal: controller.signal });
    document.addEventListener("pointerdown", (event) => {
      if (element.open && event.target instanceof Node && !element.contains(event.target)) element.open = false;
    }, { signal: controller.signal });
    return () => controller.abort();
  }, [route]);

  return <details className="portfolio-guide" ref={panel}>
    <summary aria-label="Open portfolio guide">Guide <span aria-hidden="true">↗</span></summary>
    <div className="guide-panel">
      <h2>Portfolio guide</h2>
      <p>Find Anubhav’s work, writing, or freelance services.</p>
      <nav aria-label="Portfolio guide">
        <Link href="/projects/">Explore projects</Link>
        <Link href="/blog/">Browse articles</Link>
        <Link href="/services/">Find a service</Link>
        <Link href="/contact/">Get in touch</Link>
        <a href={whatsapp} {...externalLinkProps}>Chat on WhatsApp</a>
      </nav>
      <div className="guide-studio">
        <h3>{studio.name}</h3>
        <p>{studio.services}</p>
        <nav aria-label="GridSpace Studio">
          <a href={studio.website} {...externalLinkProps}>Visit GridSpace Studio ↗</a>
          <a href={`mailto:${studio.email}`}>Email GridSpace Studio</a>
          {studio.demos.map(({ label, url }) => <a key={url} href={url} {...externalLinkProps}>{label} ↗</a>)}
        </nav>
      </div>
    </div>
  </details>;
}
