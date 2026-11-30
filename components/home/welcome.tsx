import Image from "next/image";
import { siteConfig } from "@/lib/site-config";
import { Icon } from "@/components/icon";
import { HomeHeading } from "@/components/home/home-heading";
import { Reveal } from "@/components/home/motion";
import { PeacockFeather } from "@/components/home/ornaments";
import { BLUR_DATA_URL } from "@/lib/utils";

const ARCH = "50% 50% 1.25rem 1.25rem / 26% 26% 1.25rem 1.25rem";

export function Welcome() {
  return (
    <section id="about" aria-labelledby="welcome-heading" className="relative overflow-hidden bg-cream py-16 sm:py-24">
      {/* A faint jaali watermark behind the words. */}
      <div className="heritage-wash pointer-events-none absolute inset-y-0 right-0 w-full opacity-60 [mask-image:linear-gradient(90deg,transparent,black_60%)] md:w-1/2" aria-hidden="true" />

      <div className="container relative grid items-center gap-12 md:grid-cols-[1fr_1.05fr] md:gap-16">
        {/* Photographs: the villa in a jharokha arch, the hallway tucked beside it. */}
        <div className="relative mx-auto w-full max-w-[26rem] pb-10 pr-10 md:max-w-none">
          <div className="relative">
            <Reveal variant="fade" duration={1200} className="absolute -inset-3" aria-hidden>
              <div className="h-full w-full border border-gold/45" style={{ borderRadius: ARCH }} />
            </Reveal>
            <Reveal variant="arch" duration={1300}>
              <div className="relative aspect-[4/5] overflow-hidden bg-cream-alt shadow-card" style={{ borderRadius: ARCH }}>
                <Image
                  src="/images/building.jpg"
                  alt="The red Rajasthani facade of Shri Radha Villa Stay in Nathdwara"
                  fill
                  sizes="(max-width: 768px) 90vw, 45vw"
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  className="object-cover object-[46%_50%]"
                />
              </div>
            </Reveal>
          </div>
          <Reveal variant="right" delay={380} className="absolute bottom-0 right-0 w-[44%]">
            <div className="overflow-hidden rounded-2xl border-[5px] border-cream-light bg-cream-alt shadow-card">
              <div className="relative aspect-[3/4]">
                <Image
                  src="/images/rooms/common-space/03.webp"
                  alt="A hand-painted jharokha mural in the villa's entrance"
                  fill
                  sizes="(max-width: 768px) 40vw, 20vw"
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  className="object-cover"
                />
              </div>
            </div>
          </Reveal>
          <div className="pointer-events-none absolute -left-1 bottom-0 w-12 -rotate-[18deg] sm:-left-10 sm:bottom-2 sm:w-[4.5rem]">
            <PeacockFeather className="home-sway-slow w-full" />
          </div>
        </div>

        <div>
          <HomeHeading
            id="welcome-heading"
            align="left"
            hindi="पधारो म्हारे देस"
            title="A family home, a short walk from Shrinathji."
          />

          <Reveal delay={120}>
            <p className="mt-6 max-w-[36rem] text-pretty text-[1.05rem] leading-8 text-ink/80 first-letter:float-left first-letter:mr-2.5 first-letter:mt-1.5 first-letter:font-serif first-letter:text-[3.9rem] first-letter:font-semibold first-letter:leading-[0.78] first-letter:text-[#9a5b2a]">
              Located near Shrinathji Temple, Shri Radha Villa Stay offers a
              peaceful and comfortable environment for devotees and travellers
              visiting Nathdwara. Enjoy spotless AC &amp; non-AC rooms, 24x7 hot
              water, free WiFi and the warmth of a true home — just a short walk
              from the temple.
            </p>
          </Reveal>

          {/* The six promises, set like a painted jaali panel. */}
          <ul className="mt-8 grid max-w-[34rem] grid-cols-3 gap-px overflow-hidden rounded-2xl border border-gold/40 bg-gold/25 shadow-soft">
            {siteConfig.aboutFeatures.map((feature, i) => (
              <Reveal
                as="li"
                key={feature.label}
                variant="pop"
                delay={120 + i * 70}
                className="flex flex-col items-center justify-start gap-2 bg-cream-light px-2 py-4 text-center sm:py-5"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff7e3,#f3e2bd)] text-[#9a5b2a] ring-1 ring-gold/45">
                  <Icon name={feature.icon} className="h-[1.1rem] w-[1.1rem]" />
                </span>
                <span className="text-[0.82rem] font-medium leading-tight text-ink/85 sm:text-sm">{feature.label}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
