import type { StoredOrder } from "@/lib/orders";
import {
  appendOrderSheet,
  emailOrderAlert,
  emailOrderConfirmationToCustomer,
  type OrderCustomerEmailKind,
  whatsappOrderAlert,
  whatsappOrderConfirmationToCustomer,
} from "@/lib/orders-notify";
import { persistCustomerWhatsappWamid } from "@/lib/orders/persist-whatsapp";

/** Runs customer + team email/WhatsApp after an order is stored or marked paid. */
export async function runOrderNotifications(order: StoredOrder, customerEmailKind: OrderCustomerEmailKind) {
  try {
    await emailOrderConfirmationToCustomer(order, customerEmailKind);
  } catch (error) {
    console.error("Customer order confirmation email failed:", error);
  }
  try {
    const wa = await whatsappOrderConfirmationToCustomer(order, customerEmailKind);
    if (wa.messageId) {
      try {
        await persistCustomerWhatsappWamid(order.id, wa.messageId);
      } catch (error) {
        console.error("Persist customer WhatsApp wamid failed:", error);
      }
    }
  } catch (error) {
    console.error("Customer order confirmation WhatsApp failed:", error);
  }
  try {
    await emailOrderAlert(order);
  } catch (error) {
    console.error("Order email alert failed:", error);
  }
  try {
    await whatsappOrderAlert(order);
  } catch (error) {
    console.error("Order WhatsApp alert failed:", error);
  }
  try {
    await appendOrderSheet(order);
  } catch (error) {
    console.error("Order sheet webhook failed:", error);
  }
}