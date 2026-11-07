/**
 * Customer-facing notification flags. Owner WhatsApp/email alerts are separate
 * (`lib/orders-notify.ts`). Customer WhatsApp is gated until Meta templates
 * are approved and WHATSAPP_CUSTOMER_ENABLED is set.
 */
export function isCustomerWhatsAppEnabled() {
  return (
    process.env.WHATSAPP_CUSTOMER_ENABLED === "true" &&
    Boolean(process.env.WHATSAPP_CUSTOMER_TEMPLATE_NAME?.trim())
  );
}

export function isCustomerEmailEnabled() {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export function isGuestOtpEmailEnabled() {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}
