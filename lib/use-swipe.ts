"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { animate, useMotionValue, useTransform, type MotionStyle } from "framer-motion";

/** Share of the frame's width a drag must cover to change the photo. */
const COMMIT_SHARE = 0.2;
/** A quick flick (px per ms) changes the photo even when it is short. */
const FLICK_SPEED = 0.45;

type Gesture = { x: number; y: number; t: number; id: number; horizontal: boolean };

/**
 * Touch swipe for stacked photo carousels, where every slide sits in the same
 * spot and the active one is shown. While a finger drags, the active photo
 * follows it 1:1 and the neighbour it is heading towards slides in beside it;
 * on release it either finishes the slide or springs back.
 *
 * Spread `handlers` on the frame (give it `touch-pan-y` so vertical scrolling
 * still belongs to the page), wrap each slide in a `motion.div` with
 * `style={slideStyle(i)}`, and force `isPeeking(i)` slides visible with no
 * fade. Mouse input is ignored, so desktop keeps its buttons and dots. A swipe
 * swallows the click that follows it, so a link under the finger is not pressed.
 */
export function useSwipeSlides({
  count,
  index,
  onChange,
}: {
  count: number;
  index: number;
  /** Called with the new slide once the slide animation has finished. */
  onChange: (index: number) => void;
}) {
  const x = useMotionValue(0);
  const width = useRef(1);
  const nextX = useTransform(x, (v) => v + width.current);
  const prevX = useTransform(x, (v) => v - width.current);
  // Which neighbour is in view during a drag: 1 the next photo, -1 the previous, 0 none.
  const [peek, setPeek] = useState<-1 | 0 | 1>(0);
  const gesture = useRef<Gesture | null>(null);
  const last = useRef({ dx: 0, t: 0, v: 0 });
  const swiped = useRef(false);
  const run = useRef(0); // bumps per gesture so a stale animation never clears a new drag

  const wrap = (i: number) => ((i % count) + count) % count;
  const next = wrap(index + 1);
  const prev = wrap(index - 1);
  const enabled = count > 1;

  function springBack() {
    const token = run.current;
    animate(x, 0, { type: "spring", stiffness: 420, damping: 40 }).then(() => {
      if (run.current === token) setPeek(0);
    });
  }

  function finish(dir: 1 | -1) {
    const token = run.current;
    const target = wrap(index + dir);
    animate(x, -dir * width.current, { type: "tween", duration: 0.3, ease: [0.22, 1, 0.36, 1] }).then(() => {
      if (run.current !== token) return;
      // Make the neighbour the active slide before x returns to 0, in the same
      // frame, so neither photo jumps.
      flushSync(() => {
        onChange(target);
        setPeek(0);
      });
      x.set(0);
    });
  }

  const handlers = {
    onPointerDown(e: React.PointerEvent) {
      swiped.current = false;
      if (!enabled || e.pointerType === "mouse" || !e.isPrimary) return;
      run.current += 1;
      x.stop();
      width.current = e.currentTarget.getBoundingClientRect().width || 1;
      gesture.current = { x: e.clientX - x.get(), y: e.clientY, t: e.timeStamp, id: e.pointerId, horizontal: false };
      last.current = { dx: x.get(), t: e.timeStamp, v: 0 };
    },
    onPointerMove(e: React.PointerEvent) {
      const g = gesture.current;
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x;
      const dy = e.clientY - g.y;
      if (!g.horizontal) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        // Decide once per gesture: mostly sideways drags the photo, otherwise it is a page scroll.
        if (Math.abs(dx) <= Math.abs(dy)) {
          gesture.current = null;
          if (x.get() !== 0) springBack();
          return;
        }
        g.horizontal = true;
      }
      const dt = e.timeStamp - last.current.t;
      if (dt > 0) last.current = { dx, t: e.timeStamp, v: (dx - last.current.dx) / dt };
      const side = dx < 0 ? 1 : -1;
      if (side !== peek) setPeek(side);
      x.set(dx);
    },
    onPointerUp(e: React.PointerEvent) {
      const g = gesture.current;
      gesture.current = null;
      if (!g || e.pointerId !== g.id || !g.horizontal) return;
      const dx = e.clientX - g.x;
      const far = Math.abs(dx) > width.current * COMMIT_SHARE;
      const flick = Math.abs(dx) > 24 && Math.abs(last.current.v) > FLICK_SPEED && Math.sign(last.current.v) === Math.sign(dx);
      if (far || flick) {
        swiped.current = true;
        finish(dx < 0 ? 1 : -1);
      } else {
        springBack();
      }
    },
    onPointerCancel() {
      gesture.current = null;
      springBack();
    },
    onClickCapture(e: React.MouseEvent) {
      if (!swiped.current) return;
      swiped.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
  };

  return {
    handlers,
    /** True while a finger is dragging or the photo is still sliding. */
    dragging: peek !== 0,
    /** The motion style for slide `i`: the active one and the neighbour coming in move with the finger. */
    slideStyle(i: number): MotionStyle {
      if (i === index) return { x };
      if (peek === 1 && i === next) return { x: nextX };
      if (peek === -1 && i === prev) return { x: prevX };
      return { x: 0 };
    },
    /** Whether slide `i` is the neighbour sliding in, which must show at full opacity with no fade. */
    isPeeking(i: number) {
      return (peek === 1 && i === next) || (peek === -1 && i === prev);
    },
  };
}
