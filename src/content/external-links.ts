export const externalLinkProps = { target: "_blank", rel: "noopener noreferrer" } as const;

// Apply the same link attributes to the trusted HTML restored from the original portfolio.
export function prepareRestoredLinks(html: string) {
  return html.replace(/<a\b(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi, (anchor) => {
    if (!/\shref=(?:"(?:https?:)?\/\/|'(?:https?:)?\/\/)/i.test(anchor)) return anchor;

    const attributes = /\s(target|rel)=("[^"]*"|'[^']*')/gi;
    const rel = new Set(externalLinkProps.rel.split(" "));
    for (const [, name, value] of anchor.matchAll(attributes)) {
      if (name.toLowerCase() === "rel") {
        value.slice(1, -1).split(/\s+/).filter(Boolean).forEach((token) => rel.add(token));
      }
    }
    return `${anchor.replace(attributes, "").slice(0, -1)} target="${externalLinkProps.target}" rel="${[...rel].join(" ")}">`;
  });
}
