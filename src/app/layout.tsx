import type { Metadata } from "next";
import { ViewTransition, type ReactNode } from "react";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource-variable/dm-sans";
import { Footer, Header } from "@/components/portfolio";
import { profile } from "@/content/portfolio";
import { MotionDirector } from "@/components/motion/director";
import { PortfolioMotion } from "@/components/motion/provider";
import { PortfolioGuide } from "@/components/portfolio-guide";
import { indexable, siteUrl } from "@/content/site";
import "./globals.css";
import "./redesign.css";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
  title: { default: "Anubhav Yadav | Data Science, Technical Writing & AI Automation", template: "%s | Anubhav Yadav" },
  description: "Freelance Data Science, Technical Writing, and AI Automation specialist. Transforming data into insights and building intelligent automated solutions.",
  authors: [{ name: profile.name }],
  icons: { icon: "/media/mark.png" },
  manifest: "/manifest.webmanifest",
};

const themeSetup = `try {
  var theme = localStorage.getItem("portfolio-theme");
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
} catch {}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeSetup }} /></head>
      <body id="top">
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <PortfolioMotion>
          <Header />
          <MotionDirector />
          <ViewTransition default="none" enter="route-in" exit="route-out" update="route-change">
            <main id="main-content" tabIndex={-1}>{children}</main>
          </ViewTransition>
          <Footer />
          <PortfolioGuide whatsapp={profile.whatsapp} />
        </PortfolioMotion>
      </body>
    </html>
  );
}
