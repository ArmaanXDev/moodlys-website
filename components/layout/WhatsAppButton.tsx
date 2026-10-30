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
      className="fixed z-[90] block cursor-pointer transition-transform motion-safe:hover:scale-[1.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold max-sm:bottom-[max(5.5rem,env(safe-area-inset-bottom))]"
      style={{
        bottom: "max(1.25rem, env(safe-area-inset-bottom, 0px))",
        right: "max(1.25rem, env(safe-area-inset-right, 0px))",
      }}
      aria-label="Chat with MOODLYS on WhatsApp"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_4px_18px_rgba(0,0,0,0.28)] ring-2 ring-white/30">
        <WhatsAppIcon size={32} variant="mono" className="block shrink-0 text-white" />
      </span>
    </a>
  );
}
