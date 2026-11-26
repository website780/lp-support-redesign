import { useEffect, useMemo, useRef, useState } from "react";
import { useRaf, finePointer, reduced } from "../lib/motion";
import { PRODUCTS, ALL, MENU, CAT, inr, countIn, fromPrice, checkoutUrl } from "../data/store";
import { productHref, colHref } from "../lib/router";
import Icon from "./Icons";
import { useShop } from "../lib/shop";

export const Arrow = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
);

/* Pill button with arrow bubble — magnetic on desktop */
export function Pill({ href, children, tone = "red", onClick, target, className = "", ...rest }) {
  const ref = useRef();
  const move = (e) => {
    if (!finePointer || reduced) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.25}px)`;
  };
  const Tag = href ? "a" : "button";
  return (
    <Tag ref={ref} href={href} onClick={onClick} target={target} rel={target ? "noreferrer" : undefined}
      className={`pill ${tone} ${className}`} onPointerMove={move} onPointerLeave={() => (ref.current.style.transform = "")} {...rest}>
      <span className="pill-t">{children}</span>
      <span className="pill-i"><Arrow /><Arrow /></span>
    </Tag>
  );
}

export function Announce() {
  // each offer gets a small line icon that says what it is, instead of a dot between them
  const items = [["truck", "Free shipping across India"], ["tag", "Extra 10% off across the range"], ["clock", "Ships within 24–48 hours"], ["shield", "100% genuine UK-engineered LP"], ["return", "7-day easy returns"]];
  return (
    <div className="announce" aria-label="Offers">
      <div className="announce-track">
        {[...items, ...items, ...items].map(([ic, t], i) => <span key={i}><Icon n={ic} size={15} />{t}</span>)}
      </div>
    </div>
  );
}

/* ---------------- Mega menu panel ---------------- */
function MegaPanel({ group, close }) {
  const [hot, setHot] = useState(null);
  const g = CAT[group.h];
  const feat = hot ? CAT[hot] : g;
  const kind = group.kids.length > 9 ? "dense" : group.kids.length <= 3 ? "wide" : "tiles";
  return (
    <div className={"mega-in " + kind} key={group.h}>
      <div className="mega-main">
        <div className="mega-head">
          <p className="eyebrow">{g.t}</p>
          <a href={colHref(group.h)} onClick={close} className="mega-all">Shop all {countIn(group.h)} products <Arrow /></a>
        </div>
        <ul className="mega-grid">
          {group.kids.map((k, i) => (
            <li key={k} style={{ "--i": i }}>
              <a href={colHref(k)} onClick={close} onPointerEnter={() => setHot(k)} onMouseEnter={() => setHot(k)} onFocus={() => setHot(k)} className="mega-tile">
                <span className="mt-img"><img src={CAT[k].img} alt="" loading="lazy" /></span>
                <span className="mt-txt">
                  <b>{CAT[k].t}</b>
                  {kind !== "dense" && <small>{CAT[k].d}</small>}
                  <em>{countIn(k)} products · from {inr(fromPrice(k))}</em>
                </span>
                <span className="mt-arrow"><Arrow /></span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <a href={colHref(hot || group.h)} onClick={close} className="mega-feat">
        {[group.h, ...group.kids].map((k) => (
          <img key={k} src={CAT[k].img} alt="" className={(hot || group.h) === k ? "on" : ""} loading="lazy" />
        ))}
        <span className="mf-shade" />
        <span className="mf-txt">
          <small>{countIn(hot || group.h)} products</small>
          <b>{feat.t}</b>
          <span className="mf-cta">Explore <Arrow /></span>
        </span>
      </a>
    </div>
  );
}

/* ---------------- Mobile drawer ---------------- */
function MobileMenu({ open, close, onSaved, savedCount = 0 }) {
  const [sec, setSec] = useState("body-protection");
  return (
    <div className={"mnav" + (open ? " open" : "")} aria-hidden={!open}>
      <div className="mnav-scrim" onClick={close} />
      <nav className="mnav-panel" aria-label="Mobile menu" data-lenis-prevent>
        <div className="mnav-top">
          <img src="img/lp-logo.png" alt="LP Support" height="30" />
          <button onClick={close} aria-label="Close menu" className="drawer-x"><Icon n="close" size={18} /></button>
        </div>
        <a href="#/categories" onClick={close} className="mnav-all"><Icon n="grid" size={18} /> All categories</a>
        {MENU.map((g) => (
          <div key={g.h} className={"mnav-sec" + (sec === g.h ? " open" : "")}>
            <button onClick={() => setSec(sec === g.h ? null : g.h)} aria-expanded={sec === g.h}>
              <span>{CAT[g.h].t}</span><i aria-hidden="true" />
            </button>
            <div className="mnav-body"><div className="mnav-in">
              <a href={colHref(g.h)} onClick={close} className="mnav-shopall">Shop all {CAT[g.h].t} <Arrow /></a>
              <div className="mnav-grid">
                {g.kids.map((k) => (
                  <a key={k} href={colHref(k)} onClick={close} className="mnav-kid">
                    <img src={CAT[k].img} alt="" loading="lazy" />
                    <span>{CAT[k].t}</span>
                  </a>
                ))}
              </div>
            </div></div>
          </div>
        ))}
        <div className="mnav-links">
          <button className="mnav-saved" onClick={() => { close(); onSaved(); }}>Saved{savedCount > 0 ? ` (${savedCount})` : ""}</button>
          <a href="#/blog" onClick={close}>Blogs</a>
          <a href="#/about" onClick={close}>About LP</a>
          <a href="#/contact" onClick={close}>Contact us</a>
        </div>
      </nav>
    </div>
  );
}

/* ---------------- Header ---------------- */
export function Header({ page, count, savedCount = 0, onCart, onSearch, onSaved }) {
  const ref = useRef();
  const last = useRef(0);
  const [mega, setMega] = useState(null);
  const [mob, setMob] = useState(false);
  const timer = useRef();
  useRaf(() => {
    const el = ref.current;
    if (!el) return;
    const y = scrollY;
    if (y > last.current + 4 && y > 220 && !mega) el.classList.add("hide");
    if (y < last.current - 4 || y < 220) el.classList.remove("hide");
    el.classList.toggle("scrolled", y > 30);
    last.current = y;
  });
  useEffect(() => {
    const f = () => { setMega(null); setMob(false); };
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);
  const closeT = useRef();
  const openMega = (h) => { clearTimeout(closeT.current); clearTimeout(timer.current); timer.current = setTimeout(() => setMega(h), 90); };
  // leaving the header closes the menu after a short grace period, so a quick or diagonal
  // move toward the panel (or a brief slip past its edge) doesn't snap it shut
  const leave = () => { clearTimeout(timer.current); clearTimeout(closeT.current); closeT.current = setTimeout(() => setMega(null), 220); };
  const stay = () => clearTimeout(closeT.current);
  const g = MENU.find((m) => m.h === mega);
  return (
    <>
      <header className={"hdr" + (mega ? " mega-open" : "")} ref={ref} onPointerEnter={stay} onMouseEnter={stay} onPointerLeave={leave} onMouseLeave={leave}>
        <div className="hdr-in">
          <button className="hdr-burger" onClick={() => setMob(true)} aria-label="Open menu"><Icon n="menu" /></button>
          <a href="#/" className="hdr-logo" aria-label="LP Support home"><img src="img/lp-logo.png" alt="LP Support" width="54" height="36" /></a>
          <nav className="hdr-nav" aria-label="Main">
            <a href="#/categories" className="hdr-cats" onPointerEnter={() => openMega(null)} aria-label="All categories" title="All categories"><Icon n="grid" size={16} /> <span className="hdr-cats-t">All categories</span></a>
            {MENU.map((m) => (
              <a key={m.h} href={colHref(m.h)} className={mega === m.h ? "on" : ""} onPointerEnter={() => openMega(m.h)} onMouseEnter={() => openMega(m.h)} onFocus={() => setMega(m.h)} aria-expanded={mega === m.h}>
                {CAT[m.h].t.replace("Sports ", "")} <span className="chev" aria-hidden="true">▾</span>
              </a>
            ))}
            <a href="#/blog" className={"hdr-x" + (page === "blog" || page === "article" ? " on" : "")} onPointerEnter={() => openMega(null)}>Blogs</a>
            <a href="#/about" className={"hdr-x" + (page === "about" ? " on" : "")} onPointerEnter={() => openMega(null)}>About LP</a>
          </nav>
          <div className="hdr-act">
            <button className="hdr-search" onClick={onSearch} aria-label="Search products" title="Search">
              <svg viewBox="0 0 24 24" width="18" height="18"><circle cx="11" cy="11" r="7" /><path d="M16.5 16.5L21 21" /></svg>
            </button>
            <button className="hdr-saved" onClick={onSaved} aria-label={`Saved, ${savedCount} items`}>
              <svg viewBox="0 0 24 24" width="19" height="19"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>
              {savedCount > 0 && <span className="bag-n" key={savedCount}>{savedCount}</span>}
            </button>
            <button className="hdr-bag" onClick={onCart} aria-label={`Basket, ${count} items`}>
              <svg viewBox="0 0 24 24" width="20" height="20"><path d="M5 8h14l-1.2 12H6.2z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
              <span className="bag-n" key={count}>{count}</span>
            </button>
          </div>
        </div>
        {/* .mega is the full-size hover area (always hit-testable while open); only the inner
            .mega-clip runs the reveal animation, so the pointer never "falls through" mid-reveal */}
        <div className="mega" aria-hidden={!mega}><div className="mega-clip">{g && <MegaPanel group={g} close={() => setMega(null)} />}</div></div>
      </header>
      <MobileMenu open={mob} close={() => setMob(false)} onSaved={onSaved} savedCount={savedCount} />
    </>
  );
}

/* ---------------- Search ---------------- */
const TRENDING = ["Knee support", "Ankle brace", "Back support", "Tennis elbow", "Wrist", "Ice bag", "Insoles", "Compression sleeve"];
export function Search({ open, onClose }) {
  const [q, setQ] = useState("");
  const input = useRef();
  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 200); }, [open]);
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [onClose]);
  const res = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return ALL.filter((p) => p.cols.includes("best-seller")).slice(0, 8);
    const words = s.split(/\s+/);
    return ALL.filter((p) => {
      const hay = (p.title + " " + p.tags.join(" ") + " " + p.cols.join(" ")).toLowerCase();
      return words.every((w) => hay.includes(w));
    }).slice(0, 12);
  }, [q]);
  const cats = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return Object.entries(CAT).filter(([, c]) => c.t.toLowerCase().includes(s)).slice(0, 5);
  }, [q]);
  return (
    <div className={"search" + (open ? " open" : "")} aria-hidden={!open}>
      <div className="search-scrim" onClick={onClose} />
      <div className="search-panel" role="dialog" aria-label="Search" data-lenis-prevent>
        <div className="search-bar">
          <label htmlFor="q" className="sr">Search products</label>
          <input id="q" ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Knee brace, ankle, ice bag…" autoComplete="off" />
          <button onClick={onClose} className="search-x">Close</button>
        </div>
        {!q && (
          <div className="search-trend">
            <span>Trending</span>
            {TRENDING.map((t) => <button key={t} onClick={() => { setQ(t); input.current?.focus(); }}>{t}</button>)}
          </div>
        )}
        {cats.length > 0 && (
          <div className="search-cats">
            {cats.map(([h, c]) => <a key={h} href={colHref(h)} onClick={onClose}><img src={c.img} alt="" />{c.t}</a>)}
          </div>
        )}
        <p className="eyebrow">{q ? `${res.length} product${res.length === 1 ? "" : "s"}` : "Best sellers"}</p>
        <div className="search-res">
          {res.map((p) => (
            <a key={p.h} href={productHref(p.h)} onClick={onClose} className="sr-item">
              <img src={p.imgs[0]} alt="" />
              <span>{p.name}<small>{[p.code, inr(p.price)].filter(Boolean).join(" · ")}</small></span>
            </a>
          ))}
          {q && res.length === 0 && <p className="muted">No products match “{q}”. Try “knee” or “wrap”.</p>}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Basket ---------------- */
export function CartDrawer({ open, onClose, items, setQty }) {
  const list = Object.entries(items).filter(([k, q]) => q > 0 && PRODUCTS[k.split("|")[0]]);
  const total = list.reduce((s, [k, q]) => s + PRODUCTS[k.split("|")[0]].price * q, 0);
  const mrp = list.reduce((s, [k, q]) => { const p = PRODUCTS[k.split("|")[0]]; return s + (p.compare || p.price) * q; }, 0);
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className={"drawer-wrap" + (open ? " open" : "")} aria-hidden={!open}>
      <div className="drawer-scrim" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-label="Basket" data-lenis-prevent>
        <div className="drawer-head">
          <h3>Your basket</h3>
          <button onClick={onClose} className="drawer-x" aria-label="Close basket"><Icon n="close" size={18} /></button>
        </div>
        <div className="ship-bar"><Icon n="truck" size={18} /> Free shipping across India on every order</div>
        {list.length === 0 ? (
          <div className="drawer-empty">
            <img src="img/cut-open-patella-knee-support-758.png" alt="" />
            <p>Your basket is empty.</p>
            <Pill href="#/categories" onClick={onClose}>Browse categories</Pill>
          </div>
        ) : (
          <ul className="drawer-list">
            {list.map(([k, q]) => {
              const [h, size] = k.split("|");
              const p = PRODUCTS[h];
              return (
                <li key={k}>
                  <img src={p.imgs[0]} alt="" />
                  <div>
                    <a href={productHref(h)} onClick={onClose} className="d-name">{p.name}</a>
                    <p className="d-code">{p.code}{size ? ` · Size ${size}` : ""}</p>
                    <div className="qty">
                      <button onClick={() => setQty(k, q - 1)} aria-label="Decrease">−</button>
                      <span>{q}</span>
                      <button onClick={() => setQty(k, q + 1)} aria-label="Increase">+</button>
                    </div>
                  </div>
                  <div className="d-side">
                    <button className="d-rm" onClick={() => setQty(k, 0)} aria-label={`Remove ${p.name} from basket`} title="Remove"><Icon n="close" size={14} /></button>
                    <p className="d-price">{inr(p.price * q)}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {list.length > 0 && (
          <div className="drawer-foot">
            {mrp > total && <div className="row save"><span>You save</span><span>{inr(mrp - total)}</span></div>}
            <div className="row"><span>Subtotal <small>(incl. of all taxes)</small></span><b>{inr(total)}</b></div>
            <a className="btn-block" href={checkoutUrl(list.map(([k, q]) => { const [h, size] = k.split("|"); return [h, size, q]; }))} target="_blank" rel="noreferrer">Checkout · {inr(total)}</a>
            <p className="small muted"><Icon n="shield" size={14} /> Secure checkout on lp-support.in (Shopify)</p>
          </div>
        )}
      </aside>
    </div>
  );
}

/* ---------------- Saved (wishlist) ---------------- */
export function SavedDrawer({ open, onClose }) {
  const { saved, add, toggleSave } = useShop();
  const imgs = useRef({});
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [onClose]);
  const list = saved.map((h) => PRODUCTS[h]).filter(Boolean);
  return (
    <div className={"drawer-wrap" + (open ? " open" : "")} aria-hidden={!open}>
      <div className="drawer-scrim" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-label="Saved products" data-lenis-prevent>
        <div className="drawer-head">
          <h3>Saved <small className="drawer-n">{list.length}</small></h3>
          <button onClick={onClose} className="drawer-x" aria-label="Close saved"><Icon n="close" size={18} /></button>
        </div>
        {list.length === 0 ? (
          <div className="drawer-empty">
            <span className="saved-empty-i"><svg viewBox="0 0 24 24" width="40" height="40"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg></span>
            <p>Nothing saved yet.</p>
            <small className="muted">Tap the heart on any support to keep it here.</small>
          </div>
        ) : (
          <ul className="drawer-list">
            {list.map((p) => {
              return (
                <li key={p.h}>
                  <a href={productHref(p.h)} onClick={onClose}><img ref={(el) => (imgs.current[p.h] = el)} src={p.imgs[0]} alt="" /></a>
                  <div>
                    <a href={productHref(p.h)} onClick={onClose} className="d-name">{p.name}</a>
                    <p className="d-code">{[p.code, inr(p.price)].filter(Boolean).join(" · ")}</p>
                    {!p.available ? <button className="saved-add" disabled>Sold out</button>
                      : p.sizes.length > 1 ? <a href={productHref(p.h)} onClick={onClose} className="saved-add">Choose options</a>
                      : <button className="saved-add" onClick={() => add(p.h, p.sizes[0]?.v || null, imgs.current[p.h])}>Add to cart</button>}
                  </div>
                  <div className="d-side">
                    <button className="d-rm" onClick={() => toggleSave(p.h)} aria-label={`Remove ${p.name} from saved`} title="Remove"><Icon n="close" size={14} /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </aside>
    </div>
  );
}

/* ---------------- Ask an expert (WhatsApp) ---------------- */
const WA = "https://wa.me/919833242707?text=" + encodeURIComponent("Hi LP Support, I need help choosing the right support.");
export function AskExpert() {
  return (
    <a className="wa" href={WA} target="_blank" rel="noreferrer" aria-label="Ask an expert on WhatsApp">
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3c.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3z" /></svg>
      <span>Ask an expert</span>
    </a>
  );
}

export function Toast({ msg }) {
  return <div className={"toast" + (msg ? " show" : "")} role="status" aria-live="polite"><span>✓</span>{msg}</div>;
}

/* ---------------- Footer ---------------- */
export function Footer() {
  const [sent, setSent] = useState(false);
  return (
    <footer className="ftr">
      <div className="wrap ftr-usp">
        {[["truck", "Free shipping", "Across India"], ["clock", "Ships in 24–48h", "Delivered in 3–7 days"], ["badge", "100% genuine", "UK-engineered LP"], ["return", "7-day returns", "Unused, original pack"]].map(([i, t, s]) => (
          <div key={t}><span className="usp-i"><Icon n={i} size={22} /></span><b>{t}</b><small>{s}</small></div>
        ))}
      </div>
      <div className="wrap ftr-cta">
        <h2 className="mega-type">Find your<br />support</h2>
        <div className="ftr-news">
          <p>Recovery tips, new launches and offers. Once a month, no spam.</p>
          {sent ? <p className="news-ok">You're in. Watch your inbox.</p> : (
            <form onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
              <label htmlFor="em" className="sr">Email</label>
              <input id="em" type="email" required placeholder="Your email address" />
              <button type="submit">Subscribe</button>
            </form>
          )}
        </div>
      </div>
      <div className="wrap ftr-cols">
        <div>
          <img src="img/lp-logo.png" alt="LP Support" width="72" height="48" />
          <p className="muted-l">Orthopaedic supports and sports protection, developed with experts in the LP Motion Lab.</p>
        </div>
        {MENU.slice(0, 3).map((g) => (
          <div key={g.h}>
            <p className="eyebrow">{CAT[g.h].t}</p>
            {g.kids.slice(0, 7).map((k) => <a key={k} href={colHref(k)}>{CAT[k].t}</a>)}
          </div>
        ))}
        <div>
          <p className="eyebrow">Help</p>
          <a href="#/contact">Contact us</a>
          <a href="#/about">About LP</a>
          <a href="#/blog">Blogs</a>
          <a href="#/policies/shipping-policy">Shipping policy</a>
          <a href="#/policies/refund-policy">Returns & refunds</a>
          <a href="#/policies/privacy-policy">Privacy policy</a>
          <a href="#/policies/terms-of-service">Terms of service</a>
        </div>
      </div>
      <div className="wrap ftr-base">
        <span>© 2026 LP Support India</span>
        <span>Research · Test · Retest</span>
      </div>
    </footer>
  );
}
