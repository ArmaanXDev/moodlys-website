import Image from "next/image";

/** Official Instagram app icon. */
export function InstagramIcon({
  size = 20,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <Image
      src="/brand/instagram.png"
      alt=""
      width={size}
      height={size}
      className={className}
      aria-hidden
    />
  );
}
