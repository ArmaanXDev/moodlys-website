import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { ChromeGate } from "@/components/layout/ChromeGate";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { HeaderWelcomeSlot } from "@/components/auth/HeaderWelcomeSlot";
import { ProductMobileStickyBar } from "@/components/product/ProductMobileStickyBar";

/** Routes that hide the announcement bar, header, footer, and floating widgets. */
const MINIMAL_CHROME_PATHS = ["/checkout", "/thankyou"] as const;

/**
 * Server Component. Header/Footer are rendered on the server and passed into the
 * small client gate, so the footer's links, icons, and copy never become client JS.
 */
export function SiteChromeHeader() {
  return (
    <ChromeGate hiddenOn={MINIMAL_CHROME_PATHS}>
      <AnnouncementBar />
      <Header welcome={<HeaderWelcomeSlot />} />
    </ChromeGate>
  );
}

export function SiteChromeFooter() {
  return (
    <ChromeGate hiddenOn={MINIMAL_CHROME_PATHS}>
      <Footer />
      <ProductMobileStickyBar />
      <WhatsAppButton />
    </ChromeGate>
  );
}
