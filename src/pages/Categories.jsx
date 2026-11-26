import { useRef } from "react";
import { MENU, CAT, inr, countIn, fromPrice } from "../data/store";
import { colHref } from "../lib/router";
import { useRaf, passOf, finePointer, reduced } from "../lib/motion";
import { Pill, Arrow } from "../components/Layout";
import Count from "../components/Count";

function Tile({ h, i }) {
  const ref = useRef();
  const move = (e) => {
    if (!finePointer || reduced) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    ref.current.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  return (
    <a ref={ref} href={colHref(h)} className="ctile" style={{ "--i": i }} onPointerMove={move} data-reveal>
      <span className="ctile-img"><img src={CAT[h].img} alt="" loading="lazy" /></span>
      <span className="ctile-glow" />
      <span className="ctile-body">
        <span className="ctile-t">{CAT[h].t}</span>
        <span className="ctile-d">{CAT[h].d}</span>
        <span className="ctile-meta">{countIn(h)} products · from {inr(fromPrice(h))}<i><Arrow /></i></span>
      </span>
    </a>
  );
}

function Group({ g, n }) {
  const band = useRef();
  const img = useRef();
  useRaf(() => {
    if (!band.current) return;
    const p = passOf(band.current);
    img.current.style.transform = `translate3d(0, ${(p - 0.5) * -80}px, 0) scale(1.15)`;
  });
  return (
    <section className="cgroup" id={"g-" + g.h}>
      <div className="wrap">
        <div className="cband" ref={band}>
          <img ref={img} src={CAT[g.h].img} alt="" />
          <span className="cband-shade" />
          <div className="cband-txt">
            <h2 className="mega-type light">{CAT[g.h].t}</h2>
            <p>{CAT[g.h].d}</p>
          </div>
          <div className="cband-side">
            <Count to={countIn(g.h)} /><span>products</span>
            <Pill href={colHref(g.h)} tone="white">Shop all</Pill>
          </div>
        </div>
        <div className={"cgrid" + (g.kids.length % 4 !== 0 ? " c3" : "")}>
          {g.kids.map((k, i) => <Tile key={k} h={k} i={i % 4} />)}
        </div>
      </div>
    </section>
  );
}

export default function Categories() {
  return (
    <div className="cats-page">
      <section className="cp-hero wrap">
        <nav className="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span>/</span><span aria-current="page">All categories</span></nav>
        <h1 className="mega-type">All categories</h1>
        <p className="cp-sub">Every LP support, wrap and recovery aid, sorted the way you shop: by body part, by sport, by recovery need or by series.</p>
        <div className="cp-jump">
          {MENU.map((g) => (
            <a key={g.h} href={"#g-" + g.h} onClick={(e) => { e.preventDefault(); document.getElementById("g-" + g.h).scrollIntoView({ behavior: "smooth" }); }}>
              <img src={CAT[g.h].img} alt="" />
              <span><b>{CAT[g.h].t}</b><small>{g.kids.length} categories · {countIn(g.h)} products</small></span>
            </a>
          ))}
        </div>
      </section>
      {MENU.map((g, i) => <Group key={g.h} g={g} n={i + 1} />)}
    </div>
  );
}
