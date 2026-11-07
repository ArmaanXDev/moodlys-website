import { ButtonLink } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { siteConfig } from "@/lib/config/site";

export function Instagram() {
  return (
    <section className="border-t border-cocoa/8 bg-beige/30">
      <Reveal className="container-wide flex flex-col items-start justify-between gap-8 section-pad md:flex-row md:items-center">
        <SectionHeader
          eyebrow="Instagram"
          title="Follow Your Mood."
          description={siteConfig.instagramHandle}
        />
        <ButtonLink href={siteConfig.instagramUrl} variant="primary" external className="shrink-0">
          Follow {siteConfig.instagramHandle}
        </ButtonLink>
      </Reveal>
    </section>
  );
}
