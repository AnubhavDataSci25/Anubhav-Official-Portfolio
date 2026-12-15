"use client";

import { LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

const loadFeatures = () => import("./features").then((module) => module.default);

export function PortfolioMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">
    <LazyMotion features={loadFeatures} strict>{children}</LazyMotion>
  </MotionConfig>;
}
