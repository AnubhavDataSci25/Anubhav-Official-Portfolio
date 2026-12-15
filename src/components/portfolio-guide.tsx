"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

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
        <a href={whatsapp}>Chat on WhatsApp</a>
      </nav>
    </div>
  </details>;
}
