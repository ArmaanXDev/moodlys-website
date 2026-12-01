"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { brandWordmark } from "@/lib/brand/wordmark";
import { navigation, purchaseFocusNavigation, siteConfig } from "@/lib/config/site";
import { isNavItemActive, resolveNavHref, type SiteNavItem } from "@/lib/nav/items";
import { useCart } from "@/components/cart/CartProvider";
import { AuthNav } from "@/components/auth/AuthNav";
import { useAuthSession } from "@/components/auth/useAuthSession";

function usePrimaryNav(pathname: string): readonly SiteNavItem[] {
  if (pathname.startsWith("/product") || pathname.startsWith("/checkout")) {
    return purchaseFocusNavigation;
  }
  return navigation;
}

function MobileMenu({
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

export function Header({ welcome }: { welcome?: ReactNode }) {
  const pathname = usePathname();
  const { itemCount, hydrated } = useCart();
  const { signedIn } = useAuthSession();
  const [open, setOpen] = useState(false);
  const navItems = usePrimaryNav(pathname);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-cocoa/10 bg-cream/95 backdrop-blur">
        <div className="container-wide flex min-h-16 items-center justify-between gap-2 py-2 sm:min-h-[4.5rem] sm:gap-3">
          <Link href="/" className="flex min-w-0 shrink-0 items-center" aria-label="MOODLYS home">
            <Image
              src={brandWordmark.header.src}
              alt="MOODLYS"
              width={brandWordmark.header.width}
              height={brandWordmark.header.height}
              sizes="(max-width: 640px) 114px, 143px"
              className="h-8 w-auto max-w-[9.5rem] sm:h-10 sm:max-w-[11rem]"
            />
          </Link>

          <nav
            className="hidden min-w-0 flex-1 flex-wrap items-center justify-end gap-x-4 gap-y-1 lg:flex xl:gap-x-5"
            aria-label="Primary"
          >
            {navItems.map((item) => {
              const active = isNavItemActive(item, pathname);
              const href = resolveNavHref(item, signedIn);
              return (
                <Link
                  key={item.href}
                  href={href}
                  prefetch
                  className={`whitespace-nowrap text-[11px] tracking-[0.14em] uppercase transition-colors xl:text-xs ${
                    active ? "text-cocoa" : "text-ink/60 hover:text-cocoa"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
            {welcome ? (
              <div className="hidden min-w-0 sm:block" aria-label="Account greeting">
                {welcome}
              </div>
            ) : null}
            <AuthNav />
            <Link
              href="/cart"
              className="relative flex h-11 w-11 items-center justify-center text-cocoa focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              aria-label={hydrated ? `Cart, ${itemCount} items` : "Cart"}
            >
              <ShoppingBag size={20} />
              {hydrated && itemCount > 0 ? (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center bg-gold px-1 text-[10px] text-cocoa">
                  {itemCount}
                </span>
              ) : null}
            </Link>
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center text-cocoa lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        open={open}
        onClose={() => setOpen(false)}
        pathname={pathname}
        signedIn={signedIn}
        items={navItems}
      />
    </>
  );
}
