"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { postForm, type FormResult } from "@/lib/forms";

export function ContactForm() {
  const [result, setResult] = useState<FormResult | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <form
      className="space-y-5"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setPending(true);
        const payload = Object.fromEntries(form.entries()) as Record<string, string>;
        setResult(await postForm("/api/forms", payload));
        setPending(false);
      }}
    >
      <input type="hidden" name="type" value="contact" />
      <label className="block text-sm">
        <span className="text-ink/70">Name</span>
        <input name="name" required className="mt-2 h-12 w-full border border-cocoa/15 bg-white/50 px-4 outline-none focus:border-gold" />
      </label>
      <label className="block text-sm">
        <span className="text-ink/70">Email</span>
        <input name="email" type="email" required className="mt-2 h-12 w-full border border-cocoa/15 bg-white/50 px-4 outline-none focus:border-gold" />
      </label>
      <label className="block text-sm">
        <span className="text-ink/70">Message</span>
        <textarea name="message" required rows={5} className="mt-2 w-full border border-cocoa/15 bg-white/50 p-4 outline-none focus:border-gold" />
      </label>
      <Button type="submit" disabled={pending}>
        {pending ? "Checking…" : "Send message"}
      </Button>
      {result ? (
        <p className="text-sm leading-7 text-cocoa" role="status">
          {result.message}
        </p>
      ) : null}
    </form>
  );
}
