"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { navigation, siteConfig } from "@/lib/config/site";
import { useCart } from "@/components/cart/CartProvider";
import { AuthNav } from "@/components/auth/AuthNav";

export function Header() {
  const pathname = usePathname();
  const { itemCount, hydrated } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-cocoa/10 bg-cream/95 backdrop-blur">
      <div className="container-wide flex min-h-16 items-center justify-between gap-3 py-2 sm:min-h-[4.5rem]">
        <Link href="/" className="flex shrink-0 items-center" aria-label="MOODLYS home">
          <Image
            src="/brand/moodlys-logo.png"
            alt="MOODLYS"
            width={140}
            height={36}
            className="h-7 w-auto sm:h-9"
            priority
          />
        </Link>

        <nav className="hidden min-w-0 flex-wrap items-center justify-end gap-x-5 gap-y-1 lg:flex" aria-label="Primary">
          {navigation.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap text-[11px] tracking-[0.14em] uppercase transition-colors xl:text-xs ${
                  active ? "text-cocoa" : "text-ink/60 hover:text-cocoa"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <AuthNav />
        </nav>

        <div className="flex shrink-0 items-center gap-1">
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
          >
            <Menu size={22} />
          </button>
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-cocoa lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex h-16 items-center justify-between px-5">
            <p className="text-sm tracking-[0.2em] uppercase text-cream">{siteConfig.name}</p>
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center text-cream"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
            >
              <X size={22} />
            </button>
          </div>
          <nav className="flex flex-col gap-2 px-5 pb-16 pt-8">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="border-b border-cream/10 py-4 font-display text-3xl text-cream"
              >
                {item.label}
              </Link>
            ))}
            <AuthNav mobile onNavigate={() => setOpen(false)} />
          </nav>
        </div>
      ) : null}
    </header>
  );
}
