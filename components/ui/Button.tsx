import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "gold";

const variants: Record<Variant, string> = {
  primary:
    "bg-gold text-espresso hover:bg-gold/90 focus-visible:outline-cocoa",
  secondary:
    "border border-cocoa/25 bg-transparent text-cocoa hover:border-cocoa hover:bg-panel hover:text-cocoa",
  ghost: "text-cocoa hover:text-gold",
  gold: "bg-gold text-espresso shadow-sm hover:bg-gold/90 motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-md focus-visible:outline-cocoa",
};

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 px-6 py-3 text-sm tracking-[0.14em] uppercase transition-[color,background-color,border-color,transform,box-shadow] duration-[250ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

function shimmerClass(variant: Variant) {
  return variant === "primary" || variant === "gold" ? "btn-shimmer" : "";
}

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
    <button className={`${base} ${shimmerClass(variant)} ${variants[variant]} ${className}`} {...props}>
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
  const classes = `${base} ${shimmerClass(variant)} ${variants[variant]} ${className}`;
  if (external) {
    return (
      <a href={href} className={classes} target="_blank" rel="noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} prefetch className={classes}>
      {children}
    </Link>
  );
}
