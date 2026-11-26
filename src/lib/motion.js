import Lenis from "lenis";
import { useEffect, useRef } from "react";

export const pointer = { x: 0, y: 0, cx: -100, cy: -100 };
export const scroll = { v: 0, dir: 1 };
export const reduced =
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
export const finePointer =
  typeof matchMedia !== "undefined" && matchMedia("(hover: hover) and (pointer: fine)").matches;

let lenis = null;

/* true when the event happened inside something that moves sideways: a horizontally scrollable
   row (sliders, chip rows) or a carousel that handles swipes itself (marked data-hswipe) */
function overSidewaysRow(event) {
  for (const n of event.composedPath()) {
    if (!(n instanceof HTMLElement) || n === document.body) break;
    if (n.hasAttribute("data-hswipe")) return true;
    if (n.scrollWidth > n.clientWidth + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowX)) return true;
  }
  return false;
}
export function initMotion() {
  addEventListener(
    "pointermove",
    (e) => {
      pointer.cx = e.clientX;
      pointer.cy = e.clientY;
      pointer.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / innerHeight) * 2 - 1);
    },
    { passive: true }
  );
  if (!reduced && !lenis) {
    lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      // A two-finger sideways swipe on a MacBook trackpad always carries a little vertical movement,
      // so Lenis would treat it as page scroll and block it. When the swipe is mostly sideways and
      // the pointer is over a row that moves sideways, leave the event to that row.
      virtualScroll: ({ deltaX, deltaY, event }) => !(event.type === "wheel" && Math.abs(deltaX) > Math.abs(deltaY) && overSidewaysRow(event)),
    });
    lenis.on("scroll", (e) => {
      scroll.v = e.velocity;
      if (e.direction) scroll.dir = e.direction;
    });
    const raf = (t) => {
      lenis.raf(t);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
    window.__lenis = lenis;
  } else {
    let last = scrollY;
    addEventListener("scroll", () => {
      scroll.v = scrollY - last;
      if (scroll.v) scroll.dir = Math.sign(scroll.v);
      last = scrollY;
    }, { passive: true });
  }
}

export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
}

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const range = (p, a, b) => clamp((p - a) / (b - a));
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const lerp = (a, b, t) => a + (b - a) * t;

/** progress 0..1 of a tall sticky section */
export function progressOf(el) {
  const r = el.getBoundingClientRect();
  const total = r.height - innerHeight;
  return total > 0 ? clamp(-r.top / total) : clamp(1 - r.bottom / (innerHeight + r.height));
}

/** progress of an element passing through the viewport (0 entering bottom, 1 leaving top) */
export function passOf(el) {
  const r = el.getBoundingClientRect();
  return clamp((innerHeight - r.top) / (innerHeight + r.height));
}

export function useRaf(cb) {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    let id;
    const loop = (t) => {
      ref.current(t);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
}

export function useInView(ref, margin = "200px") {
  const state = useRef(false);
  const listeners = useRef(new Set());
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        state.current = e.isIntersecting;
        listeners.current.forEach((f) => f(e.isIntersecting));
      },
      { rootMargin: margin }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, margin]);
  return { state, listeners };
}

/** Reveal-on-scroll for [data-reveal] elements; anything already on screen shows at once. */
export function initReveals(root = document) {
  document.documentElement.classList.add("reveal-ready");
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    { rootMargin: "0px 0px -8% 0px" }
  );
  root.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
  return () => io.disconnect();
}
