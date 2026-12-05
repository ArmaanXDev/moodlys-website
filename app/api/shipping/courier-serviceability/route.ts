import { NextResponse } from "next/server";
import { isValidIndianPin, normalizePinCode } from "@/lib/config/shipping";
import { shadowfaxConfig } from "@/lib/config/shadowfax";
import { checkForwardServiceability } from "@/lib/shadowfax/forward";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const pin = normalizePinCode(url.searchParams.get("pin") ?? "");
  if (!isValidIndianPin(pin)) {
    return NextResponse.json({ ok: false, message: "Enter a valid 6-digit PIN.", serviceable: null }, { status: 400 });
  }

  const cfg = shadowfaxConfig();
  if (!cfg.enabled) {
    return NextResponse.json({
      ok: true,
      shadowfax: false,
      serviceable: null,
      message: "Courier check is not configured; delivery quote still uses MOODLYS zones.",
    });
  }

  const result = await checkForwardServiceability([pin]);
  return NextResponse.json({
    ok: result.ok,
    shadowfax: true,
    serviceable: result.ok ? result.serviceable : null,
    message: result.message,
  });
}