import Image from "next/image";
import { siteConfig } from "@/lib/site-config";
import { Icon } from "@/components/icon";
import { HomeHeading } from "@/components/home/home-heading";
import { InView, Reveal, RiseWords } from "@/components/home/motion";
import { CreeperDivider } from "@/components/home/ornaments";
import { WelcomeSlideshow } from "@/components/home/welcome-slideshow";

/** Pichwai-style paintings for the six promises, keyed by label. A label without one falls back to its icon. */
const FEATURE_ART: Record<string, string> = {
  "Family Friendly": "/images/illustrations/feature-family.webp",
  "Spiritual Environment": "/images/illustrations/feature-spiritual.webp",
  "Clean Rooms": "/images/illustrations/feature-clean.webp",
  "24x7 Water": "/images/illustrations/feature-water.webp",
  "Taxi Assistance": "/images/illustrations/feature-taxi.webp",
  "Warm Hospitality": "/images/illustrations/feature-hospitality.webp",
};

/** One concrete line under each promise, so the label says what the guest actually gets. */
const FEATURE_DETAIL: Record<string, string> = {
  "Family Friendly": "Rooms for 3 to 5 guests",
  "Spiritual Environment": "1.2 km to Shrinathji",
  "Clean Rooms": "Attached bath in every room",
  "24x7 Water": "Hot water and mineral water",
  "Taxi Assistance": "Haldighati, Kumbhalgarh",
  "Warm Hospitality": "Free tea, coffee and milk",
};

/** The standard welcome line ends on the walk, which is drawn highlighted. */
const WALK_TAIL = " — 8 minutes on foot from Shrinathji Temple.";

/**
 * `intro` is the Welcome message saved in the admin panel (Website content,
 * Business). `walkTime` is still accepted but no longer drawn here: the hero
 * headline now carries the walk to the temple.
 */
export function Welcome({
  intro = siteConfig.intro,
}: {
  intro?: string;
  walkTime?: string;
}) {
  return (
    <section id="about" aria-labelledby="welcome-heading" className="relative isolate overflow-hidden bg-cream">
      {/* Desktop: fills the screen under the 72px header. Everything in the words
          column is sized from --s (a viewport unit), so the layout looks the same
          at any resolution or browser zoom. */}
      <div className="relative grid md:min-h-[640px] md:grid-cols-2 lg:h-[calc(100svh_-_72px)] lg:min-h-0 lg:[--s:min(1vw,1.8vh)]">
        {/* Photographs: fill the whole left part of the section, edge to edge and
            top to bottom, changing every few seconds. Above the words on phones. */}
        <div className="relative aspect-[4/3] w-full sm:aspect-[16/10] md:aspect-auto">
          <Reveal variant="arch" duration={1300} className="absolute inset-0">
            <WelcomeSlideshow className="absolute inset-0" />
          </Reveal>
        </div>

        <InView className="relative flex flex-col items-center justify-center text-center px-5 py-14 sm:px-8 md:pl-12 lg:px-[calc(var(--s)*3.5)] lg:py-[calc(var(--s)*2.5)]">
          {/* Everything in this column is centred: the creeper border, heading, paragraph and panel. */}
          <Reveal variant="draw" duration={1100} className="mb-5 lg:mb-[calc(var(--s)*1.1)]">
            <CreeperDivider className="mx-auto w-[19rem] sm:w-[24rem] lg:w-[calc(var(--s)*22)]" />
          </Reveal>
          <HomeHeading
            id="welcome-heading"
            align="center"
            hindi="पधारो म्हारे देस"
            // The hero already says how close the temple is; this section is about the home itself.
            title={<RiseWords text={"A family home, not a hotel."} />}
            className="max-w-none"
            divider={false}
            titleClassName="[text-wrap:pretty] lg:text-[length:calc(var(--s)*3.2)]"
            hindiClassName="lg:mb-[calc(var(--s)*0.35)] lg:text-[length:calc(var(--s)*1.25)]"
          />

          <Reveal delay={120}>
            <p className="mx-auto mt-6 max-w-[34rem] text-balance text-base font-medium leading-7 text-ink/85 lg:mt-[calc(var(--s)*1.3)] lg:max-w-none lg:text-[length:calc(var(--s)*1.12)] lg:leading-[1.7]">
              {intro.endsWith(WALK_TAIL) ? (
                <>
                  {intro.slice(0, -WALK_TAIL.length)} —{" "}
                  <strong className="home-mark font-bold text-ink">8 minutes on foot from Shrinathji Temple</strong>.
                </>
              ) : (
                intro
              )}
            </p>
          </Reveal>

          {/* The six promises: the paintings stand on the page on their own, no boxes around them. */}
          <div className="relative mx-auto mt-8 w-full max-w-[44rem] lg:mt-[calc(var(--s)*1.9)] lg:max-w-[calc(var(--s)*46)]">
            <ul className="grid grid-cols-3 gap-x-2 gap-y-6 sm:gap-x-4 sm:gap-y-9 lg:gap-x-[calc(var(--s)*1.2)] lg:gap-y-[calc(var(--s)*1.7)]">
              {siteConfig.aboutFeatures.map((feature) => (
                <li
                  key={feature.label}
                  className="flex flex-col items-center justify-start gap-2 text-center lg:gap-[calc(var(--s)*0.55)]"
                >
                  {FEATURE_ART[feature.label] ? (
                    <Image
                      src={FEATURE_ART[feature.label]}
                      alt=""
                      width={512}
                      height={512}
                      sizes="(max-width: 640px) 80px, 160px"
                      className="h-20 w-20 drop-shadow-[0_8px_10px_rgba(43,26,22,0.14)] sm:h-[8rem] sm:w-[8rem] lg:h-[calc(var(--s)*7.4)] lg:w-[calc(var(--s)*7.4)]"
                    />
                  ) : (
                    <span className="relative grid h-10 w-10 place-items-center text-[#8a4f22]">
                      <Icon name={feature.icon} className="h-8 w-8" />
                    </span>
                  )}
                  <span className="text-sm font-semibold leading-tight text-ink sm:text-lg lg:text-[length:calc(var(--s)*1.25)]">
                    {feature.label}
                  </span>
                  {FEATURE_DETAIL[feature.label] ? (
                    <span className="-mt-1 hidden text-balance px-2 text-[0.95rem] leading-snug text-ui-muted sm:block lg:text-[length:calc(var(--s)*0.98)]">
                      {FEATURE_DETAIL[feature.label]}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </InView>
      </div>
    </section>
  );
}
