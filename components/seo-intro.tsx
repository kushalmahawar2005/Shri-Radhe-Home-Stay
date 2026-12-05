import { Fragment } from "react";
import Link from "next/link";
import { getBrand, getContact, getRooms } from "@/lib/content-store";
import { priceNumber } from "@/lib/seo";
import { HomeHeading } from "@/components/home/home-heading";
import { Reveal } from "@/components/reveal";

const LINK = "font-semibold text-emerald underline decoration-gold/60 decoration-2 underline-offset-4 hover:decoration-emerald";

const NUMBER_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const inWords = (n: number) => NUMBER_WORDS[n] ?? String(n);
const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const plural = (n: number, word: string) => `${word}${n === 1 ? "" : "s"}`;

/**
 * Short copy block on the home page: where it is, what it costs, how far the
 * temple is, plus the internal links that help the home page rank for
 * "home stay in Nathdwara".
 */
export async function SeoIntro() {
  const [brand, contact, rooms] = await Promise.all([getBrand(), getContact(), getRooms()]);
  // Room names and counts come from the live rooms, so a rename or a new room shows here too.
  const acRooms = rooms.filter((r) => r.features.some((f) => /^ac$/i.test(f.trim())));
  const nonAc = rooms.length - acRooms.length;
  // Quote the real lowest rate rather than a number baked into the copy.
  const fromRate = rooms.length
    ? rooms.reduce((min, r) =>
        Number(priceNumber(r.priceNight)) < Number(priceNumber(min.priceNight))
          ? r
          : min
      ).priceNight
    : null;

  return (
    <section aria-labelledby="seo-heading" className="bg-cream-light py-16 sm:py-24">
      <div className="container">
        <HomeHeading
          id="seo-heading"
          title="A home stay in Nathdwara, near Shrinathji Temple"
        />

        <div className="mx-auto mt-8 flex max-w-[40rem] flex-col gap-4 text-center text-[1.05rem] leading-8 text-ink/85">
          <Reveal>
            <p>
              {brand.name} is a family-run home stay on {contact.address.street},
              Nathdwara —{" "}
              <strong className="font-bold text-ink">1.2 km, {brand.templeWalkTime}</strong>{" "}
              from Shrinathji Temple.
            </p>
          </Reveal>

          <Reveal>
            <p>
              {capitalise(inWords(rooms.length))} {plural(rooms.length, "room")}
              {acRooms.length ? (
                <>
                  : {plural(acRooms.length, "AC room")}{" "}
                  {acRooms.map((r, i) => (
                    <Fragment key={r.slug}>
                      {i === 0 ? null : i === acRooms.length - 1 ? " and " : ", "}
                      <Link href={`/rooms/${r.slug}`} className={LINK}>{r.name}</Link>
                    </Fragment>
                  ))}
                  {nonAc ? `, plus ${inWords(nonAc)} non-AC ${plural(nonAc, "room")}` : null}
                </>
              ) : null}
              .{" "}
              {fromRate ? (
                <strong className="font-bold text-ink">From {fromRate} a night.</strong>
              ) : null}{" "}
              Book direct by <Link href="/contact" className={LINK}>call or WhatsApp</Link>{" "}
              or <Link href="/booking" className={LINK}>online</Link> — no commission.
            </p>
          </Reveal>

          <Reveal>
            <p className="text-base text-ink/80">
              First visit? Read our{" "}
              <Link href="/nathdwara-guide" className={LINK}>Nathdwara travel guide</Link> or
              compare <Link href="/stay-near-shrinathji-temple" className={LINK}>stays near Shrinathji Temple</Link>.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
