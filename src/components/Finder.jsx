import { useEffect, useMemo, useRef, useState } from "react";
import { ZONES, CAT, productsIn, countIn, inr } from "../data/store";
import { productHref, colHref } from "../lib/router";
import { useShop } from "../lib/shop";
import { Pill, Arrow } from "./Layout";

/*
  "Find my support": three quick taps (where it hurts → what you do → how much support)
  and it recommends up to three products from that area, ranked by activity fit,
  support level and stock.
*/
const S = (n) => `img/stock/${n}.jpg`;
const ACTS = [
  { id: "run", t: "Running & walking", d: "Runs, walks, treks", img: S("sport-running"), cols: ["walking-running-jogging", "athletics", "hiking"] },
  { id: "gym", t: "Gym & training", d: "Lifting, HIIT, cycling", img: S("sport-gym"), cols: ["gym-power-training", "aerobics", "cycling"] },
  { id: "sport", t: "Court & field sports", d: "Cricket, badminton, football…", img: S("sport-cricket"), cols: ["cricket", "badminton", "football", "basketball", "tennis", "volleyball", "hockey", "pickleball", "kabaddi", "golf"] },
  { id: "daily", t: "Everyday & work", d: "Desk, standing, chores", img: S("hero-walk2"), cols: [] },
  { id: "recover", t: "Recovering from injury", d: "Sprains, strains, after a knock", img: S("phy-cold2"), cols: ["sports-physio-aids", "lp-compression-cold-therapy-units", "lp-cold-and-hot-therapy"] },
];
const LEVELS = [
  { n: 1, t: "Light", k: "Compression & comfort", d: "Mild aches, all-day wear, warm-up and recovery." },
  { n: 2, t: "Medium", k: "Firm, adjustable support", d: "Sprains and weak joints. Straps let you set the fit." },
  { n: 3, t: "Maximum", k: "Stability & protection", d: "Unstable joints or after an injury. Hinges, stays or splints." },
];

// rough support level from the product name/tags
export function supportLevel(p) {
  const t = `${p.name} ${p.tags.join(" ")}`.toLowerCase();
  if (/hinged|stabili[sz]|splint|rigid|acl|defender|v-guard|clavic|immobili|with stays|collar|sling|tracking|brace 2\.0/.test(t)) return 3;
  if (/sleeve|compression|elastic|sock|insole|tape|band|ice|cold|coolprene|knitted|knee cap|1\.0/.test(t)) return 1;
  return 2;
}

// words that tie a product to one body area (store tags sometimes list a product under several areas)
const AREA_WORDS = {
  knee: /knee|patella/, ankle: /ankle|achilles/, wrist: /wrist|thumb|finger|hand|grip/, elbow: /elbow/,
  "back-spine": /back|lumbar|sacro|spine|posture/, waist: /waist|abdominal|belt|trimmer/, "thigh-shin": /thigh|calf|shin|hamstring|leg/,
  "neck-shoulder": /neck|shoulder|cervical|clavic/, "footcare-insoles": /foot|heel|insole|arch|bunion|toe|hallux|sock/,
};
const fits = (p, area) => {
  const n = p.name.toLowerCase();
  if (AREA_WORDS[area]?.test(n)) return 1;
  return Object.entries(AREA_WORDS).some(([k, re]) => k !== area && re.test(n)) ? -1 : 0;
};

function pick(area, act, want) {
  const a = ACTS.find((x) => x.id === act);
  const list = productsIn(area);
  return list
    .map((p, i) => {
      const lv = supportLevel(p);
      const actHit = a.cols.length > 0 && p.cols.some((c) => a.cols.includes(c));
      let s = 4 - Math.abs(lv - want) * 2.2 + fits(p, area) * 5;
      if (actHit) s += 4;
      if (p.available) s += 3;
      if (p.cols.includes("best-seller")) s += 1;
      return { p, s: s - i * 0.001, lv, actHit };
    })
    .sort((x, y) => y.s - x.s)
    .slice(0, 3);
}

