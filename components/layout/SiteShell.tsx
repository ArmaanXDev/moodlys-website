import type { ReactNode } from "react";
import { DiwaliAtmosphere } from "@/components/festive/DiwaliAtmosphere";
import { HeaderWelcome } from "@/components/auth/HeaderWelcome";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { PageTransition } from "@/components/layout/PageTransition";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <DiwaliAtmosphere />
      <AnnouncementBar />
      <Header welcome={<HeaderWelcome />} />
      <main id="main">
        <PageTransition>{children}</PageTransition>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
