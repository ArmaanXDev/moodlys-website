"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

export function Accordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <div className="border-t border-cocoa/10">
      <button
        type="button"
        className="flex min-h-11 w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium tracking-wide text-cocoa"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span>{title}</span>
        <ChevronDown
          size={18}
          className={`shrink-0 text-gold transition-transform duration-[250ms] ease-out ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>
      <div
        id={panelId}
        className={`accordion-panel grid ${open ? "accordion-panel-open" : ""}`}
        role="region"
        hidden={!open}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="space-y-4 pb-5 text-sm leading-7 text-cocoa/80">{children}</div>
        </div>
      </div>
    </div>
  );
}