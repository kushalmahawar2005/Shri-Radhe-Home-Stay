"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { HomeHeading } from "@/components/home/home-heading";
import { cn } from "@/lib/utils";

/**
 * Scrollytelling: one day at the villa, told as a Pichwai-style painting that
 * stays pinned while four short chapters scroll past. The sky turns from
 * night to dawn to evening, the lane to the temple is walked, and the lamp
 * that walks it comes home again.
 *
 * Everything is driven by the reader's own scrolling (no autoplay), and the
 * chapters are ordinary text in reading order.
 */

const CHAPTERS = [
  {
    when: "Before dawn",
    title: "Wake for Mangla darshan",
    body: "The first darshan of the day opens before sunrise. Step out while the lanes are still quiet — no auto to hunt for.",
  },
  {
    when: "Eight minutes on foot",
    title: "Walk to Shrinathji",
    body: "The temple is about 1.2 km from our door, an easy walk through town as the sky turns gold.",
  },
  {
    when: "Between darshans",
    title: "Come back and rest",
    body: "Darshan runs in slots through the day. Walk back between them for hot water, a nap and a quiet room.",
  },
  {
    when: "Evening",
    title: "Tea, then tomorrow's plan",
    body: "Tea, coffee and milk are complimentary in every room. Ask us, and we'll arrange a taxi for Haldighati, Eklingji, Kumbhalgarh or Udaipur.",
  },
];

/**
 * The painting (1538 × 1960 px) is drawn with a transparent sky, so the sky,
 * sun and stars sit behind it and the lamps, footsteps and labels on top.
 * All three layers share this viewBox and are cropped the same way: from the
 * top, never from the sides.
 */
const SCENE_SRC = "/images/illustrations/darshan-scene.webp";
const VIEW_W = 400;
const VIEW_H = 509.75;
const VIEW = `0 0 ${VIEW_W} ${VIEW_H}`;
const CROP = "xMidYMax slice";

/** The lane in the painting, traced from the villa's door to the temple gate. */
const LANE =
  "M97 485C100.9 486.7 111.6 491.3 119.1 492.9C126.5 494.5 134.4 494.8 142 495.3C149.7 495.7 157.5 495.9 165.2 495.5C172.8 495.2 180.6 494.4 188.2 493.2C195.7 492 203.6 490.8 210.7 488.3C217.9 485.7 227.1 483.1 231.2 477.8C235.2 472.6 236.8 463.3 235.2 456.7C233.6 450.2 224.8 444.9 221.6 438.4C218.3 431.9 214 423.7 215.7 417.7C217.5 411.7 225.9 406.4 232.2 402.4C238.5 398.4 246.4 396.5 253.5 393.6C260.7 390.7 268.4 388.7 275 385.1C281.7 381.4 290.4 377.5 293.5 371.8C296.7 366 297.3 355.7 294 350.4C290.7 345.1 279.9 343.9 273.8 339.8C267.6 335.8 257.2 330.9 257.1 326.2C257 321.6 266.8 315.3 273.2 311.8C279.6 308.3 288.5 308.5 295.4 305.4C302.3 302.3 311.5 295.2 314.7 293.1L315.4 288.5";
const START = { x: 97, y: 485 };

/** Lit windows and doorways in the painting, as [cx, cy, rx, ry]. */
const WINDOWS = [
  // the villa: both jharokhas, the window between them, the two downstairs
  [57, 357, 21, 13],
  [100, 368, 10, 15],
  [140, 367, 19, 12],
  [47, 441, 10, 14],
  [146, 443, 9, 14],
  // the temple: its doorway, jaalis and the chhatri on top
  [315, 274, 14, 17],
  [283.5, 256, 6, 7],
  [347, 256, 6, 7],
  [258.5, 268.5, 6, 8],
  [370.5, 269, 6, 8],
  [313, 226, 15, 6],
];

