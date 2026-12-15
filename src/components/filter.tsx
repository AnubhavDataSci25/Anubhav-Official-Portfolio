"use client";

import { createContext, forwardRef, useContext, useId, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, LayoutGroup, useIsPresent, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { easeOut, layoutSpring } from "./motion/presets";

export type FilterRecord = { id: string; category: string; search: string };

const FilterResults = createContext<Set<string> | null>(null);

const ResultCard = forwardRef<HTMLElement, { className: string; id: string; children: ReactNode }>(function ResultCard(
  { className, id, children }, ref,
) {
  const present = useIsPresent();
  const reduced = useReducedMotion();
  return <m.article ref={ref} className={className} data-id={id}
    inert={!present} aria-hidden={present ? undefined : true}
    layout={reduced ? false : "position"}
    initial={reduced ? false : { opacity: 0, scale: .98 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={reduced ? undefined : { opacity: 0, scale: .98 }}
    transition={{ layout: layoutSpring, opacity: { duration: reduced ? 0 : .2, ease: easeOut } }}>
    {children}
  </m.article>;
});

export function FilterCard({ id, className, children, project = false }: {
  id: string; className: string; children: ReactNode; project?: boolean;
}) {
  const visible = useContext(FilterResults);
  const reduced = useReducedMotion();
  if (!visible) return <article className={className} data-id={id} data-reveal data-project-panel={project || undefined}>{children}</article>;

  return (
    <AnimatePresence initial={false} mode={reduced ? "sync" : "popLayout"}>
      {visible.has(id) && <ResultCard key={id} id={id} className={className}>{children}</ResultCard>}
    </AnimatePresence>
  );
}

export function CollectionFilter({ label, records, search = true, children }: {
  label: string;
  records: FilterRecord[];
  search?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const reduced = useReducedMotion();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const categories = ["All", ...new Set(records.map((item) => item.category))];
  const term = query.trim().toLocaleLowerCase();
  const visibleIds = useMemo(() => new Set(records.filter((item) =>
    (category === "All" || item.category === category) &&
    (!term || item.search.toLocaleLowerCase().includes(term)),
  ).map((item) => item.id)), [category, records, term]);

  return <LayoutGroup id={id}>
    <div className="filter-controls" aria-label={`Filter ${label}`}>
      <div className="filter-categories" role="group" aria-label="Categories">
        {categories.map((value) => (
          <m.button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)}
            whileTap={reduced ? undefined : { scale: .96 }} transition={layoutSpring}>
            {category === value && <m.span aria-hidden="true" className="filter-indicator"
              layoutId={reduced ? undefined : "selected-filter"} transition={layoutSpring} />}
            <span className="filter-button-label">{value}</span>
          </m.button>
        ))}
      </div>
      {search && <label className="filter-search" htmlFor={id}><span>Search {label}</span>
        <input id={id} type="search" placeholder={`Search ${label}`} value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>}
    </div>
    <p className="filter-status" role="status">{visibleIds.size} {label}{visibleIds.size === 0 ? " found" : ""}</p>
    <FilterResults.Provider value={visibleIds}>{children}</FilterResults.Provider>
  </LayoutGroup>;
}
