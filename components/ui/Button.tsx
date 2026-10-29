import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "gold";

const variants: Record<Variant, string> = {
  primary:
    "bg-cocoa text-cream hover:bg-[#3a2119] focus-visible:outline-gold",
  secondary:
    "border border-cocoa/20 bg-transparent text-cocoa hover:border-cocoa hover:bg-cocoa hover:text-cream",
  ghost: "text-cocoa hover:text-gold",
  gold: "bg-gold text-cocoa hover:bg-[#d4b57c] focus-visible:outline-cocoa",
};

const base =
  "btn-shimmer inline-flex min-h-11 items-center justify-center gap-2 px-6 py-3 text-sm tracking-[0.14em] uppercase transition-transform duration-200 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 hover:-translate-y-0.5";

type Common = {
  children: ReactNode;
  className?: string;
  variant?: Variant;
};

export function Button({
  children,
  className = "",
  variant = "primary",
  ...props
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  children,
  className = "",
  variant = "primary",
  external = false,
}: Common & { href: string; external?: boolean }) {
  const classes = `${base} ${variants[variant]} ${className}`;
  if (external) {
    return (
      <a href={href} className={classes} target="_blank" rel="noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