export default function Finder({ state, onClose }) {
  const shop = useShop();
  const open = !!state;
  const [step, setStep] = useState(0);
  const [area, setArea] = useState(null);
  const [act, setAct] = useState(null);
  const [lvl, setLvl] = useState(null);
  const imgs = useRef([]);

  useEffect(() => {
    if (!open) return;
    setArea(state.area || null); setAct(null); setLvl(null); setStep(state.area ? 1 : 0);
  }, [open, state]);
  useEffect(() => {
    const k = (e) => open && e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [open, onClose]);

  const results = useMemo(() => (area && act && lvl ? pick(area, act, lvl) : []), [area, act, lvl]);
  const zone = ZONES.find((z) => z.id === area);
  const go = (n) => setStep(n);
  const titles = ["Where does it hurt?", "What are you doing when it hurts?", "How much support do you want?", "Your best matches"];

  return (
    <div className={"fd" + (open ? " open" : "")} aria-hidden={!open}>
      <div className="fd-scrim" onClick={onClose} />
      <div className="fd-panel" role="dialog" aria-label="Find my support" data-lenis-prevent>
        <div className="fd-head">
          <div>
            <p className="eyebrow">Find my support · {step < 3 ? `Step ${step + 1} of 3` : "Done"}</p>
            <h2 className="fd-title" key={step}>{titles[step]}</h2>
          </div>
          <button className="drawer-x" onClick={onClose} aria-label="Close finder">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </div>
        <div className="fd-bar" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className={i < step || step === 3 ? "done" : i === step ? "on" : ""} />)}</div>
        {(area || act || lvl) && (
          <div className="fd-picked">
            {zone && <button onClick={() => go(0)}>{zone.label} <span>Change</span></button>}
            {act && <button onClick={() => go(1)}>{ACTS.find((a) => a.id === act).t} <span>Change</span></button>}
            {lvl && <button onClick={() => go(2)}>{LEVELS[lvl - 1].t} support <span>Change</span></button>}
          </div>
        )}

        <div className="fd-body" key={step}>
          {step === 0 && (
            <div className="fd-grid areas">
              {ZONES.map((z, i) => (
                <button key={z.id} className={"fd-opt" + (area === z.id ? " on" : "")} style={{ "--i": i }} onClick={() => { setArea(z.id); go(1); }}>
                  <span className="fd-img"><img src={CAT[z.id].img} alt="" loading="lazy" /></span>
                  <b>{z.label}</b><small>{countIn(z.id)} supports</small>
                </button>
              ))}
            </div>
          )}
          {step === 1 && (
            <div className="fd-acts">
              {ACTS.map((a, i) => (
                <button key={a.id} className={"fd-act" + (act === a.id ? " on" : "")} style={{ "--i": i }} onClick={() => { setAct(a.id); go(2); }}>
                  <img src={a.img} alt="" loading="lazy" />
                  <span className="fd-act-t"><b>{a.t}</b><small>{a.d}</small></span>
                  <i className="fd-act-go" aria-hidden="true"><Arrow /></i>
                </button>
              ))}
            </div>
          )}
          {step === 2 && (
            <div className="fd-grid levels">
              {LEVELS.map((l, i) => (
                <button key={l.n} className={"fd-lvl" + (lvl === l.n ? " on" : "")} style={{ "--i": i }} onClick={() => { setLvl(l.n); go(3); }}>
                  <span className="fd-meter" aria-hidden="true">{[1, 2, 3].map((m) => <i key={m} className={m <= l.n ? "f" : ""} />)}</span>
                  <b>{l.t}</b><em>{l.k}</em><small>{l.d}</small>
                </button>
              ))}
            </div>
          )}
          {step === 3 && (
            <div className="fd-res">
              {results.length === 0 ? <p className="muted">No supports found for that area yet.</p> : (
                <div className="fd-cards">
                  {results.map(({ p, lv, actHit }, i) => {
                    return (
                      <div key={p.h} className="fd-card" style={{ "--i": i }}>
                        {i === 0 && <span className="fd-best">Best match</span>}
                        <a href={productHref(p.h)} onClick={onClose} className="fd-cimg"><img ref={(el) => (imgs.current[i] = el)} src={p.imgs[0]} alt="" /></a>
                        <div className="fd-why">
                          <span>{zone?.label}</span>
                          {actHit && <span>{ACTS.find((a) => a.id === act).t}</span>}
                          {lv === lvl && <span>{LEVELS[lvl - 1].t} support</span>}
                        </div>
                        <a href={productHref(p.h)} onClick={onClose} className="fd-name">{p.name}</a>
                        <span className="fd-price">{inr(p.price)}{p.compare > p.price && <s>{inr(p.compare)}</s>}</span>
                        <div className="fd-actions">
                          {!p.available ? <button className="fd-add" disabled>Sold out</button>
                            : p.sizes.length > 1 ? <a href={productHref(p.h)} onClick={onClose} className="fd-add">Choose options</a>
                            : <button className="fd-add" onClick={() => shop.add(p.h, p.sizes[0]?.v || null, imgs.current[i])}>Add to cart</button>}
                          <a href={productHref(p.h)} onClick={onClose} className="fd-view" aria-label={`View ${p.name}`}><Arrow /></a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="fd-foot">
                <Pill href={colHref(area)} tone="navy" onClick={onClose}>See all {countIn(area)} {zone?.label.toLowerCase()} supports</Pill>
                <button className="fd-again" onClick={() => { setArea(null); setAct(null); setLvl(null); go(0); }}>Start over</button>
              </div>
            </div>
          )}
        </div>
        {step > 0 && step < 3 && <button className="fd-back" onClick={() => go(step - 1)}>← Back</button>}
      </div>
    </div>
  );
}
