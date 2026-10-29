"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Button } from "@/components/ui/Button";
import { indiaStates } from "@/lib/india-states";
import { postForm, type FormResult } from "@/lib/forms";

const businessTypes = [
  "Retail store",
  "Cafe or restaurant",
  "Online reseller",
  "Corporate gifting",
  "Distributor",
  "Other",
];

export function WholesaleForm() {
  const [result, setResult] = useState<FormResult | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <form
      className="space-y-5"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setPending(true);
        setResult(null);
        const payload = Object.fromEntries(form.entries()) as Record<string, string>;
        const response = await postForm("/api/forms", payload);
        setResult(response);
        setPending(false);
      }}
    >
      <input type="hidden" name="type" value="wholesale" />
      <Field name="businessName" label="Business name" />
      <Field name="contactName" label="Contact person's name" />
      <Field name="phone" label="Phone number" inputMode="tel" />
      <Field name="email" label="Email" type="email" />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="city" label="City" />
        <label className="block text-sm">
          <span className="text-ink/70">State</span>
          <select
            name="state"
            required
            className="mt-2 h-12 w-full border border-cocoa/15 bg-white/50 px-3 outline-none focus:border-gold"
            defaultValue=""
          >
            <option value="" disabled>
              Select state
            </option>
            {indiaStates.map((state) => (
              <option key={state}>{state}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="block text-sm">
        <span className="text-ink/70">Type of business</span>
        <select
          name="businessType"
          required
          className="mt-2 h-12 w-full border border-cocoa/15 bg-white/50 px-3 outline-none focus:border-gold"
          defaultValue=""
        >
          <option value="" disabled>
            Select type
          </option>
          {businessTypes.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </label>
      <Field name="quantity" label="Estimated quantity required" />
      <label className="block text-sm">
        <span className="text-ink/70">Message</span>
        <textarea
          name="message"
          rows={5}
          className="mt-2 w-full border border-cocoa/15 bg-white/50 p-4 outline-none focus:border-gold"
        />
      </label>
      <Button type="submit" disabled={pending}>
        {pending ? "Checking…" : "Request Wholesale Pricing"}
      </Button>
      {result ? (
        <p
          className={`text-sm leading-7 ${result.ok ? "text-cocoa" : "text-red-800"}`}
          role="status"
        >
          {result.message}
          {"errors" in result && result.errors ? (
            <span className="mt-2 block">{result.errors.join(" ")}</span>
          ) : null}
        </p>
      ) : null}
    </form>
  );
}

function Field({
  name,
  label,
  ...props
}: { name: string; label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm">
      <span className="text-ink/70">{label}</span>
      <input
        name={name}
        required
        className="mt-2 h-12 w-full border border-cocoa/15 bg-white/50 px-4 outline-none focus:border-gold"
        {...props}
      />
    </label>
  );
}
