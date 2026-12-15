"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, useInView, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { easeOut } from "./presets";

export function ProfessionalRoles({ roles }: { roles: string[] }) {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const root = useRef<HTMLParagraphElement>(null);
  const inView = useInView(root);

  useEffect(() => {
    if (!inView || reduced || roles.length < 2) return;
    let timer: number | undefined;
    function refresh() {
      window.clearInterval(timer);
      if (!document.hidden) {
        timer = window.setInterval(() => setActive((value) => (value + 1) % roles.length), 3100);
      }
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.clearInterval(timer);
    };
  }, [inView, reduced, roles.length]);

  return <p className="hero-role" ref={root}>
    <span className="sr-only hero-role-static">{roles.join(" · ")}</span>
    <AnimatePresence initial={false} mode="wait">
      <m.span className="hero-role-value" key={roles[active]} aria-hidden="true"
        initial={reduced ? false : { opacity: .4, y: 7 }} animate={{ opacity: 1, y: 0 }}
        exit={reduced ? undefined : { opacity: 0, y: -5 }}
        transition={{ duration: .18, ease: easeOut }}>{roles[active]}</m.span>
    </AnimatePresence>
  </p>;
}
