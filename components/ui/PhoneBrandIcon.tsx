import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

/** Green circular phone mark (call). */
export function PhoneBrandIcon({ size = 20, className, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden
      {...props}
    >
      <circle cx="12" cy="12" r="12" fill="#34C759" />
      <path
        fill="#fff"
        d="M8.1 5.6h2.05c.42 0 .77.32.83.73l.35 2.15c.05.32-.07.64-.32.84l-1.1.88a8.2 8.2 0 0 0 4.89 4.89l.88-1.1c.2-.25.52-.37.84-.32l2.15.35c.41.06.73.41.73.83V16.8c0 .5-.43.9-.93.86C11.3 17.2 6.8 12.7 6.34 6.53c-.04-.5.36-.93.86-.93h.9z"
      />
    </svg>
  );
}
