import { createContext, useContext, useEffect, useRef, useState } from "react";
import { PRODUCTS, CAT, parentOf, productsIn, checkoutUrl, inr,CHIPS_SUPPORT, TRUST_SUPPORT, TRUST_AIDS, FAQS, DELIVERY } from "../data/store";
import { productHref, colHref, scrollToEl } from "../lib/router";
import ProductCard from "../components/ProductCard";
import { Pill, Arrow } from "../components/Layout";
import Icon from "../components/Icons";
import { Heart } from "../components/ProductCard";

/* Accordions inside an AccGroup work as a set: opening one closes the one that was open. */
const AccCtx = createContext(null);
function AccGroup({ initial = null, children }) {
  const [openId, setOpenId] = useState(initial);
  return <AccCtx.Provider value={{ openId, setOpenId }}><div className="accs">{children}</div></AccCtx.Provider>;
}

function Acc({ title, children, open: o = false, icon }) {
  const g = useContext(AccCtx);
  const ref = useRef();
  const [local, setLocal] = useState(o);
  const open = g ? g.openId === title : local;
  const toggle = () => {
    if (g) g.setOpenId(open ? null : title);
    else setLocal(!open);
    // when the section above closes, keep the one just opened in view
    if (!open) setTimeout(() => { const r = ref.current?.getBoundingClientRect(); if (r && (r.top < 90 || r.top > innerHeight - 80)) scrollToEl(ref.current, 110); }, 520);
  };
  return (
    <div className={"acc" + (open ? " open" : "")} ref={ref}>
      <button onClick={toggle} aria-expanded={open}>
        <span>{icon && <Icon n={icon} size={18} />}{title}</span><i aria-hidden="true" />
      </button>
      <div className="acc-body"><div className="acc-in">{children}</div></div>
    </div>
  );
}

function recent(handle) {
  try {
    const list = JSON.parse(sessionStorage.getItem("lp-recent") || "[]").filter((h) => h !== handle && PRODUCTS[h]);
    sessionStorage.setItem("lp-recent", JSON.stringify([handle, ...list].slice(0, 8)));
    return list.slice(0, 4);
  } catch {
    return [];
  }
}

function businessDays(n) {
  const d = new Date();
  let added = 0;
  while (added < n) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) added++; }
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

const AREA = { knee: "knee, just above the kneecap", ankle: "ankle, just above the ankle bone", wrist: "wrist, at the crease", elbow: "elbow, at the joint", "back-spine": "waist, at the navel", waist: "waist, at the navel", "thigh-shin": "thigh or calf, at its widest point", "neck-shoulder": "neck or chest, as shown on the pack", "footcare-insoles": "foot, using your shoe size" };

