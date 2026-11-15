import { featuredProduct } from "@/lib/config/product";
import { Reveal } from "@/components/ui/Reveal";

export function Highlights() {
  return (
    <section className="container-wide py-16 sm:py-20 lg:py-28">
      <p className="eyebrow">The bar</p>
      <h2 className="mt-3 font-display text-[clamp(2rem,5vw,3.2rem)] text-cocoa">What you can taste.</h2>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {featuredProduct.highlights.map((item, index) => (
          <Reveal key={item.title} delay={index * 70}>
          <article className="offer-card h-full overflow-hidden rounded-2xl border-2 border-gold/40 bg-white/40 p-6">
            <h3 className="font-display text-2xl text-cocoa">{item.title}</h3>
            <p className="mt-3 text-sm leading-7 text-ink/70">{item.body}</p>
          </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
