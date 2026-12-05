import Image from "next/image";
import { siteConfig } from "@/lib/site-config";
import { Icon } from "@/components/icon";
import { HomeHeading } from "@/components/home/home-heading";
import { InView, Reveal, RiseWords } from "@/components/home/motion";
import { CreeperDivider } from "@/components/home/ornaments";
import { WelcomeSlideshow } from "@/components/home/welcome-slideshow";

/** Marigold and rose petals drifting down behind the section. */
const PETALS = [
  { left: "4%", size: 12, d: 17, delay: -3, dx: 80, r: 520, color: "#eaa23a", o: 0.7, sway: 3.4 },
  { left: "13%", size: 9, d: 21, delay: -11, dx: -40, r: -420, color: "#e48a8a", o: 0.55, sway: 4.1 },
  { left: "24%", size: 11, d: 19, delay: -7, dx: 60, r: 600, color: "#dd7f22", o: 0.65, sway: 3.8 },
  { left: "37%", size: 8, d: 23, delay: -15, dx: -70, r: -540, color: "#e0c77e", o: 0.7, sway: 3.1 },
  { left: "48%", size: 10, d: 18, delay: -1, dx: 50, r: 480, color: "#eaa23a", o: 0.6, sway: 4.4 },
  { left: "58%", size: 12, d: 22, delay: -9, dx: -60, r: -600, color: "#e48a8a", o: 0.5, sway: 3.6 },
  { left: "67%", size: 9, d: 16, delay: -5, dx: 70, r: 440, color: "#dd7f22", o: 0.6, sway: 3.2 },
  { left: "76%", size: 11, d: 20, delay: -13, dx: -50, r: -500, color: "#eaa23a", o: 0.65, sway: 4.0 },
  { left: "86%", size: 8, d: 24, delay: -18, dx: 40, r: 560, color: "#e0c77e", o: 0.7, sway: 3.5 },
  { left: "94%", size: 10, d: 18, delay: -8, dx: -80, r: -460, color: "#e48a8a", o: 0.55, sway: 3.9 },
];

/** Pichwai-style paintings for the six promises, keyed by label. A label without one falls back to its icon. */
const FEATURE_ART: Record<string, string> = {
  "Family Friendly": "/images/illustrations/feature-family.webp",
  "Spiritual Environment": "/images/illustrations/feature-spiritual.webp",
  "Clean Rooms": "/images/illustrations/feature-clean.webp",
  "24x7 Water": "/images/illustrations/feature-water.webp",
  "Taxi Assistance": "/images/illustrations/feature-taxi.webp",
  "Warm Hospitality": "/images/illustrations/feature-hospitality.webp",
};

/** "8 minute walk" split into its number and the words after it, for the badge. */
function splitWalk(walkTime: string) {
  const m = walkTime.match(/^(\d+)[\s-]+(.+)$/);
  return m ? { minutes: m[1], rest: m[2] } : null;
}

/** The standard welcome line ends on the walk, which is drawn highlighted. */
const WALK_TAIL = " — 8 minutes on foot from Shrinathji Temple.";

/**
 * `intro` and `walkTime` are the Welcome message and Walk time saved in the
 * admin panel (Website content → Business).
 */
