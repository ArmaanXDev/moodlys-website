import { shadowfaxConfig } from "@/lib/config/shadowfax";

export type ShadowfaxApiResult<T> =
  | { ok: true; data: T; message: string }
  | { ok: false; message: string; errors: unknown; status: number };

export async function shadowfaxFetch<T>(
  path: string,
  init?: RequestInit & { parseJson?: boolean },
): Promise<ShadowfaxApiResult<T>> {
  const cfg = shadowfaxConfig();
  if (!cfg.enabled) {
    return { ok: false, message: "Shadowfax is not configured.", errors: null, status: 503 };
  }

  const url = `${cfg.baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = new Headers(init?.headers);
  if (!headers.has("Authorization")) {
    headers.set("Authorization", `Token ${cfg.token}`);
  }
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(url, { ...init, headers });
  } catch (error) {
    console.error("Shadowfax request failed:", path, error);
    return { ok: false, message: "Could not reach Shadowfax.", errors: error, status: 502 };
  }

  const parseJson = init?.parseJson !== false;
  if (!parseJson) {
    if (!response.ok) {
      return {
        ok: false,
        message: `Shadowfax HTTP ${response.status}`,
        errors: await response.text(),
        status: response.status,
      };
    }
    return { ok: true, data: undefined as T, message: "Success" };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return {
      ok: false,
      message: "Invalid JSON from Shadowfax.",
      errors: await response.text(),
      status: response.status,
    };
  }

  const body = payload as { message?: string; errors?: unknown; data?: T };
  const message = typeof body.message === "string" ? body.message : response.ok ? "Success" : "Failure";
  const success = message.toLowerCase() === "success" && response.ok;

  if (!success) {
    return {
      ok: false,
      message: message || `Shadowfax HTTP ${response.status}`,
      errors: body.errors ?? payload,
      status: response.status,
    };
  }

  return { ok: true, data: body.data as T, message };
}