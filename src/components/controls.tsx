"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { animate } from "motion/mini";
import { AnimatePresence, LayoutGroup, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { routes } from "@/content/site";
import { layoutSpring, overlayTransition } from "./motion/presets";

const themeKey = "portfolio-theme";
const modes = ["system", "light", "dark"] as const;
type Theme = (typeof modes)[number];

export function ThemeControl() {
  const [theme, setTheme] = useState<Theme>("system");

  useEffect(() => {
    const setting = document.documentElement.dataset.theme;
    if (setting === "light" || setting === "dark") setTheme(setting);
  }, []);

  function toggleTheme() {
    const nextTheme = modes[(modes.indexOf(theme) + 1) % modes.length];
    if (nextTheme === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = nextTheme;
    try { localStorage.setItem(themeKey, nextTheme); } catch {}
    setTheme(nextTheme);
  }

  return (
    <button className="theme-button" type="button" onClick={toggleTheme}
      aria-label={`Theme: ${theme}. Switch to ${modes[(modes.indexOf(theme) + 1) % modes.length]} theme`}
      title={`Theme: ${theme}`}>
      <span aria-hidden="true">{theme === "light" ? "☀" : theme === "dark" ? "☾" : "◐"}</span>
    </button>
  );
}

const primaryNav = [routes[1], routes[2], routes[4]];
const aboutNav = [routes[3], routes[5], routes[6]];

export function Navigation() {
  const path = usePathname();
  const reduced = useReducedMotion();
  const desktop = useRef<HTMLDetailsElement>(null);
  const mobile = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const panels = [desktop.current, mobile.current];
    const animations = new Map<Element, ReturnType<typeof animate>>();
    const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)");

    function setClosed(details: HTMLDetailsElement) {
      const panel = details.querySelector<HTMLElement>(".nav-panel");
      if (!panel || prefersReduced.matches || !panel.animate) {
        details.open = false;
        return;
      }
      if (panel.inert) return;
      panel.inert = true;
      animations.get(panel)?.cancel();
      const animation = animate(panel, { opacity: [1, 0], transform: ["none", "translateY(-5px) scale(.98)"] },
        { ...overlayTransition, duration: .14 });
      animations.set(panel, animation);
      void animation.then(() => {
        if (animations.get(panel) !== animation) return;
        details.open = false;
        panel.inert = false;
        animation.cancel();
        animations.delete(panel);
      });
    }

    function onToggle(event: Event) {
      const details = event.currentTarget as HTMLDetailsElement;
      const panel = details.querySelector<HTMLElement>(".nav-panel");
      if (!panel) return;
      animations.get(panel)?.cancel();
      animations.delete(panel);
      panel.inert = false;
      if (!details.open || prefersReduced.matches || !panel.animate) return;

      const animation = animate(panel, { opacity: [.55, 1], transform: ["translateY(-8px) scale(.985)", "none"] }, overlayTransition);
      animations.set(panel, animation);
      panel.querySelectorAll("a").forEach((link, index) => {
        const entrance = animate(link, { opacity: [.62, 1], transform: ["translateY(-4px)", "none"] },
          { ...overlayTransition, delay: Math.min(index, 5) * .025 });
        animations.set(link, entrance);
      });
    }

    function onSummaryClick(event: MouseEvent) {
      const details = (event.currentTarget as HTMLElement).parentElement;
      if (details instanceof HTMLDetailsElement && details.open) {
        event.preventDefault();
        setClosed(details);
      }
    }

    function closeOnOutside(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      for (const panel of panels) {
        if (panel?.open && !panel.contains(event.target)) setClosed(panel);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      const panel = panels.find((entry) => entry?.open);
      if (panel) {
        panel.querySelector("summary")?.focus();
        setClosed(panel);
      }
    }

    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    for (const panel of panels) {
      panel?.addEventListener("toggle", onToggle);
      panel?.querySelector("summary")?.addEventListener("click", onSummaryClick);
    }
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
      for (const panel of panels) {
        panel?.removeEventListener("toggle", onToggle);
        panel?.querySelector("summary")?.removeEventListener("click", onSummaryClick);
      }
      animations.forEach((animation) => animation.cancel());
    };
  }, []);

  useEffect(() => {
    if (desktop.current) desktop.current.open = false;
    if (mobile.current) mobile.current.open = false;
  }, [path]);

  function navLink(route: (typeof routes)[number], underline = false) {
    const current = path.replace(/\/$/, "") === route.href.replace(/\/$/, "");
    const section = route.href !== "/" && `${path.replace(/\/$/, "")}/`.startsWith(route.href);
    return (
      <Link key={route.href} href={route.href} prefetch={false} aria-current={current ? "page" : section ? "location" : undefined}
        onClick={() => {
          if (desktop.current) desktop.current.open = false;
          if (mobile.current) mobile.current.open = false;
        }}>
        {route.label}
        {underline && (current || section) && <m.span className="nav-active-indicator" aria-hidden="true"
          layoutId={reduced ? undefined : "primary-nav"} transition={layoutSpring} />}
      </Link>
    );
  }

  return (
    <>
      <LayoutGroup id="main-nav">
        <nav className="nav-desktop" aria-label="Main navigation">
          {primaryNav.map((route) => navLink(route, true))}
          <details className="nav-dropdown" ref={desktop}>
            <summary>About <span aria-hidden="true">⌄</span>
              {aboutNav.some((route) => `${path.replace(/\/$/, "")}/`.startsWith(route.href)) &&
                <m.span className="nav-active-indicator" aria-hidden="true"
                  layoutId={reduced ? undefined : "primary-nav"} transition={layoutSpring} />}
            </summary>
            <div className="nav-panel">{aboutNav.map((route) => navLink(route))}</div>
          </details>
        </nav>
      </LayoutGroup>
      <div className="header-actions">
        <ThemeControl />
        <Link className="header-contact" href="/contact/" prefetch={false} aria-current={path.replace(/\/$/, "") === "/contact" ? "page" : undefined}>
          Let’s talk <span aria-hidden="true">↗</span>
        </Link>
        <details className="nav-mobile" ref={mobile}>
          <summary aria-label="Navigation menu"><span aria-hidden="true">☰</span></summary>
          <nav className="nav-panel" aria-label="Mobile navigation">{routes.map((route) => navLink(route))}</nav>
        </details>
      </div>
    </>
  );
}

export function CopyEmail({ email }: { email: string }) {
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setMessage("Email copied.");
    } catch {
      setMessage("Select the email address to copy it.");
    }
  }

  return (
    <div className="copy-email">
      <button type="button" className="button button-outline" onClick={copy}>Copy email</button>
      <span role="status">
        <AnimatePresence initial={false}>
          {message && <m.span key={message} initial={{ opacity: .3 }} animate={{ opacity: 1 }}
            exit={{ opacity: 0 }} transition={{ duration: .18 }}>{message}</m.span>}
        </AnimatePresence>
      </span>
    </div>
  );
}