export function Welcome({
  intro = siteConfig.intro,
  walkTime = siteConfig.templeWalkTime,
}: {
  intro?: string;
  walkTime?: string;
}) {
  const WALK = splitWalk(walkTime);
  return (
    <section id="about" aria-labelledby="welcome-heading" className="relative isolate overflow-hidden bg-cream">
      {/* A faint jaali watermark behind the words, drifting slowly. */}
      <div className="heritage-wash pointer-events-none absolute inset-y-0 right-0 w-full opacity-60 [mask-image:linear-gradient(90deg,transparent,black_60%)] md:w-1/2" aria-hidden="true" />

      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {PETALS.map((p, i) => (
          <span
            key={i}
            className="home-petal absolute -top-8"
            style={
              {
                left: p.left,
                "--d": `${p.d}s`,
                "--delay": `${p.delay}s`,
                "--dx": `${p.dx}px`,
                "--r": `${p.r}deg`,
                "--o": p.o,
              } as React.CSSProperties
            }
          >
            <span
              className="home-petal-sway block"
              style={{ width: p.size, height: p.size * 0.7, background: p.color, borderRadius: "0 100% 0 100%", animationDuration: `${p.sway}s` }}
            />
          </span>
        ))}
      </div>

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

          {/* Walking-distance badge, floating in the photo's top corner. Wide screens only. */}
          <Reveal variant="pop" delay={650} className="absolute right-6 top-6 z-30 hidden md:block lg:right-[calc(var(--s)*1.4)] lg:top-[calc(var(--s)*1.4)]">
            <div className="home-float flex items-center gap-3 rounded-[1.1rem] border border-gold/40 bg-cream-light/95 py-2.5 pl-4 pr-5 shadow-card backdrop-blur lg:gap-[calc(var(--s)*0.75)] lg:py-[calc(var(--s)*0.6)] lg:pl-[calc(var(--s)*1)] lg:pr-[calc(var(--s)*1.25)]">
              {WALK ? (
                <>
                  <span className="font-serif text-[2.75rem] font-semibold leading-none text-emerald [font-variant-numeric:lining-nums] lg:text-[length:calc(var(--s)*2.6)]">
                    {WALK.minutes}
                  </span>
                  <span className="h-10 w-px bg-gold/50 lg:h-[calc(var(--s)*2.4)]" aria-hidden="true" />
                </>
              ) : null}
              <span className="leading-tight">
                <span className="flex items-center gap-1.5 font-sans text-xs font-bold uppercase tracking-[0.18em] text-[#8a4f22] lg:text-[length:calc(var(--s)*0.72)]">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald/50" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald" />
                  </span>
                  {WALK ? WALK.rest : walkTime}
                </span>
                <span className="mt-1 block text-[1.02rem] font-bold text-emerald lg:text-[length:calc(var(--s)*1)]">to Shrinathji Temple</span>
              </span>
            </div>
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
            // "from Shrinathji." is held together so wide screens read
            // "A family home, a short walk / from Shrinathji."
            title={<RiseWords text={"A family home, a short walk from Shrinathji."} />}
            className="max-w-none"
            divider={false}
            titleClassName="[text-wrap:pretty] lg:text-[length:calc(var(--s)*3.2)]"
            hindiClassName="lg:mb-[calc(var(--s)*0.35)] lg:text-[length:calc(var(--s)*1.25)]"
          />

          <Reveal delay={120}>
            <p className="mx-auto mt-6 max-w-[34rem] text-pretty text-lg font-medium leading-8 text-ink/85 lg:mt-[calc(var(--s)*1.3)] lg:max-w-[calc(var(--s)*34)] lg:text-[length:calc(var(--s)*1.15)] lg:leading-[1.7]">
              {intro.endsWith(WALK_TAIL) ? (
                <>
                  {intro.slice(0, -WALK_TAIL.length)} —{" "}
                  <strong className="home-mark font-bold text-emerald">8 minutes on foot from Shrinathji Temple</strong>.
                </>
              ) : (
                intro
              )}
            </p>
          </Reveal>

          {/* The six promises, set like a painted jaali panel, with a band of light crossing it now and then. */}
          <div className="relative mx-auto mt-8 w-full max-w-[40rem] lg:mt-[calc(var(--s)*1.9)] lg:max-w-[calc(var(--s)*38)]">
            <ul className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-gold/40 bg-gold/25 shadow-soft">
              {siteConfig.aboutFeatures.map((feature) => (
                <li
                  key={feature.label}
                  className="ui-wiggle-on-hover group flex cursor-default flex-col items-center justify-start gap-2 bg-cream-light px-1.5 pb-3 pt-3 text-center transition-colors duration-300 hover:bg-white sm:pb-6 sm:pt-5 lg:gap-[calc(var(--s)*0.55)] lg:pb-[calc(var(--s)*1.2)] lg:pt-[calc(var(--s)*1.1)]"
                >
                  {FEATURE_ART[feature.label] ? (
                    // Two layers so the motions don't fight over one transform: hover lift, hover wiggle.
                    <span className="block transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1.5 group-hover:scale-110">
                      <span className="block">
                        <Image
                          src={FEATURE_ART[feature.label]}
                          alt=""
                          width={512}
                          height={512}
                          sizes="(max-width: 640px) 56px, 104px"
                          className="ui-wiggle h-14 w-14 drop-shadow-[0_6px_8px_rgba(51,41,30,0.12)] sm:h-[6.5rem] sm:w-[6.5rem] lg:h-[calc(var(--s)*5.4)] lg:w-[calc(var(--s)*5.4)]"
                        />
                      </span>
                    </span>
                  ) : (
                    <span className="relative grid h-10 w-10 place-items-center text-[#8a4f22] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110">
                      <Icon name={feature.icon} className="ui-wiggle h-8 w-8" />
                    </span>
                  )}
                  <span className="text-xs font-semibold leading-tight text-ink transition-colors duration-300 group-hover:text-emerald sm:text-base lg:text-[length:calc(var(--s)*1)]">
                    {feature.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </InView>
      </div>
    </section>
  );
}