/** Diyas set out at the villa's door and the temple gate. */
const DIYAS = [
  [82, 479],
  [115.5, 479],
  [296, 284],
  [334.5, 284],
];

const STARS = [
  [40, 70], [92, 104], [150, 58], [206, 94], [262, 52], [318, 100], [362, 66],
  [120, 150], [228, 140], [64, 182], [352, 152], [176, 176], [24, 128], [300, 30],
];

const ARCH = "50% 50% 1.5rem 1.5rem / 18% 18% 1.5rem 1.5rem";

/** With reduced motion, each chapter shows one still frame instead of a moving scene. */
const STILLS = [0, 0.52, 0.78, 1];

function Diya({ x, y, scale = 1, glow = true }: { x: number | MotionValue<number>; y: number | MotionValue<number>; scale?: number; glow?: boolean }) {
  return (
    <motion.g style={{ x, y, scale }}>
      {glow && <circle className="home-glow" r="15" fill="url(#dw-lamp)" />}
      <path d="M-7 1H7C6 6 3 8 0 8C-3 8-6 6-7 1Z" fill="#a5452f" />
      <path d="M0-9C3-5 3-1 0 1C-3-1-3-5 0-9Z" fill="#f59e2b" />
    </motion.g>
  );
}

function Tag({ x, y, width, tone = "light", children }: { x: number; y: number; width: number; tone?: "light" | "dark"; children: ReactNode }) {
  const dark = tone === "dark";
  return (
    <g>
      <rect
        x={x - width / 2}
        y={y - 10}
        width={width}
        height={20}
        rx={10}
        fill={dark ? "#1e4a3c" : "#fbf6ea"}
        stroke={dark ? "none" : "#c7a24a"}
        strokeWidth={0.9}
      />
      <text x={x} y={y + 4.3} textAnchor="middle" fill={dark ? "#fbf6ea" : "#33291e"}>
        {children}
      </text>
    </g>
  );
}

