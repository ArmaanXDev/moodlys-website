import { getRazorpay, razorpayPublicKey } from "@/lib/razorpay";
import { isRazorpayServerReady } from "@/lib/config/payments";

export const RAZORPAY_MIN_AMOUNT_PAISE = 100;

export type CreateGatewayOrderInput = {
  amount: number;
  currency?: string;
  receipt?: string;
  notes?: Record<string, string>;
};

export type CreateGatewayOrderResult =
  | {
      ok: true;
      order_id: string;
      amount: number;
      currency: string;
      key_id: string;
    }
  | { ok: false; status: 401 | 400 | 500; message: string };

export async function createRazorpayGatewayOrder(
  input: CreateGatewayOrderInput,
): Promise<CreateGatewayOrderResult> {
  if (!isRazorpayServerReady()) {
    return { ok: false, status: 401, message: "Razorpay is not configured on the server." };
  }

  const amount = Math.round(Number(input.amount));
  if (!Number.isFinite(amount) || amount < RAZORPAY_MIN_AMOUNT_PAISE) {
    return {
      ok: false,
      status: 400,
      message: `Amount must be at least ${RAZORPAY_MIN_AMOUNT_PAISE} paise.`,
    };
  }

  const currency = (input.currency || "INR").trim().toUpperCase() || "INR";
  const receipt = input.receipt?.trim().slice(0, 40) || `moodlys_${Date.now()}`;
  const keyId = razorpayPublicKey();
  if (!keyId) {
    return { ok: false, status: 401, message: "Razorpay key id is not configured." };
  }

  const client = getRazorpay();
  if (!client) {
    return { ok: false, status: 401, message: "Razorpay client could not be created." };
  }

  try {
    const order = await client.orders.create({
      amount,
      currency,
      receipt,
      notes: input.notes,
    });
    return {
      ok: true,
      order_id: order.id,
      amount: Number(order.amount),
      currency: String(order.currency),
      key_id: keyId,
    };
  } catch (error) {
    console.error("Razorpay create order failed:", error);
    return {
      ok: false,
      status: 500,
      message: "Razorpay could not create an order. Check keys and dashboard status.",
    };
  }
}