"use client";

import { useEffect, useRef } from "react";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const RISE = [
  { opacity: 0, translate: "0 20px" },
  { opacity: 1, translate: "0 0" },
];
const UNCOVER = [
  { clipPath: "inset(0 0 100% 0)" },
  { clipPath: "inset(0 0 0 0)" },
];
const FADE = [{ opacity: 0 }, { opacity: 1 }];
const DRAW = [{ transform: "scaleX(0)" }, { transform: "none" }];

function play(el, effect, delay) {
  const timing = { duration: 700, delay, easing: EASE, fill: "backwards" };
  if (effect === "uncover") {
    el.animate(UNCOVER, { ...timing, duration: 1000 });
  } else if (effect === "draw") {
    el.animate(FADE, timing);
    el.animate(DRAW, { ...timing, duration: 1100, pseudoElement: "::before" });
  } else {
    el.animate(RISE, timing);
  }
}

/**
 * Brings a block in once, the first time it is scrolled to. Each page has its own
 * effect, so use the one that belongs to the page:
 * "uncover" (Home photo), "draw" (About, with the `draw-line` class), "rise" (Events).
 * Whatever is already on screen at load is left alone, so the first paint never waits,
 * and without JavaScript or with reduced motion everything is simply visible.
 */
export default function ScrollReveal({
  as: Tag = "div",
  children,
  className = "",
  delay = 0,
  effect = "rise",
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // The first report comes after a page change has scrolled back to the top, so it
    // tells which blocks really start below the screen.
    let waiting = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!waiting) {
          if (entries[0].boundingClientRect.top < window.innerHeight) {
            observer.disconnect();
            return;
          }
          waiting = true;
          el.classList.add("reveal-wait");
          return;
        }
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        el.classList.remove("reveal-wait");
        play(el, effect, delay);
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      el.classList.remove("reveal-wait");
    };
  }, [delay, effect]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
