"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * Scroll-linked drift for the home page's photographs. As the element travels
 * up through the viewport it moves from `y[0]` to `y[1]` (px) and, when given,
 * scales from `scale[0]` to `scale[1]`. Readers who prefer reduced motion get
 * the element standing still (at its final scale, so nothing is uncovered).
 */
export function Parallax({
  children,
  y = [0, 0],
  scale = [1, 1],
  className,
}: {
  children: React.ReactNode;
  y?: [number, number];
  scale?: [number, number];
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const translate = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : y);
  const zoom = useTransform(scrollYProgress, [0, 1], reduced ? [scale[1], scale[1]] : scale);

  return (
    <motion.div ref={ref} className={className} style={{ y: translate, scale: zoom, willChange: "transform" }}>
      {children}
    </motion.div>
  );
}
