import { useEffect, useRef, useState } from "react";
import { ALL, MENU, CAT, countIn } from "../data/store";
import { colHref } from "../lib/router";
import { useRaf, passOf, range, clamp, finePointer, reduced } from "../lib/motion";
import { Pill, Arrow } from "../components/Layout";
import Make from "../components/Make";
import { HelpBand } from "./Blog";
import Count from "../components/Count";

/* Copy is the live store's About page (lp-support.in/pages/about-us), lightly tidied. */
const CHAPTERS = [
  {
    k: "Leaders in sports medicine",
    img: "img/stock/hero-sprint.jpg",
    t: "For more than 30 years, LP has been the most widely used and recommended brand of braces in more than 80 countries. LP is recognised as the industry leader in both sports medicine and orthopaedic braces and supports.",
  },
  {
    k: "Built for prevention and performance",
    img: "img/stock/make-design.jpg",
    t: "LP's goal is to design, manufacture and market technically advanced products for injury prevention, injury treatment and performance enhancement. Extensive research, innovative design and a passion for complete protection led to LP's own Coolprene material, and stories from the athletes who wear it keep us building better supports.",
  },
  {
    k: "Medicine meets the field",
    img: "img/stock/make-test.jpg",
    t: "LP's R&D team of physical therapists, medical consultants and professional athletes combine medical research with input from the field. They brainstorm, design, test and analyse new products and materials until the support is durable, high-performing and right for the person wearing it.",
  },
];
const TEAM = [
  ["Physical therapists", "Bring the movement science behind every brace.", "img/stock/phy-wrap.jpg"],
  ["Medical consultants", "Check each design against real clinical needs.", "img/stock/make-research.jpg"],
  ["Professional athletes", "Test it where it counts: in training and on match day.", "img/stock/sport-cricket.jpg"],
];
const STORY_MS = 7000;

/* "Our story": a single card. The photo changes with the chapter; chapters advance on their own
   while the card is on screen (paused while hovered) and stop auto-advancing once a visitor picks one. */
