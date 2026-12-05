import type { ReactNode } from "react";
import { SiteChromeFooter, SiteChromeHeader } from "@/components/layout/SiteChrome";
import { PageTransition } from "@/components/layout/PageTransition";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteChromeHeader />
      <main id="main" className="pb-28">
        <PageTransition>{children}</PageTransition>
      </main>
      <SiteChromeFooter />
    </>
  );
}