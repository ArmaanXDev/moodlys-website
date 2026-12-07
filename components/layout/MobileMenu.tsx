"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { siteConfig } from "@/lib/config/site";
import { isNavItemActive, resolveNavHref, type SiteNavItem } from "@/lib/nav/items";

export function MobileMenu({
  open,
  onClose,
  pathname,
  signedIn,
  items,
}: {
  open: boolean;
  onClose: () => void;
  pathname: string;
  signedIn: boolean;
  items: readonly SiteNavItem[];
}) {
  const [mounted, setMounted] = useState(false);
  const [render, setRender] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) {
      setRender(true);
      const frame = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      return () => cancelAnimationFrame(frame);
    }
    setVisible(false);
    const timer = window.setTimeout(() => setRender(false), 340);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!render) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [render, onClose]);

  if (!mounted || !render) return null;

  return createPortal(
    <div className="fixed inset-0 z-[200] lg:hidden" role="presentation">
      <button
        type="button"
        className={`mobile-drawer-backdrop absolute inset-0 bg-cocoa/55 ${visible ? "is-open" : ""}`}
        aria-label="Close menu"
        onClick={onClose}
      />
      <div
        className={`mobile-drawer-panel absolute inset-y-0 right-0 flex w-[min(100%,19rem)] max-w-[85vw] flex-col bg-cocoa shadow-[-12px_0_40px_rgba(0,0,0,0.25)] ${visible ? "is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-cream/10 px-5">
          <Link href="/" onClick={onClose} className="font-display text-lg text-cream">
            {siteConfig.name}
          </Link>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center text-cream"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-5 pb-8 pt-4">
          {items.map((item) => {
            const active = isNavItemActive(item, pathname);
            const href = resolveNavHref(item, signedIn);
            return (
              <Link
                key={item.href}
                href={href}
                onClick={onClose}
                className={`border-b border-cream/10 py-3.5 font-display text-2xl sm:text-3xl ${
                  active ? "text-gold" : "text-cream"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>,
    document.body,
  );
}
