import { useRef } from "react";
import { useRaf, scroll, clamp, lerp, reduced } from "../lib/motion";

/* A strip of LP benefits that drifts sideways, speeds up with scroll speed and leans
   slightly in the scroll direction, then settles back when scrolling stops. */
const WORDS = ["Breathable", "Targeted compression", "Skin-friendly fabric", "All-day comfort", "Physio-led design", "Ships in 24–48h", "7-day returns"];

export default function Ticker() {
  const track = useRef();
  const st = useRef({ x: 0, skew: 0, boost: 0 });
  useRaf(() => {
    const el = track.current;
    if (!el || reduced) return;
    const s = st.current;
    const v = scroll.v || 0;
    s.boost = lerp(s.boost, Math.min(Math.abs(v) * 0.6, 22), 0.12);
    s.x -= (0.7 + s.boost) * (scroll.dir || 1);
    const set = el.scrollWidth / 3;
    if (set > 0) { if (s.x <= -set) s.x += set; if (s.x > 0) s.x -= set; }
    s.skew = lerp(s.skew, clamp(-v * 0.45, -9, 9), 0.1);
    el.style.transform = `translate3d(${s.x}px, 0, 0) skewX(${s.skew}deg)`;
  });
  const row = [...WORDS, ...WORDS, ...WORDS];
  return (
    <section className="tk" aria-label="Why LP: breathable, targeted compression, skin-friendly fabric, all-day comfort">
      <div className="tk-track" ref={track} aria-hidden="true">
        {row.map((w, i) => <span key={i} className={i % 2 ? "o" : ""}>{w}<i>✦</i></span>)}
      </div>
    </section>
  );
}