function Story() {
  const [ch, setCh] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hover, setHover] = useState(false);
  const [seen, setSeen] = useState(false);
  const sec = useRef();
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    io.observe(sec.current);
    return () => io.disconnect();
  }, []);
  const running = auto && !hover && seen && !reduced;
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setCh((c) => (c + 1) % CHAPTERS.length), STORY_MS);
    return () => clearTimeout(t);
  }, [running, ch]);
  const pick = (i) => { setCh(i); setAuto(false); };

  return (
    <section className="ab-story" ref={sec}>
      <div className="wrap">
        <div className="sec-top">
          <div><p className="eyebrow">Our story</p><h2 className="title-xl">More than 30 years of protection</h2></div>
          <p className="ab-story-lede">How LP became the most recommended brace brand in more than 80 countries.</p>
        </div>
        <div className="sty" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
          <div className="sty-media">
            {CHAPTERS.map((c, i) => <img key={c.k} src={c.img} alt="" className={i === ch ? "on" : ""} loading="lazy" />)}
            <span className="sty-shade" />
          </div>
          <ol className="sty-list">
            {CHAPTERS.map((c, i) => (
              <li key={c.k} className={i === ch ? "on" : ""}>
                <button onClick={() => pick(i)} aria-expanded={i === ch}>
                  <span className="sty-t">{c.k}</span>
                  <i aria-hidden="true" />
                </button>
                <div className="sty-body"><div><p>{c.t}</p></div></div>
                {i === ch && <span className={"sty-prog" + (running ? " run" : "")} style={{ "--ms": STORY_MS + "ms" }} aria-hidden="true" />}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

const MISSION = "Professional protection and care, designed to meet the challenges of sport and everyday movement.";

export default function About() {
  const hero = useRef();
  const heroImg = useRef();
  const heroTxt = useRef();
  const mission = useRef();
  const words = useRef([]);

  useRaf(() => {
    if (hero.current) {
      const p = clamp(scrollY / (hero.current.offsetHeight * 0.9));
      // the photo starts as an inset rounded card and opens to full width; the inset stays
      // smaller than the page gutter so the white headline never sits off the photo
      heroImg.current.parentNode.style.clipPath = innerWidth > 900 ? `inset(0 ${14 * (1 - p)}px round 0 0 ${32 * (1 - p)}px ${32 * (1 - p)}px)` : "";
      heroImg.current.style.transform = `translate3d(0, ${p * 80}px, 0) scale(${1.08 + p * 0.06})`;
      heroTxt.current.style.transform = `translate3d(0, ${p * -60}px, 0)`;
    }
    if (mission.current) {
      const p = range(passOf(mission.current), 0.22, 0.62);
      const n = words.current.length;
      words.current.forEach((w, i) => w && (w.style.opacity = 0.16 + 0.84 * range(p * n - i, 0, 1)));
    }
  });

  const tilt = (e) => {
    if (!finePointer || reduced) return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    el.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -8}deg`);
    el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
  };
  const untilt = (e) => { e.currentTarget.style.setProperty("--rx", "0deg"); e.currentTarget.style.setProperty("--ry", "0deg"); };

  return (
    <div className="ab">
      <section className="ab-hero" ref={hero}>
        <div className="ab-hero-media"><img ref={heroImg} src="img/stock/hero-gym2.jpg" alt="" /><span className="ab-hero-shade" /></div>
        <div className="wrap ab-hero-in" ref={heroTxt}>
          <nav className="crumbs light" aria-label="Breadcrumb"><a href="#/">Home</a><span>/</span><span>About LP</span></nav>
          <h1 className="mega-type light"><span>About</span><span>LP Support</span></h1>
          <div className="ab-hero-row">
            <p>The most widely used and recommended brand of braces in more than 80 countries, now in India.</p>
            <span className="ab-scroll" aria-hidden="true"><i /> Scroll</span>
          </div>
        </div>
      </section>

      <section className="ab-stats">
        <div className="wrap ab-stats-in">
          <div data-reveal style={{ "--i": 0 }}><Count to={30} suffix="+" /><span>Years making braces</span></div>
          <div data-reveal style={{ "--i": 1 }}><Count to={80} suffix="+" /><span>Countries trust LP</span></div>
          <div data-reveal style={{ "--i": 2 }}><Count to={Math.floor(ALL.length / 10) * 10} suffix="+" /><span>Supports in India</span></div>
          <div data-reveal style={{ "--i": 3 }}><b>CE · TÜV · FDA</b><span>Certified quality</span></div>
        </div>
      </section>

      <section className="ab-mission" ref={mission}>
        <div className="wrap">
          <p className="stmt-tag">Our promise</p>
          <p className="ab-mission-t">
            {MISSION.split(" ").map((w, i) => <span key={i} ref={(el) => (words.current[i] = el)}>{w} </span>)}
          </p>
        </div>
      </section>

      <Story />

      <section className="ab-team">
        <div className="wrap">
          <div className="sec-top">
            <div><p className="eyebrow">Who's behind it</p><h2 className="title-xl">Three experts in every brace</h2></div>
            <p className="ab-team-side">LP's R&D brings together the people who understand injury from every side.</p>
          </div>
          <div className="ab-team-grid">
            {TEAM.map(([t, d, img], i) => (
              <div key={t} className="ab-card" onPointerMove={tilt} onPointerLeave={untilt} data-reveal style={{ "--i": i }}>
                <div className="ab-card-tilt">
                  <img src={img} alt="" loading="lazy" />
                  <span className="ab-card-shade" />
                  <div className="ab-card-in"><h3>{t}</h3><p>{d}</p></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Make />

      <section className="ab-why">
        <div className="wrap ab-why-grid">
          <div className="ab-seal" aria-hidden="true">
            <svg viewBox="0 0 200 200">
              <defs><path id="sealPath" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
              <text><textPath href="#sealPath" textLength="486" lengthAdjust="spacing">CERTIFIED QUALITY · CE · TÜV · FDA · LP SUPPORT ·</textPath></text>
            </svg>
            <img src="img/lp-logo.png" alt="" />
          </div>
          <div>
            <p className="eyebrow">Why choose LP</p>
            <h2 className="title-xl">The most trusted name in protection</h2>
            <p className="ab-why-t">All LP products are designed to give you professional protection and care for the challenges of sport. Through careful research, detailed analysis, critical manufacturing procedures and complete product information, LP aims to be the most trustworthy provider of orthopaedic medical devices and sports medical products.</p>
            <ul className="ab-certs">
              {[["CE", "European conformity"], ["TÜV", "Independent testing"], ["FDA", "US registration"]].map(([c, d]) => (
                <li key={c}><b>{c}</b><span>{d}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="ab-ranges">
        <div className="wrap">
          <div className="sec-top">
            <div><p className="eyebrow">The range</p><h2 className="title-xl">Four ranges, one standard</h2></div>
            <Pill href="#/categories" tone="navy">All categories</Pill>
          </div>
          <div className="ab-ranges-grid">
            {MENU.map((g, i) => (
              <a key={g.h} href={colHref(g.h)} className="ab-range" data-reveal style={{ "--i": i }}>
                <img src={CAT[g.h].img} alt="" loading="lazy" />
                <span className="ab-range-shade" />
                <span className="ab-range-in">
                  <span className="ab-range-c">{countIn(g.h)} products</span>
                  <span className="ab-range-t">{CAT[g.h].t}</span>
                  <span className="ab-range-go"><Arrow /></span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <HelpBand />
    </div>
  );
}
