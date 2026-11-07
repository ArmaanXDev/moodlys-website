import Image from "next/image";
import { homeShowcaseImages } from "@/lib/config/product";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { FestiveBandSparkles } from "@/components/festive/FestiveBandSparkles";
import { showFestiveUi } from "@/lib/config/offers";

export function Showcase() {
  const shots = homeShowcaseImages;
  const festive = showFestiveUi();

  return (
    <section
      className={`relative overflow-hidden bg-cocoa ${festive ? "diya-glow" : ""}`}
      data-festive-band={festive ? "" : undefined}
    >
      {festive ? <FestiveBandSparkles /> : null}
      <div className="container-wide relative z-10 section-pad">
        <SectionHeader
          eyebrow="Look closer"
          title="The pack. The mood. The mark."
          tone="dark"
          description="Real Study Survivor packaging — 58% dark chocolate with Vietnamese coffee flavour."
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {shots.map((image, index) => (
            <Reveal key={image.src} delay={index * 80}>
              <figure className="offer-card group image-frame border border-cream/10 bg-panel">
                <div className="image-frame-inner p-4 sm:p-6">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={722}
                    height={968}
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="h-72 w-full object-contain sm:h-96 lg:h-[26rem]"
                  />
                </div>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
