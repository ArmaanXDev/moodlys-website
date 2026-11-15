import Image from "next/image";
import { homeShowcaseImages } from "@/lib/config/product";
import { Reveal } from "@/components/ui/Reveal";

export function Showcase() {
  const shots = homeShowcaseImages;
  return (
    <section className="border-t border-cocoa/10 bg-cream section-pad">
      <div className="container-wide">
        <p className="eyebrow">Look closer</p>
        <h2 className="section-title mt-3">The pack. The mood. The mark.</h2>
        <p className="mt-4 max-w-xl text-sm leading-7 text-cocoa/75">
          Real Study Survivor packaging — 58% dark chocolate with Vietnamese coffee flavour.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {shots.map((image, index) => (
            <Reveal key={image.src} delay={index * 80}>
              <figure className="overflow-hidden rounded-sm border border-cocoa/10 bg-panel">
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={722}
                  height={968}
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="h-72 w-full object-contain p-4 sm:h-96 lg:h-[26rem]"
                />
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}