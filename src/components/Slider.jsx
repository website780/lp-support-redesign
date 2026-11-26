import { useEffect, useRef, useState } from "react";
import { reduced } from "../lib/motion";

/*
  Horizontal slider used for every card rail and pill row.
  - prev / next buttons (shown only when there is more to see in that direction)
  - click-and-drag with the mouse, with a little momentum on release
  - trackpad / shift+wheel and touch swipes keep working natively
  - edges fade out where more content is hidden
  `className` goes on the outer wrapper (e.g. "wrap"), `trackClass` on the scrolling row.
*/
export default function Slider({ className = "", trackClass = "", label = "Slider", small = false, children }) {
  const track = useRef();
  const drag = useRef(null);
  const moved = useRef(false);
  const [edge, setEdge] = useState({ l: false, r: false });

  const measure = () => {
    const t = track.current;
    if (!t) return;
    const l = t.scrollLeft > 4;
    const r = t.scrollLeft + t.clientWidth < t.scrollWidth - 4;
    setEdge((e) => (e.l === l && e.r === r ? e : { l, r }));
  };

  useEffect(() => {
    const t = track.current;
    measure();
    t.addEventListener("scroll", measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(t);
    [...t.children].forEach((c) => ro.observe(c));
    return () => { t.removeEventListener("scroll", measure); ro.disconnect(); };
  }, [children]);

  const go = (dir) => {
    const t = track.current;
    t.scrollBy({ left: dir * Math.max(200, t.clientWidth * 0.8), behavior: reduced ? "auto" : "smooth" });
  };

  const down = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const t = track.current;
    drag.current = { x: e.clientX, left: t.scrollLeft, id: e.pointerId, v: 0, lastX: e.clientX, lastT: performance.now(), on: false };
    moved.current = false;
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.on && Math.abs(dx) > 6) {
      d.on = true;
      moved.current = true;
      track.current.setPointerCapture(d.id);
      track.current.classList.add("dragging");
    }
    if (!d.on) return;
    const now = performance.now();
    d.v = (e.clientX - d.lastX) / Math.max(1, now - d.lastT);
    d.lastX = e.clientX;
    d.lastT = now;
    track.current.scrollLeft = d.left - dx;
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (!d || !d.on) return;
    const t = track.current;
    t.classList.remove("dragging");
    if (reduced) return;
    let v = -d.v * 16; // px per frame
    const glide = () => {
      if (Math.abs(v) < 0.5) return;
      t.scrollLeft += v;
      v *= 0.92;
      requestAnimationFrame(glide);
    };
    requestAnimationFrame(glide);
  };
  // a drag shouldn't also open the card/pill it started on
  const click = (e) => {
    if (moved.current) { e.preventDefault(); e.stopPropagation(); moved.current = false; }
  };

  return (
    <div className={"sl " + className} role="region" aria-label={label}>
      <div className={"sl-in" + (edge.l ? " l" : "") + (edge.r ? " r" : "") + (small ? " sm" : "")}>
        <div
          ref={track}
          className={"sl-track " + trackClass}
          data-lenis-prevent-horizontal
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onClickCapture={click}
          onDragStart={(e) => e.preventDefault()}
        >
          {children}
        </div>
        <button className="sl-btn prev" onClick={() => go(-1)} aria-label="Scroll left" tabIndex={edge.l ? 0 : -1}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <button className="sl-btn next" onClick={() => go(1)} aria-label="Scroll right" tabIndex={edge.r ? 0 : -1}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
    </div>
  );
}