export default function Product({ handle, onAdd, openCart }) {
  const p = PRODUCTS[handle];
  const [img, setImg] = useState(0);
  const [size, setSize] = useState(null);
  const [qty, setQty] = useState(1);
  const [pin, setPin] = useState("");
  const [pinMsg, setPinMsg] = useState("");
  const [sticky, setSticky] = useState(false);
  const [needSize, setNeedSize] = useState(false);
  const [guide, setGuide] = useState(false);
  const [rv, setRv] = useState([]);
  const buy = useRef();
  const zoom = useRef();

  useEffect(() => {
    setImg(0); setQty(1); setPinMsg(""); setNeedSize(false);
    const first = PRODUCTS[handle]?.sizes.find((s) => s.ok);
    setSize(PRODUCTS[handle]?.sizes.length === 1 ? first?.v : null);
    setRv(recent(handle));
  }, [handle]);
  useEffect(() => {
    if (!buy.current) return;
    const io = new IntersectionObserver(([e]) => setSticky(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(buy.current);
    return () => io.disconnect();
  }, [handle]);

  if (!p) {
    return (
      <section className="pdp-missing wrap">
        <h1 className="title-xl">Product not found</h1>
        <Pill href="#/categories">Browse categories</Pill>
      </section>
    );
  }

  const group = parentOf(p.primary);
  const cat = CAT[p.primary] || CAT[p.parent];
  const isAid = p.parent === "sports-physio-aids" && !p.cols.some((c) => ["body-protection", "sport-protection", "lp-technology"].includes(c));
  const chips = isAid ? [p.specs.find(([k]) => /type/i.test(k))?.[1], "Genuine LP", "Free shipping"].filter(Boolean) : CHIPS_SUPPORT;
  const trust = isAid ? TRUST_AIDS : TRUST_SUPPORT;
  const gallery = [...p.imgs, cat?.img].filter(Boolean);
  const off = p.compare > p.price ? Math.round((1 - p.price / p.compare) * 100) : 0;
  const related = productsIn(p.primary).filter((x) => x.h !== handle).slice(0, 4);
  const needs = p.sizes.length > 1;

  const add = (go) => {
    if (needs && !size) { setNeedSize(true); buy.current?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    if (go) { window.open(checkoutUrl([[handle, size, qty]]), "_blank", "noopener"); return; }
    for (let i = 0; i < qty; i++) onAdd(handle, size, i === 0 ? zoom.current : null);
  };
  const onZoom = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    zoom.current.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  };

  return (
    <div className="pdp">
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <a href="#/">Home</a><span>/</span>
          {group && <><a href={colHref(group.h)}>{CAT[group.h].t}</a><span>/</span></>}
          {cat && group?.h !== p.primary && <><a href={colHref(p.primary)}>{cat.t}</a><span>/</span></>}
          <span aria-current="page">{p.name}</span>
        </nav>
        <div className="pdp-grid">
          <div className="pdp-gallery">
            <div className="thumbs" role="tablist" aria-label="Product images">
              {gallery.map((g, i) => (
                <button key={g + i} role="tab" aria-selected={img === i} className={img === i ? "on" : ""} onClick={() => setImg(i)}>
                  <img src={g} alt="" />
                </button>
              ))}
            </div>
            <div className={"main-img" + (gallery[img]?.includes("stock/") ? " photo" : "")} onPointerMove={onZoom}>
              <img ref={zoom} key={gallery[img]} src={gallery[img]} alt={p.name} />
              {off > 0 && <span className="card-off">−{off}%</span>}
              <span className="zoom-hint">Hover to zoom</span>
              {gallery.length > 1 && (
                <div className="img-nav">
                  <button onClick={() => setImg((img - 1 + gallery.length) % gallery.length)} aria-label="Previous image">←</button>
                  <button onClick={() => setImg((img + 1) % gallery.length)} aria-label="Next image">→</button>
                </div>
              )}
            </div>
          </div>

          <div className="pdp-info">
            <p className="pdp-code">LP Support · {p.code}</p>
            <h1 className="pdp-title">{p.name}</h1>
            <div className="pdp-price">
              <b>{inr(p.price)}</b>
              {off > 0 && <s>M.R.P. {inr(p.compare)}</s>}
              {off > 0 && <span className="save">Save {inr(p.compare - p.price)}</span>}
            </div>
            <p className="card-tax">Inclusive of all taxes</p>
            <ul className="pchips">{chips.map((c) => <li key={c}>{c}</li>)}</ul>

            {p.sizes.length > 0 && (
              <div className={"opt" + (needSize ? " warn" : "")}>
                <div className="opt-head"><span>Size{size ? `: ${size}` : ""}</span><button onClick={() => setGuide(true)}><Icon n="ruler" size={16} /> Size guide</button></div>
                <div className="sizes">
                  {p.sizes.map((s) => (
                    <button key={s.v} className={(size === s.v ? "on" : "") + (s.ok ? "" : " out")} disabled={!s.ok} onClick={() => { setSize(s.v); setNeedSize(false); }} aria-pressed={size === s.v} title={s.ok ? "" : "Sold out"}>{s.v}</button>
                  ))}
                </div>
                {needSize && <p className="warn-t">Choose a size to continue.</p>}
              </div>
            )}
            <p className={"stock " + (p.available ? "in" : "out")}>{p.available ? "In stock, ready to ship" : "Currently sold out"}</p>

            <div className="buy" ref={buy}>
              <div className="qty big">
                <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(qty + 1)} aria-label="Increase quantity">+</button>
              </div>
              <button className="btn-add" onClick={() => add(false)} disabled={!p.available}>{p.available ? "Add to cart" : "Sold out"}</button>
              <Heart h={p.h} className="pdp-save" />
            </div>
            {p.available && <button className="btn-buy" onClick={() => add(true)}>Buy it now</button>}

            <ul className="trust">
              {trust.map(([i, t, s]) => <li key={t}><span><Icon n={i} size={22} /></span><b>{t}</b>{s && <small>{s}</small>}</li>)}
            </ul>

            <div className="deliver">
              <span className="dl-i"><Icon n="bolt" size={20} /></span>
              <div>
                <p>{DELIVERY}</p>
                <p className="dl-date">Order today, get it between <b>{businessDays(3)}</b> and <b>{businessDays(7)}</b>.</p>
              </div>
            </div>

            <form className="pin" onSubmit={(e) => { e.preventDefault(); setPinMsg(/^\d{6}$/.test(pin) ? `Delivery dates for ${pin} come from Shopify shipping once the site is live.` : "Enter a 6-digit pincode."); }}>
              <label htmlFor="pin"><Icon n="pin" size={16} /> Check delivery for your pincode</label>
              <div><input id="pin" inputMode="numeric" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} placeholder="Enter pincode" /><button>Check</button></div>
              {pinMsg && <p>{pinMsg}</p>}
            </form>

            <AccGroup initial="Product description">
              <Acc title="Product description">
                {p.description.length ? p.description.map((t, i) => <p key={i}>{t}</p>) : <p>{p.title}</p>}
              </Acc>
              {p.specs.length > 0 && (
                <Acc title="Specifications">
                  <table className="spec"><tbody>{p.specs.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>
                </Acc>
              )}
              {p.features.length > 0 && <Acc title="Key features"><ul className="feat">{p.features.map((f) => <li key={f}>{f}</li>)}</ul></Acc>}
              {p.benefits.length > 0 && <Acc title="Benefits"><ul className="feat">{p.benefits.map((f) => <li key={f}>{f}</li>)}</ul></Acc>}
              {p.extra.map((x) => (
                <Acc key={x.title} title={x.title.replace(/^Key Ingredients\s*\/\s*/i, "").replace(/^Key Ingredients/i, "Materials")}>
                  <ul className="feat">{x.items.map((f) => <li key={f}>{f}</li>)}</ul>
                </Acc>
              ))}
              <Acc title="Shipping & returns">
                <p>{DELIVERY} Free shipping across India.</p>
                <p>Unused products in original packaging can be returned or exchanged within 7 days of delivery. See the <a href="#/policies/refund-policy">returns policy</a>.</p>
              </Acc>
            </AccGroup>
          </div>
        </div>
      </div>


      <section className="faq wrap">
        <div className="faq-card">
        <div className="faq-grid">
          <div>
            <p className="eyebrow">Frequently asked questions</p>
            <h2 className="title-xl">Good to know</h2>
            <p className="muted">Still unsure about fit? Open the size guide or <a href="#/contact">contact us</a>.</p>
          </div>
          <AccGroup initial={FAQS[0][0]}>{FAQS.map(([q, a]) => <Acc key={q} title={q}><p>{a}</p></Acc>)}</AccGroup>
        </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="pdp-more wrap">
          <div className="sec-top"><h2 className="title-xl">You may also like</h2>{cat && <Pill href={colHref(p.primary)} tone="navy">All {cat.t}</Pill>}</div>
          <div className="grid">{related.map((r, i) => <ProductCard key={r.h} p={r} onAdd={onAdd} style={{ "--i": i }} />)}</div>
        </section>
      )}
      {rv.length > 0 && (
        <section className="pdp-more wrap">
          <div className="sec-top"><h2 className="title-xl">Recently viewed</h2></div>
          <div className="grid">{rv.map((h, i) => <ProductCard key={h} p={PRODUCTS[h]} onAdd={onAdd} style={{ "--i": i }} />)}</div>
        </section>
      )}

      <div className={"sticky-buy" + (sticky ? " show" : "")} aria-hidden={!sticky}>
        <img src={p.imgs[0]} alt="" />
        <div><b>{p.name}</b><span>{inr(p.price)}{off > 0 && <s> {inr(p.compare)}</s>}{size ? ` · Size ${size}` : ""}</span></div>
        <button className="btn-add" onClick={() => add(false)} disabled={!p.available} tabIndex={sticky ? 0 : -1}>Add to cart</button>
      </div>

      <div className={"modal" + (guide ? " open" : "")} aria-hidden={!guide}>
        <div className="drawer-scrim" onClick={() => setGuide(false)} />
        <div className="modal-panel" role="dialog" aria-label="Size guide">
          <div className="drawer-head"><h3>Size guide</h3><button className="drawer-x" onClick={() => setGuide(false)} aria-label="Close"><Icon n="close" size={18} /></button></div>
          <ol className="guide">
            <li><b>Measure</b> around your {AREA[p.primary] || "support area"} with a soft tape. Keep it snug, not tight.</li>
            <li><b>Match</b> the measurement to the size chart on the LP pack or product images.</li>
            <li><b>Between sizes?</b> Choose the larger one for comfort.</li>
          </ol>
          {p.specs.find(([k]) => /size/i.test(k)) && <p className="muted">Listed sizes: {p.specs.find(([k]) => /size/i.test(k))[1]}</p>}
          <button className="btn-add" onClick={() => setGuide(false)}>Got it</button>
        </div>
      </div>
    </div>
  );
}
