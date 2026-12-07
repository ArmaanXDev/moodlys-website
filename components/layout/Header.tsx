"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag } from "lucide-react";
import { useState, type ReactNode } from "react";
import { brandWordmark } from "@/lib/brand/wordmark";
import { navigation } from "@/lib/config/site";
import { isNavItemActive, resolveNavHref } from "@/lib/nav/items";
import { useCart } from "@/components/cart/CartProvider";
import { AuthNav } from "@/components/auth/AuthNav";
import { useAuthSession } from "@/components/auth/useAuthSession";
import { MobileMenu } from "@/components/layout/MobileMenu";

export function Header({ welcome }: { welcome?: ReactNode }) {
  const pathname = usePathname();
  const { itemCount, hydrated } = useCart();
  const { signedIn } = useAuthSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const navItems = navigation;

  // The drawer is only rendered once the shopper asks for it, so nothing
  // animation- or portal-related ships in the critical path on mobile.
  const [menuMounted, setMenuMounted] = useState(false);

  const openMenu = () => {
    setMenuMounted(true);
    setMenuOpen(true);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-cocoa/10 bg-cream">
        <div className="container-wide flex min-h-16 items-center justify-between gap-2 py-2 sm:min-h-[4.5rem] sm:gap-3">
          <Link
            href="/"
            className="flex min-w-0 shrink-0 items-center"
            aria-label="MOODLYS home"
          >
            <Image
              src={brandWordmark.header.src}
              alt="MOODLYS"
              width={brandWordmark.header.width}
              height={brandWordmark.header.height}
              sizes="(max-width: 640px) 114px, 143px"
              priority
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
              prefetch={false}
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
              onClick={openMenu}
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      {menuMounted ? (
        <MobileMenu
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          pathname={pathname}
          signedIn={signedIn}
          items={navItems}
        />
      ) : null}
    </>
  );
}
