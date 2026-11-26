import { useEffect, useRef, useState } from "react";
import { clamp, ease, reduced } from "../lib/motion";

/* A number that counts up from 0 the first time it scrolls into view.
   prefix/suffix stay fixed around it, e.g. <Count prefix="Top " to={5} /> or <Count to={30} suffix="+" />. */
export default function Count({ to, prefix = "", suffix = "", dur = 1400, className, as: Tag = "b" }) {
  const ref = useRef();
  const [v, setV] = useState(reduced ? to : 0);
  useEffect(() => {
    if (reduced) return;
    let raf;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) {
        // jumped past it without seeing it (e.g. a fast scroll or link): just show the final value
        if (e.boundingClientRect.bottom < 0) { io.disconnect(); setV(to); }
        return;
      }
      io.disconnect();
      const t0 = performance.now();
      const tick = (t) => {
        const k = ease(clamp((t - t0) / dur));
        setV(Math.round(to * k));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to, dur]);
  return (
    <Tag ref={ref} className={className} aria-label={`${prefix}${to}${suffix}`} style={{ fontVariantNumeric: "tabular-nums" }}>
      {prefix}{v}{suffix}
    </Tag>
  );
}
