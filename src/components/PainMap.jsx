import { useEffect, useRef, useState } from "react";
import { ZONES, productsIn, countIn, fromPrice, inr } from "../data/store";
import { productHref, colHref } from "../lib/router";
import { finePointer, reduced } from "../lib/motion";
import { Pill, Arrow } from "./Layout";

/* ============ LOCATE YOUR PAIN AREA (interactive model) ============ */
const ZOOM = 1.3;

export default function PainMap() {
  const [z, setZ] = useState("knee");
  const [auto, setAuto] = useState(true);
  const [scan, setScan] = useState(0);
  const frame = useRef();
  const img = useRef();
  const sec = useRef();
  const zone = ZONES.find((x) => x.id === z);
  const pick = (id, user = true) => { setZ(id); setScan((s) => s + 1); if (user) setAuto(false); };
  useEffect(() => {
    if (!auto || reduced) return;
    const t = setInterval(() => {
      const r = sec.current?.getBoundingClientRect();
      if (!r || r.top > innerHeight || r.bottom < 0) return;
      setZ((cur) => { const i = ZONES.findIndex((x) => x.id === cur); return ZONES[(i + 1) % ZONES.length].id; });
      setScan((s) => s + 1);
    }, 3400);
    return () => clearInterval(t);
  }, [auto]);
  const tilt = (e) => {
    if (!finePointer || reduced) return;
    const r = frame.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    frame.current.style.transform = `perspective(1200px) rotateY(${x * 6}deg) rotateX(${-y * 5}deg)`;
  };
  // up to six tiles: all products if they fit, otherwise five plus a "view all" tile
  const all = productsIn(z);
  const items = all.length > 6 ? all.slice(0, 5) : all;
  const more = all.length - items.length;
  return (
    <section className="pain" ref={sec}>
      <div className="wrap pain-grid">
        <div className="pain-left">
          <p className="eyebrow light">Locate your pain area</p>
          <h2 className="title-xl light">Targeted support, right where you need it</h2>
          <p className="pain-lede">Tap a point on the body or pick an area. We'll show the supports built for it.</p>
          <ul className="pain-list" role="tablist" aria-label="Pain areas">
            {ZONES.map((b, i) => (
              <li key={b.id}>
                <button role="tab" aria-selected={z === b.id} className={z === b.id ? "on" : ""} onPointerEnter={() => pick(b.id)} onFocus={() => pick(b.id)} onClick={() => pick(b.id)}>
                  <span className="pl-t">{b.label}</span>
                  <span className="pl-c">{countIn(b.id)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="pain-stage-wrap" onPointerMove={tilt} onPointerLeave={() => (frame.current.style.transform = "")}>
          <div className="pain-frame" ref={frame}>
            <div className="pain-zoom" style={{ transformOrigin: `${zone.x}% ${zone.y}%` }}>
              <img ref={img} src="img/stock/model-a.jpg" alt="Athlete standing, front view" />
            </div>
            <span className="pain-scan" key={scan} aria-hidden="true" />
            <span className="pain-grid-lines" aria-hidden="true" />
            {ZONES.map((b) => (
              <button
                key={b.id}
                className={"hot" + (z === b.id ? " on" : "")}
                style={{ left: `${zone.x * (1 - ZOOM) + b.x * ZOOM}%`, top: `${zone.y * (1 - ZOOM) + b.y * ZOOM}%` }}
                onPointerEnter={() => pick(b.id)}
                onClick={() => pick(b.id)}
                aria-label={b.label}
              >
                <span className="hot-ring" />
                <span className="hot-dash" />
                <span className="hot-dot" />
                <span className="hot-label">{b.label}</span>
              </button>
            ))}
            <div className="pain-readout">
              <span>Area</span><b>{zone.label}</b>
              <span>Supports</span><b>{countIn(z)}</b>
            </div>
          </div>
        </div>

        <div className="pain-info" key={z}>
          <h3 className="pi-t">{zone.label}</h3>
          <p className="pi-d">{zone.note}</p>
          <p className="pi-from">{countIn(z)} supports · from {inr(fromPrice(z))}</p>
          <div className="pi-cards">
            {items.map((p, i) => (
              <a key={p.h} href={productHref(p.h)} className="pi-card" style={{ "--i": i }}>
                <span className="pi-card-img"><img src={p.imgs[0]} alt="" /></span>
                <b>{p.name}</b>
                <span className="pi-card-p">{inr(p.price)}{p.compare > p.price && <s>{inr(p.compare)}</s>}</span>
              </a>
            ))}
            {more > 0 && (
              <a href={colHref(z)} className="pi-card pi-more" style={{ "--i": items.length }}>
                <span className="pi-more-n">+{more}</span>
                <span>more {zone.label.toLowerCase()} supports</span>
                <i><Arrow /></i>
              </a>
            )}
          </div>
          <Pill href={colHref(z)}>Shop {zone.label.toLowerCase()}</Pill>
          {auto && <p className="pi-auto"><i /> Auto-tour · {finePointer ? "hover" : "tap an area"} to take over</p>}
        </div>
      </div>
    </section>
  );
}
