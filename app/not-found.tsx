import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="container-wide py-24">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 font-display text-5xl text-cocoa">This page melted away.</h1>
      <p className="mt-4 text-ink/70">The link may be out of date. Study Survivor is still on the shop floor.</p>
      <div className="mt-8">
        <ButtonLink href="/product/study-survivor">Back to shop</ButtonLink>
      </div>
    </section>
  );
}
