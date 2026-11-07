import { featuredProduct } from "@/lib/config/product";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function Highlights() {
  return (
    <section className="container-wide section-pad">
      <SectionHeader eyebrow="The bar" title="What you can taste." />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {featuredProduct.highlights.map((item, index) => (
          <Reveal key={item.title} delay={index * 70}>
            <article className="offer-card h-full border border-cocoa/10 bg-cream p-6">
              <h3 className="font-display text-xl text-cocoa sm:text-2xl">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-ink/70">{item.body}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
