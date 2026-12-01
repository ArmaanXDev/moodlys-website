import type { Product } from "@/lib/config/product";

export function ProductBenefitGrid({ product }: { product: Product }) {
  return (
    <section className="mt-8 border-t border-cocoa/10 pt-8" aria-labelledby="benefits-heading">
      <h2 id="benefits-heading" className="font-display text-xl text-cocoa">
        Why people reach for it
      </h2>
      {product.benefitLead ? (
        <p className="mt-3 max-w-xl text-sm leading-7 text-cocoa/80 sm:text-base">{product.benefitLead}</p>
      ) : null}
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {product.highlights.map((item) => (
          <li
            key={item.title}
            className="rounded-xl border border-cocoa/10 bg-beige/25 px-4 py-4"
          >
            <h3 className="font-display text-base text-cocoa">{item.title}</h3>
            <p className="mt-2 text-sm leading-6 text-cocoa/75">{item.body}</p>
          </li>
        ))}
      </ul>
      {product.audiences.length > 0 ? (
        <div className="mt-6 flex flex-wrap gap-2">
          {product.audiences.map((audience) => (
            <span
              key={audience}
              className="rounded-full border border-gold/40 bg-cream px-3 py-1 text-xs uppercase tracking-wider text-cocoa/80"
            >
              {audience}
            </span>
          ))}
        </div>
      ) : null}
    </section>
  );
}