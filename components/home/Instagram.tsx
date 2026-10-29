import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { siteConfig } from "@/lib/config/site";

export function Instagram() {
  return (
    <section className="bg-beige/50">
      <Reveal className="container-wide flex flex-col items-start justify-between gap-8 py-16 sm:py-20 md:flex-row md:items-center">
        <div>
          <p className="eyebrow">Instagram</p>
          <h2 className="mt-3 font-display text-4xl text-cocoa">Follow Your Mood.</h2>
          <p className="mt-3 text-lg text-ink/70">{siteConfig.instagramHandle}</p>
        </div>
        <ButtonLink href={siteConfig.instagramUrl} variant="primary" external>
          Follow {siteConfig.instagramHandle}
        </ButtonLink>
      </Reveal>
    </section>
  );
}
