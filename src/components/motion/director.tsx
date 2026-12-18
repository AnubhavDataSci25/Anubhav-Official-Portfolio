"use client";

import { animate } from "motion/mini";
import { useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { easeOut, pointerSpring } from "./presets";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const reducedQuery = "(prefers-reduced-motion: reduce)";

function runEntrance(root: HTMLElement, play: (element: HTMLElement, transform: string, duration: number, delay?: number, opacity?: number, end?: string) => void) {
  const loadedLate = performance.now() > 1500;
  const nameStart = loadedLate ? "translateY(14px)" : "translateY(102%)";
  const steps: [string, string, number, number, number?][] = [
    [".hero-content > .availability", "translateY(14px)", .46, 0],
    [".home-hero .name-mask:first-child > span", nameStart, .74, .035, .68],
    [".home-hero .name-mask:nth-child(2) > span", nameStart, .77, .11, .68],
    [".home-hero .disciplines, .home-hero .hero-role", "translateY(12px)", .48, .16],
    [".hero-description > p:last-child", "translateY(13px)", .52, .22],
    [".home-hero .hero-founder, .home-hero .actions > a, .home-hero-work", "translateY(13px) scale(.96)", .51, .28],
    [".hero-socials > a", "translateY(9px) scale(.95)", .48, .38],
    [".home-hero-halo", "scale(.96)", .76, .12, .62],
  ];

  for (const [selector, transform, duration, delay, opacity] of steps) {
    root.querySelectorAll<HTMLElement>(selector).forEach((element, index) =>
      play(element, transform, duration, delay + index * .065, opacity));
  }
}

function usePointerDepth(route: string) {
  const x = useSpring(0, pointerSpring);
  const y = useSpring(0, pointerSpring);
  const target = useRef<HTMLElement | null>(null);

  useMotionValueEvent(x, "change", (value) => {
    target.current?.style.setProperty("--shift-x", `${value}px`);
    target.current?.style.setProperty("--tilt-y", `${value / 2}deg`);
  });
  useMotionValueEvent(y, "change", (value) => {
    target.current?.style.setProperty("--shift-y", `${value}px`);
    target.current?.style.setProperty("--tilt-x", `${-value / 2}deg`);
  });

  useEffect(() => {
    const reduced = matchMedia(reducedQuery);
    const pointer = matchMedia("(hover: hover) and (pointer: fine) and (min-width: 960px)");
    const abort = new AbortController();
    function clear() {
      for (const key of ["--pointer-x", "--pointer-y", "--shift-x", "--shift-y", "--tilt-x", "--tilt-y"]) {
        target.current?.style.removeProperty(key);
      }
      target.current = null;
      x.jump(0);
      y.jump(0);
    }
    function center() { x.set(0); y.set(0); }
    document.addEventListener("pointermove", (event) => {
      if (!pointer.matches || reduced.matches || event.pointerType === "touch") return;
      const element = event.target instanceof Element
        ? event.target.closest<HTMLElement>("[data-magnetic], [data-depth], .bento-card, .project-visual-link, .post-card")
        : null;
      if (!element) return center();
      if (target.current !== element) clear();
      target.current = element;
      const bounds = element.getBoundingClientRect();
      const px = clamp((event.clientX - bounds.left) / bounds.width);
      const py = clamp((event.clientY - bounds.top) / bounds.height);
      element.style.setProperty("--pointer-x", `${px * 100}%`);
      element.style.setProperty("--pointer-y", `${py * 100}%`);
      x.set((px - .5) * 14);
      y.set((py - .5) * 14);
    }, { passive: true, signal: abort.signal });
    document.documentElement.addEventListener("pointerleave", center, { signal: abort.signal });
    reduced.addEventListener("change", clear, { signal: abort.signal });
    pointer.addEventListener("change", clear, { signal: abort.signal });

    return () => { abort.abort(); clear(); };
  }, [route, x, y]);
}

export function MotionDirector() {
  const route = usePathname();
  const reduced = useReducedMotion();
  const updateScroll = useRef<(() => void) | null>(null);
  const { scrollY, scrollYProgress } = useScroll({ trackContentSize: true });
  const readingProgress = useMotionValue(0);
  const smoothed = useSpring(readingProgress, { stiffness: 210, damping: 33, restDelta: .001 });
  const progress = useTransform(smoothed, clamp);
  useMotionValueEvent(scrollY, "change", () => updateScroll.current?.());
  useMotionValueEvent(scrollYProgress, "change", () => updateScroll.current?.());
  usePointerDepth(route);

  useEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;
    const header = document.querySelector(".site-header");
    const article = main.querySelector(".article-body");
    const contents = Array.from(article?.querySelectorAll<HTMLAnchorElement>('a.toc-link[href^="#"]') ?? [])
      .flatMap((link) => {
        const heading = document.getElementById(link.hash.slice(1));
        return heading ? [{ link, heading }] : [];
      });
    const media = matchMedia(reducedQuery);
    const fine = matchMedia("(min-width: 960px) and (pointer: fine)");
    const active = new Set<HTMLElement>();
    const timelineEntries = new Map<HTMLElement, Element>();
    const seen = new WeakSet<HTMLElement>();
    const running = new Map<HTMLElement, ReturnType<typeof animate>>();
    const counters = new Map<HTMLElement, number>();
    const abort = new AbortController();
    let frame = 0;
    let currentSection: HTMLAnchorElement | undefined;

    function play(element: HTMLElement, transform: string, duration: number, delay = 0, opacity = .7, end = "none") {
      if (media.matches || !element.animate) return;
      running.get(element)?.cancel();
      const animation = animate(element, { opacity: [opacity, 1], transform: [transform, end] },
        { duration, delay, ease: easeOut });
      running.set(element, animation);
      void animation.then(() => {
        if (running.get(element) === animation) running.delete(element);
      });
    }

    function count(node: HTMLElement) {
      const text = node.dataset.count ?? "";
      const match = /^(\d+)(.*)$/.exec(text);
      if (!match) return;
      const from = performance.now();
      const value = Number(match[1]);
      const suffix = match[2];
      function tick(now: number) {
        const ratio = clamp((now - from) / 640);
        if (ratio === 1 || media.matches || !node.isConnected) {
          node.textContent = text;
          counters.delete(node);
          return;
        }
        node.textContent = `${Math.round(value * (1 - (1 - ratio) ** 3))}${suffix}`;
        counters.set(node, requestAnimationFrame(tick));
      }
      counters.set(node, requestAnimationFrame(tick));
    }

    function update() {
      frame = 0;
      let value = scrollYProgress.get();
      if (article) {
        const rect = article.getBoundingClientRect();
        value = clamp((innerHeight * .65 - rect.top) / Math.max(1, rect.height));
        const current = contents.findLast(({ heading }) => heading.getBoundingClientRect().top <= innerHeight * .35)?.link;
        if (current !== currentSection) {
          currentSection?.removeAttribute("aria-current");
          current?.setAttribute("aria-current", "location");
          currentSection = current;
        }
      }
      readingProgress.set(value);
      header?.classList.toggle("is-scrolled", scrollY.get() > 12);
      if (media.matches) return;

      for (const element of active) {
        if (!element.isConnected) { active.delete(element); continue; }
        const rect = element.getBoundingClientRect();
        if (element.hasAttribute("data-timeline")) {
          element.style.setProperty("--timeline-progress", String(clamp((innerHeight * .75 - rect.top) / Math.max(1, rect.height))));
          const entries = Array.from(element.children);
          const current = entries.findLast((entry) => entry.getBoundingClientRect().top <= innerHeight * .68);
          const previous = timelineEntries.get(element);
          if (current !== previous) {
            previous?.removeAttribute("data-timeline-current");
            current?.setAttribute("data-timeline-current", "");
            if (current) timelineEntries.set(element, current);
            else timelineEntries.delete(element);
          }
        } else if (fine.matches) {
          const position = clamp((innerHeight - rect.top) / (innerHeight + rect.height)) - .5;
          element.style.setProperty("--project-shift", `${position * 40}px`);
          if (element.classList.contains("post-cover")) element.style.setProperty("--cover-shift", `${position * 17}px`);
        }
      }
    }

    function schedule() { if (!frame) frame = requestAnimationFrame(update); }
    updateScroll.current = schedule;
    const visibility = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const element = entry.target as HTMLElement;
        if (entry.isIntersecting) active.add(element);
        else active.delete(element);
      }
      schedule();
    }, { rootMargin: "16% 0px" });

    const reveal = new IntersectionObserver((entries) => {
      let index = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        reveal.unobserve(target);
        if (media.matches) continue;
        const element = target as HTMLElement;
        const heading = element.classList.contains("section-heading") || element.classList.contains("page-heading");
        const timeline = element.matches("[data-timeline] li");
        const shift = timeline && fine.matches
          ? `translateX(${index % 2 === 0 ? -13 : 13}px) translateY(8px)`
          : `translateY(${heading ? 22 : 14}px) scale(${heading ? 1 : .986})`;
        play(element, shift, heading ? .58 : .5, Math.min(index++, 4) * .045);
        const number = element.querySelector<HTMLElement>("[data-count]");
        if (number) count(number);
      }
    }, { threshold: .1 });

    function register() {
      document.querySelectorAll<HTMLElement>(
        "[data-reveal], .section-heading, .page-heading, .footer-links > *, .footer-wordmark, .article-page .post-cover, .post-card-copy, .credential-card .eyebrow, .project-grid:not(.project-showcase) .project-copy",
      ).forEach((element) => {
        if (seen.has(element)) return;
        seen.add(element);
        reveal.observe(element);
      });
      main?.querySelectorAll<HTMLElement>("[data-timeline], .project-showcase [data-project-panel], .article-page .post-cover")
        .forEach((element) => visibility.observe(element));
      schedule();
    }

    function clearAnimations() {
      running.forEach((animation) => animation.cancel());
      running.clear();
      counters.forEach((id, node) => { cancelAnimationFrame(id); node.textContent = node.dataset.count ?? ""; });
      counters.clear();
    }
    const mutations = new MutationObserver((entries) => {
      if (entries.some((entry) => Array.from(entry.addedNodes).some((node) => node instanceof HTMLElement))) register();
    });
    mutations.observe(main, { childList: true, subtree: true });
    window.addEventListener("resize", schedule, { passive: true, signal: abort.signal });
    media.addEventListener("change", clearAnimations, { signal: abort.signal });

    if (header instanceof HTMLElement && route === "/") play(header, "translateY(-9px)", .42);
    if (route === "/") runEntrance(main, play);
    register();

    return () => {
      abort.abort();
      updateScroll.current = null;
      cancelAnimationFrame(frame);
      visibility.disconnect();
      reveal.disconnect();
      mutations.disconnect();
      currentSection?.removeAttribute("aria-current");
      timelineEntries.forEach((entry) => entry.removeAttribute("data-timeline-current"));
      clearAnimations();
    };
  }, [readingProgress, route, scrollY, scrollYProgress]);

  return <m.div className="scroll-progress" style={{ scaleX: reduced ? readingProgress : progress }} aria-hidden="true" />;
}