function Scene({ scroll, reduced }: { scroll: MotionValue<number>; reduced: boolean }) {
  const laneRef = useRef<SVGPathElement>(null);
  const progress = useTransform(scroll, (v) =>
    reduced ? STILLS[Math.min(STILLS.length - 1, Math.max(0, Math.floor(v * STILLS.length)))] : v
  );

  const sky = useTransform(progress, [0, 0.28, 0.5, 0.78, 1], ["#1b2550", "#e9a27a", "#bcd6dc", "#d9e4d6", "#eea865"]);
  const night = useTransform(progress, [0, 0.26, 0.8, 1], [0.5, 0, 0, 0.14]);
  const stars = useTransform(progress, [0, 0.22], [1, 0]);
  // The sun climbs out from behind the hills on the left and sets behind the temple's chhatri.
  const sunX = useTransform(progress, [0.12, 0.6, 0.8, 1], [56, 200, 300, 316]);
  const sunY = useTransform(progress, [0.12, 0.34, 0.6, 0.8, 1], [300, 150, 96, 140, 228]);
  const lamps = useTransform(progress, [0, 0.3, 0.78, 1], [1, 0, 0, 1]);
  const trail = useTransform(progress, [0.12, 0.5], [0, 1]);
  const walk = useTransform(progress, [0.12, 0.5, 0.6, 0.8], [0, 1, 1, 0]);
  const badge = useTransform(progress, [0.4, 0.5], [0, 1]);

  // Move the lamp along the lane without re-rendering.
  const lampX = useMotionValue(START.x);
  const lampY = useMotionValue(START.y);
  useEffect(() => {
    const lane = laneRef.current;
    if (!lane) return;
    const length = lane.getTotalLength();
    const place = (t: number) => {
      const pt = lane.getPointAtLength(Math.min(1, Math.max(0, t)) * length);
      lampX.set(pt.x);
      lampY.set(pt.y);
    };
    place(walk.get());
    return walk.on("change", place);
  }, [walk, lampX, lampY]);

  const layer = "pointer-events-none absolute inset-0 h-full w-full";

  return (
    <>
      {/* behind the painting: the sky and the sun */}
      <svg viewBox={VIEW} preserveAspectRatio={CROP} className={layer} aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="dw-sun" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#fff3c2" />
            <stop offset="0.45" stopColor="#f6c15a" />
            <stop offset="1" stopColor="#f6c15a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <motion.rect width={VIEW_W} height={VIEW_H} style={{ fill: sky }} />
        <motion.g style={{ x: sunX, y: sunY }}>
          <circle r="46" fill="url(#dw-sun)" opacity="0.7" />
          <circle r="17" fill="#f7c552" />
        </motion.g>
      </svg>

      <Image
        src={SCENE_SRC}
        alt=""
        fill
        sizes="(min-width: 768px) 46vw, 92vw"
        draggable={false}
        className="pointer-events-none select-none object-cover object-bottom"
      />

      {/* over the painting: night, lamplight, the walk and the labels */}
      <svg viewBox={VIEW} preserveAspectRatio={CROP} className={layer} aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="dw-lamp" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#fff1bf" />
            <stop offset="0.45" stopColor="#ffc95e" stopOpacity="0.75" />
            <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
          </radialGradient>
          <mask id="dw-trail-mask" maskUnits="userSpaceOnUse">
            <motion.path d={LANE} stroke="#fff" strokeWidth="22" fill="none" strokeLinecap="round" style={{ pathLength: trail }} />
          </mask>
        </defs>

        {/* the night and evening wash, with the moon and stars above it */}
        <motion.rect width={VIEW_W} height={VIEW_H} fill="#14204a" style={{ opacity: night }} />
        <motion.g style={{ opacity: stars }} fill="#fff6dc">
          {STARS.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 3 ? 1.3 : 2} />
          ))}
          <path d="M330 92a22 22 0 1 0 22 30a18 18 0 1 1-22-30Z" fill="#fbecc0" transform="translate(-62 42)" />
        </motion.g>

        {/* lamplight in the windows, and diyas at both doors */}
        <motion.g style={{ opacity: lamps, mixBlendMode: "screen" }}>
          {WINDOWS.map(([cx, cy, rx, ry], i) => (
            <ellipse key={i} className="home-glow" cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#dw-lamp)" />
          ))}
        </motion.g>
        <motion.g style={{ opacity: lamps }}>
          {DIYAS.map(([x, y], i) => (
            <Diya key={i} x={x} y={y} scale={0.75} />
          ))}
        </motion.g>

        {/* the walked trail of footsteps, then the walking diya */}
        <path ref={laneRef} d={LANE} fill="none" stroke="none" />
        <path d={LANE} stroke="#9a6526" strokeWidth="3.2" strokeDasharray="0.1 9" strokeLinecap="round" fill="none" mask="url(#dw-trail-mask)" />
        <Diya x={lampX} y={lampY} />

        {/* labels */}
        <g fontFamily="var(--font-mukta), sans-serif" fontWeight="600" fontSize="12">
          <Tag x={78} y={274} width={98}>
            Shri Radha Villa
          </Tag>
          <Tag x={226} y={200} width={108}>
            Shrinathji Temple
          </Tag>
          <motion.g style={{ opacity: badge }}>
            <Tag x={226} y={223} width={118} tone="dark">
              8 min · about 1.2 km
            </Tag>
          </motion.g>
        </g>
      </svg>
    </>
  );
}

