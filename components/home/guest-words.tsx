import { Star } from "lucide-react";
import type { Testimonial } from "@/lib/site-config";
import { HomeHeading } from "@/components/home/home-heading";
import { PeacockFeather } from "@/components/home/ornaments";
import { Reveal } from "@/components/home/motion";

/** Guest reviews: a swipeable row on phones, a grid on larger screens. */
export function GuestWords({ items }: { items: Testimonial[] }) {
  if (!items.length) return null;
  return (
    <section id="testimonials" aria-labelledby="reviews-heading" className="relative overflow-hidden bg-cream py-16 lg:py-24">
      <div className="pointer-events-none absolute -right-4 top-10 hidden w-24 rotate-[20deg] md:block lg:right-[4%]">
        <PeacockFeather className="home-sway-slow w-full opacity-90" />
      </div>
      <div className="container">
        <HomeHeading id="reviews-heading" hindi="अतिथि देवो भव" title="What our guests say" />

        <ul className="-mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
          {items.map((t, i) => (
            <Reveal as="li" variant="fade" delay={Math.min(i, 3) * 120} key={i} className="w-[84%] shrink-0 snap-start md:w-auto">
              <figure className="relative flex h-full flex-col rounded-2xl border border-gold/35 bg-cream-light p-6 shadow-soft sm:p-7">
                <span className="absolute -top-px left-6 right-6 h-px bg-gradient-to-r from-transparent via-gold to-transparent" aria-hidden="true" />
                <div className="flex gap-0.5" role="img" aria-label={`${t.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className={s < t.rating ? "h-4 w-4 fill-gold text-gold" : "h-4 w-4 text-gold/40"} aria-hidden="true" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-[1.05rem] font-medium leading-7 text-ink">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-5 border-t border-dashed border-gold/35 pt-4">
                  <span className="block font-semibold text-emerald">{t.author}</span>
                  <span className="text-sm font-medium text-ink/80">{t.location}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
