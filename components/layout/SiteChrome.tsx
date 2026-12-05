"use client";

import { usePathname } from "next/navigation";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { HeaderWelcomeSlot } from "@/components/auth/HeaderWelcomeSlot";
import { ProductMobileStickyBar } from "@/components/product/ProductMobileStickyBar";

const MINIMAL_CHROME_PATHS = new Set(["/checkout"]);

function useMinimalChrome() {
  const pathname = usePathname();
  return MINIMAL_CHROME_PATHS.has(pathname ?? "");
}

export function SiteChromeHeader() {
  if (useMinimalChrome()) return null;
  return (
    <>
      <AnnouncementBar />
      <Header welcome={<HeaderWelcomeSlot />} />
    </>
  );
}

export function SiteChromeFooter() {
  if (useMinimalChrome()) return null;
  return (
    <>
      <Footer />
      <ProductMobileStickyBar />
      <WhatsAppButton />
    </>
  );
}