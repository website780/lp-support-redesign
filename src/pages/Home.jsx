import { useEffect, useRef, useState } from "react";
import { CAT, MENU, ZONES, PRODUCTS, ACTIVITY_TILES, inr, productsIn, fromPrice, countIn } from "../data/store";
import { POSTS } from "../data/content";
import { useRaf, progressOf, passOf, range, ease, lerp, pointer, reduced, finePointer } from "../lib/motion";
import { productHref, colHref, postHref } from "../lib/router";
import ProductCard from "../components/ProductCard";
import { useShop } from "../lib/shop";
import { Pill, Arrow } from "../components/Layout";
import PainMap from "../components/PainMap";
import Make from "../components/Make";
import Reels from "../components/Reels";
import Count from "../components/Count";
import Ticker from "../components/Ticker";

/* ============ HERO: full-screen banners that wipe in as you scroll, each with a "Shop the look" panel ============ */
const SLIDES = [
  { img: "img/stock/sport-athletics.jpg", tag: "Sport protection", h1: ["Built for", "match day"], sub: "Braces and sleeves for 16 sports, from cricket to kabaddi.", cta: "Shop sport protection", href: "sport-protection",
    look: ["knee-brace-2-0-171xt", "ankle-support-1-0-110xt", "calf-compression-sleeve-270z"] },
  { img: "img/stock/hero-gym.jpg", tag: "Physio-aids & recovery", h1: ["Train hard.", "Recover smart."], sub: "Wraps, bands, ice and compression for the hours between sessions.", cta: "Shop physio-aids", href: "sports-physio-aids",
    look: ["ice-bag-with-wrap-785", "lp-band-blue-844", "max-wrap-for-calf-hamstring-knee-thigh-691"] },
  { img: "img/stock/hero-walk2.jpg", tag: "Body protection", h1: ["Comfort for", "every day"], sub: "Orthopaedic support for knees, backs and ankles that keeps you walking.", cta: "Shop body protection", href: "body-protection",
    look: ["hinged-knee-stabilizer-710", "sacro-lumbar-support-902", "cervical-collar-906"] },
];
function Look({ s, i, panelRef, cardRefs }) {
  return (
    <div className="look wrap" ref={panelRef} style={{ opacity: 0, visibility: "hidden" }}>
      <div className="look-panel">
        <div className="look-head">
          <span className="look-dot" aria-hidden="true" />
          <b>Shop the look</b>
          <span className="look-n">{s.look.length} picks</span>
          <a href={colHref(s.href)} className="look-all">View all <Arrow /></a>
        </div>
        <div className="look-row">
          {s.look.map((h, j) => {
            const p = PRODUCTS[h];
            if (!p) return null;
            const off = p.compare > p.price ? Math.round((1 - p.price / p.compare) * 100) : 0;
            return (
              <a key={h} href={productHref(h)} className="look-card" ref={(el) => (cardRefs.current[i * 3 + j] = el)}>
                <span className="lc-img">
                  <img src={p.imgs[0]} alt="" />
                  {off > 0 && <em>−{off}%</em>}
                </span>
                <span className="lc-body">
                  <span className="lc-code">{p.code}</span>
                  <span className="lc-name">{p.name}</span>
                  <span className="lc-row">
                    <b>{inr(p.price)}</b>
                    {off > 0 && <s>{inr(p.compare)}</s>}
                    <i><Arrow /></i>
                  </span>
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
function Hero() {
  const sec = useRef();
  const slides = useRef([]);
  const imgs = useRef([]);
  const caps = useRef([]);
  const bars = useRef([]);
  const looks = useRef([]);
  const lcards = useRef([]);
  const m = useRef({ x: 0, y: 0 });
  const t0 = useRef(0);
  // the banner starts at the very top of the page, under the offer strip and header, so the
  // whole photo (and its bottom row) fits the first screen
  useEffect(() => {
    const fit = () => {
      if (!sec.current) return;
      const h = (document.querySelector(".announce")?.offsetHeight || 0) + (document.querySelector(".hdr")?.offsetHeight || 0);
      sec.current.style.marginTop = -h + "px";
    };
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);
  useRaf(() => {
    if (!sec.current) return;
    if (!t0.current) t0.current = performance.now();
    // the first banner settles in on load (photo eases out of a slight zoom, text and cards deal in)
    const intro = reduced ? 1 : ease(Math.min(1, (performance.now() - t0.current) / 1100));
    const p = progressOf(sec.current);
    m.current.x = lerp(m.current.x, reduced ? 0 : pointer.x, 0.06);
    m.current.y = lerp(m.current.y, reduced ? 0 : pointer.y, 0.06);
    // banner wipes as you scroll
    const w = [1, ease(range(p, 0.28, 0.42)), ease(range(p, 0.62, 0.76))];
    slides.current.forEach((s, i) => {
      if (!s) return;
      if (i > 0) s.style.clipPath = `inset(${(1 - w[i]) * 100}% 0 0 0)`;
      const base = i === 0 ? 1.1 - intro * 0.1 : 1.25 - w[i] * 0.25;
      imgs.current[i].style.transform = `scale(${base}) translate3d(${m.current.x * -12}px, ${m.current.y * 8}px, 0)`;
    });
    const cv = [intro * (1 - range(p, 0.2, 0.27)), range(p, 0.38, 0.45) * (1 - range(p, 0.55, 0.61)), range(p, 0.72, 0.79)];
    caps.current.forEach((c, i) => {
      if (!c) return;
      c.style.opacity = cv[i];
      c.style.transform = `translate3d(0, ${(1 - cv[i]) * 40}px, 0)`;
      c.style.visibility = cv[i] < 0.01 ? "hidden" : "";
    });
    const seg = [range(p, 0, 0.34), range(p, 0.34, 0.68), range(p, 0.68, 1)];
    bars.current.forEach((b, i) => b && (b.style.transform = `scaleX(${seg[i]})`));
    // "Shop the look" panels: panel fades with its banner, cards deal in one by one
    looks.current.forEach((el, i) => {
      if (!el) return;
      const v = cv[i];
      el.style.opacity = Math.min(1, v * 1.6);
      el.style.visibility = v < 0.01 ? "hidden" : "";
      el.style.transform = `translate3d(${m.current.x * -8}px, ${m.current.y * 5}px, 0)`;
      for (let j = 0; j < 3; j++) {
        const c = lcards.current[i * 3 + j];
        if (!c) continue;
        const k = ease(Math.min(1, Math.max(0, (v - j * 0.18) / 0.5)));
        c.style.opacity = k;
        c.style.transform = `translate3d(0, ${(1 - k) * 50}px, 0) rotate(${(1 - k) * (j - 1) * 5}deg)`;
      }
    });
  });
  return (
    <section className="hero" ref={sec} aria-label="LP Support: orthopaedic supports and sports protection">
      <div className="hero-sticky">
        <div className="hero-scene">
          {SLIDES.map((s, i) => (
            <div key={i} className="hero-slide" ref={(el) => (slides.current[i] = el)} style={i ? { clipPath: "inset(100% 0 0 0)" } : null}>
              <img ref={(el) => (imgs.current[i] = el)} src={s.img} alt="" />
              <div className="hero-shade" />
            </div>
          ))}
          {SLIDES.map((s, i) => (
            <div key={i} className="hero-cap wrap" ref={(el) => (caps.current[i] = el)} style={{ opacity: 0, visibility: "hidden" }}>
              <div>
                <p className="hero-cap-tag">{s.tag}</p>
                {i === 0 ? <h1 className="mega-type light">{s.h1[0]}<br />{s.h1[1]}</h1> : <h2 className="mega-type light">{s.h1[0]}<br />{s.h1[1]}</h2>}
              </div>
              <div className="hero-cap-side">
                <p>{s.sub}</p>
                <Pill href={colHref(s.href)}>{s.cta}</Pill>
              </div>
            </div>
          ))}
          {SLIDES.map((s, i) => (
            <Look key={i} s={s} i={i} panelRef={(el) => (looks.current[i] = el)} cardRefs={lcards} />
          ))}
          <div className="hero-bars wrap" aria-hidden="true">
            {SLIDES.map((s, i) => (
              <div key={i}><span>{s.tag}</span><i><b ref={(el) => (bars.current[i] = el)} /></i></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============ OUR PRODUCT CATEGORIES (bento with stock photos) ============ */
const BENTO = ["knee", "back-spine", "ankle", "wrist", "elbow", "neck-shoulder", "thigh-shin", "footcare-insoles", "waist"];
function TiltCard({ href, className, children, style }) {
  const ref = useRef();
  const move = (e) => {
    if (!finePointer || reduced) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.setProperty("--rx", `${-y * 6}deg`);
    ref.current.style.setProperty("--ry", `${x * 8}deg`);
    ref.current.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    ref.current.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  };
  const leave = () => { ref.current.style.setProperty("--rx", "0deg"); ref.current.style.setProperty("--ry", "0deg"); };
  return <a ref={ref} href={href} className={className} style={style} onPointerMove={move} onPointerLeave={leave}>{children}</a>;
}
function Categories() {
  return (
    <section className="cats" id="categories">
      <div className="wrap">
        <div className="sec-top">
          <div>
            <p className="eyebrow">Our product categories</p>
            <h2 className="title-xl">Find the right<br />support</h2>
          </div>
          <Pill href="#/categories" tone="navy">View all categories</Pill>
        </div>
        <div className="bento">
          {BENTO.map((h, i) => (
            <TiltCard key={h} href={colHref(h)} className={"bento-tile b" + i} style={{ "--i": i }}>
              <img src={CAT[h].img} alt="" loading="lazy" />
              <span className="bt-shade" />
              <span className="bt-shine" />
              <span className="bt-count">{countIn(h)} products</span>
              <span className="bt-info">
                <span className="bt-t">{CAT[h].t}</span>
                <span className="bt-d">{CAT[h].d}</span>
                <span className="bt-from">From {inr(fromPrice(h))} <i><Arrow /></i></span>
              </span>
            </TiltCard>
          ))}
          <a href="#/categories" className="bento-tile bento-all">
            <span className="ba-n">40+</span>
            <span className="ba-t">Categories across body, sport, recovery and LP Technology</span>
            <span className="ba-go">All categories <Arrow /></span>
          </a>
        </div>
      </div>
    </section>
  );
}

/* ============ STATEMENT ============ */
const STATEMENT = "For more than 30 years LP has built supports in its own Motion Lab, so cricketers, runners and everyday movers can keep doing what they love.";
function Statement() {
  const ref = useRef();
  const words = useRef([]);
  useRaf(() => {
    if (!ref.current) return;
    const p = range(passOf(ref.current), 0.2, 0.6);
    const n = words.current.length;
    words.current.forEach((w, i) => w && (w.style.opacity = 0.18 + 0.82 * range(p * n - i, 0, 1)));
  });
  return (
    <section className="statement" ref={ref}>
      <div className="wrap stmt-in">
        <p className="stmt-tag">Why LP Support</p>
        <p className="stmt mega-type light">
          {STATEMENT.split(" ").map((w, i) => <span key={i} ref={(el) => (words.current[i] = el)}>{w} </span>)}
        </p>
        <Pill href="#/about" tone="white">About LP Support</Pill>
      </div>
    </section>
  );
}

/* ============ LATEST ============ */
const TABS = [["best-seller", "Best sellers"], ["knee", "Knee"], ["back-spine", "Back"], ["ankle", "Ankle"], ["sports-physio-aids", "Recovery"], ["lp-technology", "LP Technology"]];
// on the home grid, lead the best sellers with Knee Brace 1.0 instead of the knee cap support
// whose long name wraps to three lines (the full list and its count stay the same)
const LEAD = { "best-seller": ["knee-brace-1-0-170xt", "knee-support-641-black"] };
function Latest({ onAdd }) {
  const [t, setT] = useState("best-seller");
  const list = productsIn(t);
  const [lead, demote] = LEAD[t] || [];
  const shown = lead ? [PRODUCTS[lead], ...list.filter((p) => p.h !== lead && p.h !== demote)] : list;
  return (
    <section className="latest">
      <div className="wrap">
        <div className="sec-top">
          <div>
            <p className="eyebrow">Shop our most popular solutions</p>
            <h2 className="title-xl">Latest & best sellers</h2>
          </div>
          <div className="tabs" role="tablist" aria-label="Product filter">
            {TABS.map(([id, l]) => (
              <button key={id} role="tab" aria-selected={t === id} className={t === id ? "on" : ""} onClick={() => setT(id)}>{l}</button>
            ))}
          </div>
        </div>
        <div className="grid" key={t}>
          {shown.slice(0, 8).map((p, i) => <ProductCard key={p.h} p={p} onAdd={onAdd} style={{ "--i": i }} />)}
        </div>
        <div className="center">
          <Pill href={colHref(t)} tone="navy">View all {list.length} products</Pill>
        </div>
      </div>
    </section>
  );
}

/* ============ SHOP BY ACTIVITY ============ */
function Activities() {
  const { openFinder } = useShop();
  // the sports that don't have a big photo tile get compact cards underneath
  const rest = MENU[1].kids.filter((h) => !ACTIVITY_TILES.includes(h));
  return (
    <section className="acts">
      <div className="wrap">
        <div className="sec-top">
          <div>
            <p className="eyebrow">Shop based on activity</p>
            <h2 className="title-xl">Support for<br />every movement</h2>
          </div>
          <Pill href={colHref("sport-protection")} tone="navy">All sport protection</Pill>
        </div>
        <div className="acts-grid">
          {ACTIVITY_TILES.map((h, i) => (
            <a key={h} href={colHref(h)} className={"act a" + i}>
              <img src={CAT[h].img} alt="" loading="lazy" />
              <span className="act-shade" />
              <span className="act-info">
                <span className="act-t">{CAT[h].t}</span>
                <span className="act-n">{countIn(h)} products <Arrow /></span>
              </span>
            </a>
          ))}
        </div>
        <div className="more-sports">
          <div className="ms-head">
            <p className="ms-t">More sports</p>
            <span className="ms-line" />
            <span className="ms-n">{rest.length} more</span>
          </div>
          <div className="ms-grid">
            {rest.map((h, i) => (
              <a key={h} href={colHref(h)} className="ms-card" data-reveal style={{ "--i": i % 5 }}>
                <span className="ms-img"><img src={CAT[h].img} alt="" loading="lazy" /></span>
                <span className="ms-txt"><b>{CAT[h].t}</b><small>{countIn(h)} product{countIn(h) === 1 ? "" : "s"}</small></span>
                <span className="ms-go"><Arrow /></span>
              </a>
            ))}
          </div>
        </div>
        <div className="finder-bar">
          <span className="pf-i" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="1" fill="currentColor" /></svg></span>
          <p><b>Not sure which one to pick?</b> Answer three quick questions and we'll match the right support to you.</p>
          <Pill tone="white" onClick={() => openFinder()}>Find my support</Pill>
        </div>
      </div>
    </section>
  );
}

/* ============ VALUES ============ */
function Values() {
  const V = [["Compression", "Graded pressure that warms and steadies."], ["Stability", "Structure where the joint needs it."], ["Recovery", "Ice, wraps and bands between sessions."], ["Comfort", "Breathable materials you forget you're wearing."]];
  return (
    <section className="values">
      <div className="wrap">
        <div className="nums">
          {[["", 30, "+", "Years of research"], ["No.", 1, "", "Bracing brand in the UK"], ["Top ", 5, "", "In sports protection, USA"], ["", Math.floor(Object.keys(PRODUCTS).length / 10) * 10, "+", "Supports in the range"]].map(([pre, n, suf, l], i) => (
            <div key={l} data-reveal style={{ "--i": i }}><Count className="mega-type" prefix={pre} to={n} suffix={suf} dur={n < 10 ? 900 : 1600} /><span>{l}</span></div>
          ))}
        </div>
        <ul className="vals">
          {V.map(([t, d], i) => <li key={t} data-reveal style={{ "--i": i }}><h4>{t}</h4><p>{d}</p></li>)}
        </ul>
      </div>
    </section>
  );
}

/* ============ JOURNAL ============ */
function Journal() {
  return (
    <section className="journal" id="journal">
      <div className="wrap">
        <div className="sec-top">
          <div>
            <p className="eyebrow">From our experts</p>
            <h2 className="title-xl">Advice for a<br />healthier life</h2>
          </div>
          <Pill href="#/blog" tone="navy">All {POSTS.length} articles</Pill>
        </div>
        <div className="posts">
          {POSTS.slice(0, 3).map((p, i) => (
            <a key={p.h} href={postHref(p.h)} className="post" data-reveal style={{ "--i": i }}>
              <span className="post-img">
                <img src={p.img} alt="" loading="lazy" />
              </span>
              <span className="post-tag">{p.kind} · {p.mins} min read</span>
              <h3>{p.t}</h3>
              <span className="post-more">Read more <Arrow /></span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home({ onAdd }) {
  return (
    <>
      <Hero />
      <Categories />
      <PainMap />
      <Latest onAdd={onAdd} />
      <Reels />
      <Ticker />
      <Statement />
      <Activities />
      <Make />
      <Journal />
      <Values />
    </>
  );
}