export function DarshanWalk() {
  const stepsRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: stepsRef, offset: ["start 0.7", "end 0.7"] });

  // Chapters are equal height, so the one crossing the reading line (70% down
  // the screen) follows straight from scroll progress.
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = Math.min(CHAPTERS.length - 1, Math.max(0, Math.floor(v * CHAPTERS.length)));
    setActive((prev) => (prev === next ? prev : next));
  });

  return (
    <section aria-labelledby="walk-heading" className="relative overflow-x-clip bg-cream-alt pb-10 pt-16 lg:pb-16 lg:pt-24">
      <div className="container">
        <HomeHeading
          id="walk-heading"
          hindi="श्रीनाथजी तक पैदल"
          title="Eight minutes to darshan"
          subtitle="A day at Shri Radha Villa Stay, from Mangla to evening tea."
        />

        {/* Block layout on phones (a grid cell would cage the sticky painting), two columns from md. */}
        <div className="mt-10 lg:mt-14 md:grid md:grid-cols-[1fr_1.05fr] md:gap-x-14">
          {/* The painting: pinned while the chapters pass. */}
          <div className="z-10 -mx-5 bg-cream-alt max-md:[@media(min-height:620px)]:sticky max-md:[@media(min-height:620px)]:top-[73px] px-5 pb-3 pt-3 md:order-2 md:mx-0 md:h-[calc(100svh-112px)] md:max-h-[680px] md:self-start md:sticky md:top-[96px] md:bg-transparent md:px-0 md:pb-0 md:pt-0">
            {/*
              Never narrower than the painting (400:510), so only sky is ever
              cropped: a wide box on phones, the painting's own shape from md
              up until the column's height caps it.
            */}
            <div className="relative mx-auto aspect-[11/10] w-full max-w-[23rem] max-md:[@media(min-height:620px)]:max-h-[44svh] md:aspect-[400/510] md:max-h-full md:max-w-none">
              <div className="absolute -inset-2 border border-gold/50" style={{ borderRadius: ARCH }} aria-hidden="true" />
              <div className="relative h-full overflow-hidden bg-[#1b2550] shadow-card" style={{ borderRadius: ARCH }}>
                <Scene scroll={scrollYProgress} reduced={!!reduced} />
              </div>
              {/* chapter marks */}
              <ol className="absolute inset-x-0 -bottom-1 flex translate-y-1/2 justify-center gap-2" aria-hidden="true">
                {CHAPTERS.map((c, i) => (
                  <li
                    key={c.title}
                    className={cn(
                      "h-2 rounded-full border border-gold/60 transition-all duration-500",
                      i === active ? "w-7 bg-emerald" : "w-2 bg-cream-light"
                    )}
                  />
                ))}
              </ol>
            </div>
            <p className="mt-4 hidden text-center text-xs text-ink/75 md:block">Illustration, not to scale</p>
          </div>

          {/* The chapters */}
          <ol ref={stepsRef} className="relative md:order-1">
            {CHAPTERS.map((c, i) => (
              <li
                key={c.title}
                data-chapter={i}
                className="flex min-h-[42svh] items-start pb-6 pt-8 md:min-h-[78svh] md:items-center md:py-0"
              >
                <div
                  className={cn(
                    "max-w-md transition-transform duration-700 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
                    i === active ? "translate-x-0" : "md:-translate-x-2"
                  )}
                >
                  <span
                    className={cn(
                      "font-serif text-5xl font-semibold leading-none transition-colors duration-500 sm:text-6xl",
                      i === active ? "text-gold" : "text-gold/40"
                    )}
                    aria-hidden="true"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3
                    className={cn(
                      "mt-3 font-serif text-[1.75rem] font-semibold leading-tight transition-colors duration-500 sm:text-[2.1rem]",
                      i === active ? "text-emerald" : "text-emerald/80"
                    )}
                  >
                    <span className="mb-1 block text-lg font-medium italic text-[#8a4f22] sm:text-xl">{c.when}</span>
                    {c.title}
                  </h3>
                  <p
                    className={cn(
                      "mt-3 text-pretty text-base leading-7 transition-colors duration-500 sm:text-[1.05rem]",
                      i === active ? "text-ink/90" : "text-ink/75"
                    )}
                  >
                    {c.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
