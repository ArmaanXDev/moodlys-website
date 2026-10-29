"use client";

import { MessageCircle } from "lucide-react";
import { isWhatsAppConfigured, whatsappLink } from "@/lib/config/site";

const defaultMessage = `Hello MOODLYS,
I'd like to ask about Study Survivor, Diwali offers, delivery charges, or wholesale.`;

export function WhatsAppButton() {
  if (!isWhatsAppConfigured()) {
    return null;
  }

  return (
    <a
      href={whatsappLink(defaultMessage)}
      target="_blank"
      rel="noreferrer"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center bg-[#25D366] text-white shadow-lg transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      aria-label="Chat with MOODLYS on WhatsApp"
    >
      <MessageCircle size={22} />
    </a>
  );
}
