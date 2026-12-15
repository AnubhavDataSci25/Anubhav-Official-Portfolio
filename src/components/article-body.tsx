"use client";

import { useEffect, useRef } from "react";

const widgets: Record<string, string> = {
  "local-rag-500-pdf-manuals": "/article-widgets/workflow.js",
  "open-vs-closed-llms-how-to-choose": "/article-widgets/llm-widgets.js",
};

export function ArticleBody({ html, slug }: { html: string; slug: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const article = root.current;
    if (!article) return;
    const controller = new AbortController();
    const cleanups: (() => void)[] = [];
    const modulePath = widgets[slug];

    if (modulePath) {
      import(/* webpackIgnore: true */ modulePath).then((loaded: {
        init(element: HTMLElement, signal: AbortSignal): (() => void) | undefined;
      }) => {
        if (controller.signal.aborted) return;
        const cleanup = loaded.init(article, controller.signal);
        if (cleanup) cleanups.push(cleanup);
      }).catch(() => {
        article.querySelector("[data-widget-status]")?.removeAttribute("hidden");
      });
    }

    for (const code of article.querySelectorAll("pre > code")) {
      const pre = code.parentElement;
      if (!pre) continue;
      const existing = pre.previousElementSibling;
      const restored = existing instanceof HTMLButtonElement && pre.parentElement?.querySelector("pre") === pre;
      const button = restored ? existing : document.createElement("button");
      button.classList.add("copy-code");
      button.type = "button";
      button.textContent = "Copy code";
      if (!restored) pre.before(button);
      button.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(code.textContent);
          button.textContent = "Copied";
        } catch {
          button.textContent = "Select and copy the code";
        }
      }, { signal: controller.signal });
      if (!restored) cleanups.push(() => button.remove());
    }

    return () => {
      controller.abort();
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [html, slug]);

  return <div ref={root} className="article-body">
    <div className="source-copy" dangerouslySetInnerHTML={{ __html: html }} />
    <p data-widget-status hidden>Interactive controls are unavailable. The article and diagrams are still available above.</p>
  </div>;
}
