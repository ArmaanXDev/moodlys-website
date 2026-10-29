export type FormResult =
  | { ok: true; delivered: true; message: string }
  | { ok: true; delivered: false; message: string }
  | { ok: false; delivered: false; message: string; errors: string[] };

export async function postForm(path: string, payload: Record<string, string>): Promise<FormResult> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await response.json()) as FormResult;
  return data;
}
