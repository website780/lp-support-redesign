import { useEffect, useRef, useState } from "react";
import { useRaf, reduced } from "../lib/motion";

/*
  "LP in motion": the six reels from the store's "Latest on Instagram" section as a
  cover-flow. The centre reel plays (muted until the visitor turns sound on) and moves
  to the next reel when it ends; side reels tilt back and dim.
*/
// reels from instagram.com/lpsupport_india (code = the reel's Instagram id, for the "watch on Instagram" link)
const IG = "https://www.instagram.com/lpsupport_india/";
const REELS = [
  ["DfKgw9vI-Q-", "Heavy squats, lunges and presses put your knees through repeated load."],
  ["Dciyz_hI13P", "Monsoon roads can be unpredictable. One slippery step can mean weeks of recovery."],
  ["DcLlQrVoMYa", "Wrist support that keeps up with every rep, grip and movement."],
  ["Db8LpW5o5js", "Mr. Broken has a lot to fix. Thankfully, his knee has the right support."],
  ["DbVcCAcoWjr", "We all have a habit of saying “it's nothing”, until it shows up every day."],
  ["DbLH2vWTHOX", "Being a content creator means wearing multiple hats every single day."],
].map(([code, cap], i) => ({ src: `reels/reel-${i + 1}.mp4`, poster: `reels/reel-${i + 1}.jpg`, start: 0, cap, url: `https://www.instagram.com/reel/${code}/` }));
const N = REELS.length;
const wrap = (d) => ((d % N) + N + Math.floor(N / 2)) % N - Math.floor(N / 2); // -3..2

export default function Reels() {
  const [a, setA] = useState(0);
  const [muted, setMuted] = useState(true);
  const [inView, setInView] = useState(false);
  const sec = useRef();
  const vids = useRef([]);
  const bar = useRef();
  const drag = useRef({ x: 0, on: false });

  const go = (d) => setA((x) => (x + d + N) % N);

  // trackpad: a sideways two-finger swipe moves one reel; the swipe's momentum tail is ignored
  // until the fingers stop (no wheel events for a moment), so one swipe never skips two reels
  const stage = useRef();
  const swipe = useRef({ sum: 0, last: 0, locked: false });
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // mostly vertical: the page scrolls
      e.preventDefault();
      const s = swipe.current, now = performance.now();
      if (now - s.last > 180) { s.sum = 0; s.locked = false; }
      s.last = now;
      if (s.locked) return;
      s.sum += e.deltaX;
      if (Math.abs(s.sum) > 50) { go(s.sum > 0 ? 1 : -1); s.locked = true; }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(sec.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    vids.current.forEach((v, i) => {
      if (!v) return;
      if (i === a && inView && !reduced) {
        v.muted = muted;
        const p = v.play();
        if (p && p.catch) p.catch(() => {});
      } else {
        v.pause();
      }
    });
  }, [a, inView, muted]);

  useEffect(() => {
    const k = (e) => {
      if (!inView || /input|textarea|select/i.test(document.activeElement?.tagName)) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [inView]);

  useRaf(() => {
    const v = vids.current[a];
    if (bar.current && v && v.duration) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
  });

  const down = (e) => { drag.current = { x: e.clientX, on: true }; };
  const up = (e) => {
    if (!drag.current.on) return;
    const dx = e.clientX - drag.current.x;
    drag.current.on = false;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };

  return (
    <section className="reels" ref={sec} aria-label="LP in motion">
      <div className="wrap reels-head">
        <div>
          <p className="eyebrow">Latest on Instagram</p>
          <h2 className="title-xl">LP in motion</h2>
          <a className="reels-follow" href={IG} target="_blank" rel="noreferrer">Follow @lpsupport_india <span aria-hidden="true">↗</span></a>
        </div>
        <div className="reels-ctrl">
          <button onClick={() => go(-1)} aria-label="Previous reel">←</button>
          <button onClick={() => go(1)} aria-label="Next reel">→</button>
        </div>
      </div>

      <div className="reels-stage" ref={stage} data-hswipe onPointerDown={down} onPointerUp={up} onPointerLeave={() => (drag.current.on = false)}>
        <span className="reels-glow" aria-hidden="true" />
        {REELS.map((r, i) => {
          const d = wrap(i - a);
          const on = d === 0;
          return (
            <div
              key={i}
              className={"reel" + (on ? " on" : "")}
              style={{ "--d": d, "--ad": Math.abs(d), zIndex: 10 - Math.abs(d) }}
              onClick={() => !on && setA(i)}
              aria-hidden={Math.abs(d) > 2}
            >
              <video
                ref={(el) => (vids.current[i] = el)}
                src={r.src + (r.start ? `#t=${r.start}` : "")}
                poster={r.poster || undefined}
                muted
                playsInline
                preload={on ? "auto" : "metadata"}
                onEnded={() => on && go(1)}
              />
              <span className="reel-shade" />
              <div className="reel-top">
                <span className="reel-avatar"><img src="img/lp-logo.png" alt="" /></span>
                <b>LP Support</b>
              </div>
              {on && (
                <>
                  <span className="reel-bar"><i ref={bar} /></span>
                  <div className="reel-cap">
                    <p>{r.cap}</p>
                    <a href={r.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>Watch on Instagram ↗</a>
                  </div>
                  <button className="reel-sound" onClick={(e) => { e.stopPropagation(); setMuted(!muted); }} aria-label={muted ? "Turn sound on" : "Mute"}>
                    {muted ? (
                      <svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 9h4l5-4v14l-5-4H4zM17 9l4 6M21 9l-4 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    ) : (
                      <svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 9h4l5-4v14l-5-4H4zM17 8a5 5 0 0 1 0 8M19.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    )}
                  </button>
                </>
              )}
              {!on && <span className="reel-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5l11 7-11 7z" fill="currentColor" /></svg></span>}
            </div>
          );
        })}
      </div>

      <div className="reels-dots" role="tablist" aria-label="Choose a reel">
        {REELS.map((_, i) => (
          <button key={i} role="tab" aria-selected={i === a} className={i === a ? "on" : ""} onClick={() => setA(i)} aria-label={`Reel ${i + 1}`} />
        ))}
      </div>
    </section>
  );
}
