import Image from "next/image";
import { homeShowcaseImages } from "@/lib/config/product";
import { Reveal } from "@/components/ui/Reveal";
import { FestiveBandSparkles } from "@/components/festive/FestiveBandSparkles";

export function Showcase() {
  const shots = homeShowcaseImages;
  return (
    <section className="diya-glow relative overflow-hidden bg-cocoa" data-festive-band>
      <FestiveBandSparkles />
      <div className="container-wide relative z-10 py-16 sm:py-20 lg:py-28">
        <p className="eyebrow">Look closer</p>
        <h2 className="mt-3 font-display text-[clamp(2rem,5vw,3.2rem)] text-cream">The pack. The mood. The mark.</h2>
        <p className="mt-4 max-w-xl text-sm leading-7 text-cream/65">
          Real Study Survivor packaging — 58% dark chocolate with Vietnamese coffee flavour.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shots.map((image, index) => (
            <Reveal key={image.src} delay={index * 80}>
            <figure className="offer-card overflow-hidden bg-[#3a2119]">
              <Image
                src={image.src}
                alt={image.alt}
                width={722}
                height={968}
                className="h-64 w-full object-contain sm:h-80"
              />
            </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
