import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { isWhatsAppConfigured, whatsappLink } from "@/lib/config/site";

export function WhatsAppButton() {
  if (!isWhatsAppConfigured()) {
    return null;
  }

  const href = whatsappLink();
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="fixed z-[90] block transition-transform motion-safe:hover:scale-[1.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      style={{
        bottom: "max(1.25rem, env(safe-area-inset-bottom, 0px))",
        right: "max(1.25rem, env(safe-area-inset-right, 0px))",
      }}
      aria-label="Chat with MOODLYS on WhatsApp"
    >
      <WhatsAppIcon
        size={56}
        variant="brand"
        className="drop-shadow-[0_4px_14px_rgba(0,0,0,0.18)]"
      />
    </a>
  );
}
