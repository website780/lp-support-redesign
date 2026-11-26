import { useMemo, useRef, useState } from "react";
import { POSTS, POST, KINDS, AREA_LABEL, fmtDate } from "../data/content";
import { CAT, productsIn, BEST, inr } from "../data/store";
import { colHref, productHref, postHref, scrollToEl } from "../lib/router";
import { useRaf, passOf, clamp, finePointer, reduced } from "../lib/motion";
import { Pill, Arrow } from "../components/Layout";
import Icon from "../components/Icons";
import Count from "../components/Count";
import Slider from "../components/Slider";

/* ---------------- shared card ---------------- */
export function PostCard({ p, i = 0, big = false }) {
  return (
    <a href={postHref(p.h)} className={"pc" + (big ? " big" : "")} style={{ "--i": i }}>
      <span className="pc-img">
        <img src={p.img} alt="" loading="lazy" />
        <span className="pc-kind">{p.kind}</span>
      </span>
      <span className="pc-meta">{fmtDate(p.date)} <i /> {p.mins} min read</span>
      <h3>{p.t}</h3>
      {big && <p>{p.desc}</p>}
      <span className="pc-foot">{AREA_LABEL(p.area)} <Arrow /></span>
    </a>
  );
}

/* a "Read" bubble that follows the pointer over an image */
function useCursorBadge() {
  const ref = useRef();
  const move = (e) => {
    if (!finePointer || reduced || !ref.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    ref.current.style.translate = `${e.clientX - r.left}px ${e.clientY - r.top}px`;
  };
  return [ref, move];
}

/* ---------------- blog index ---------------- */
const STEP = 12;
export function BlogIndex() {
  const [kind, setKind] = useState("All");
  const [area, setArea] = useState(null);
  const [q, setQ] = useState("");
  const [n, setN] = useState(STEP);
  const [badge, moveBadge] = useCursorBadge();
  const head = useRef();
  const featImg = useRef();

  const areas = useMemo(() => {
    const c = {};
    POSTS.forEach((p) => (c[p.area] = (c[p.area] || 0) + 1));
    return Object.entries(c).filter(([h]) => CAT[h]).sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, []);
  const filtered = kind !== "All" || area || q.trim();
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return POSTS.filter((p) => (kind === "All" || p.kind === kind) && (!area || p.area === area) && (!s || (p.t + " " + p.desc).toLowerCase().includes(s)));
  }, [kind, area, q]);
  const feat = POSTS[0];
  const grid = filtered ? list : list.slice(1);

  useRaf(() => {
    if (!head.current || !featImg.current) return;
    const p = clamp(scrollY / 600);
    head.current.style.transform = `translate3d(0, ${p * 60}px, 0)`;
    head.current.style.opacity = 1 - p * 0.6;
    featImg.current.style.transform = `scale(${1.12 - passOf(featImg.current.parentNode) * 0.12})`;
  });

  const pick = (fn) => { fn(); setN(STEP); };

  return (
    <div className="bl">
      <section className="bl-hero">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span>/</span><span>Blogs</span></nav>
          <div className="bl-head" ref={head}>
            <h1 className="mega-type"><span>The LP</span><span>Journal</span></h1>
            <div className="bl-head-side">
              <p>Plain-English advice on braces, injuries and recovery from the LP Support team.</p>
              <div className="bl-stats">
                <span><Count to={POSTS.length} /> articles</span>
                <span><Count to={KINDS.length} dur={900} /> topics</span>
              </div>
            </div>
          </div>

          <a href={postHref(feat.h)} className="bl-feat">
            <span className="bl-feat-img" onPointerMove={moveBadge}>
              <img ref={featImg} src={feat.img} alt="" />
              <span className="bl-cursor" ref={badge} aria-hidden="true">Read</span>
            </span>
            <span className="bl-feat-body">
              <span className="bl-new">Latest article</span>
              <span className="pc-meta">{fmtDate(feat.date)} <i /> {feat.mins} min read <i /> {feat.kind}</span>
              <span className="bl-feat-t">{feat.t}</span>
              <span className="bl-feat-d">{feat.desc}</span>
              <span className="bl-read">Read article <Arrow /></span>
            </span>
          </a>
        </div>
      </section>

      <section className="bl-list">
        <div className="wrap">
          <div className="bl-bar">
            <div className="tabs" role="tablist" aria-label="Topic">
              {["All", ...KINDS].map((k) => (
                <button key={k} role="tab" aria-selected={kind === k} className={kind === k ? "on" : ""} onClick={() => pick(() => setKind(k))}>
                  {k} <small>{k === "All" ? POSTS.length : POSTS.filter((p) => p.kind === k).length}</small>
                </button>
              ))}
            </div>
            <label className="bl-search">
              <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="2" /></svg>
              <span className="sr">Search articles</span>
              <input value={q} onChange={(e) => pick(() => setQ(e.target.value))} placeholder="Search articles" />
            </label>
          </div>
          <Slider className="bl-areas-sl" trackClass="bl-areas" label="Body areas" small>
            <span className="bl-areas-l">Body area</span>
            {areas.map(([h, c]) => (
              <button key={h} className={area === h ? "on" : ""} onClick={() => pick(() => setArea(area === h ? null : h))} aria-pressed={area === h}>
                <img src={CAT[h].img} alt="" /> {CAT[h].t} <small>{c}</small>
              </button>
            ))}
            {filtered && <button className="bl-clear" onClick={() => pick(() => { setKind("All"); setArea(null); setQ(""); })}>Clear filters ✕</button>}
          </Slider>

          {filtered && <p className="bl-count">{list.length} article{list.length === 1 ? "" : "s"}</p>}
          {grid.length === 0 ? (
            <div className="bl-empty">
              <p>No articles match that yet.</p>
              <button className="pill navy" onClick={() => pick(() => { setKind("All"); setArea(null); setQ(""); })}><span className="pill-t">Show all articles</span></button>
            </div>
          ) : (
            <div className="pc-grid" key={kind + area + q}>
              {grid.slice(0, n).map((p, i) => <PostCard key={p.h} p={p} i={i % STEP} big={!filtered && i < 2} />)}
            </div>
          )}
          {grid.length > n && (
            <div className="center">
              <button className="bl-more" onClick={() => setN(n + STEP)}>Show more articles <small>{grid.length - n} left</small></button>
            </div>
          )}
        </div>
      </section>

      <HelpBand />
    </div>
  );
}

export function HelpBand() {
  return (
    <section className="help-band">
      <div className="wrap">
        <div className="hb-in">
          <div>
            <p className="eyebrow light">Need a hand?</p>
            <h2 className="title-xl">Not sure which support you need?</h2>
          </div>
          <div className="hb-side">
            <p>Tell us where it hurts and what you do. We'll point you to the right support and size.</p>
            <div className="hb-btns">
              <Pill href="#/contact" tone="white">Contact us</Pill>
              <Pill href="#/categories">Browse categories</Pill>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- article ---------------- */
export function Article({ handle, onAdd }) {
  const p = POST[handle];
  const prose = useRef();
  const bar = useRef();
  const cover = useRef();
  const activeRef = useRef("");
  const [active, setActive] = useState("");
  const [tocOpen, setTocOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useRaf(() => {
    const el = prose.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const prog = clamp((innerHeight * 0.3 - r.top) / r.height);
    if (bar.current) bar.current.style.transform = `scaleX(${prog})`;
    let cur = "";
    el.querySelectorAll("h2[id]").forEach((h) => { if (h.getBoundingClientRect().top < innerHeight * 0.32) cur = h.id; });
    if (cur !== activeRef.current) { activeRef.current = cur; setActive(cur); }
    if (cover.current) {
      const k = passOf(cover.current.parentNode);
      cover.current.style.transform = `translate3d(0, ${(k - 0.5) * -60}px, 0) scale(1.12)`;
    }
  });

  if (!p) {
    return (
      <section className="ar-missing wrap">
        <h1 className="title-xl">Article not found</h1>
        <Pill href="#/blog" tone="navy">Back to all articles</Pill>
      </section>
    );
  }

  const idx = POSTS.indexOf(p);
  const next = POSTS[(idx + 1) % POSTS.length];
  const related = [...POSTS.filter((x) => x.h !== p.h && x.area === p.area), ...POSTS.filter((x) => x.h !== p.h && x.area !== p.area && x.kind === p.kind)].slice(0, 3);
  const shop = (productsIn(p.area).filter((x) => x.available).length ? productsIn(p.area).filter((x) => x.available) : BEST).slice(0, 3);
  const go = (id) => { setTocOpen(false); scrollToEl(document.getElementById(id), 110); };
  const copy = () => {
    navigator.clipboard?.writeText(location.href).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); }).catch(() => {});
  };
  const share = `https://wa.me/?text=${encodeURIComponent(p.t + " " + location.href)}`;

  return (
    <article className="ar" key={p.h}>
      <span className="ar-progress" aria-hidden="true"><i ref={bar} /></span>

      <header className="ar-hero wrap">
        <nav className="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span>/</span><a href="#/blog">Blogs</a><span>/</span><span>{p.kind}</span></nav>
        <div className="ar-tags"><span className="pc-kind static">{p.kind}</span><a href={colHref(p.area)} className="ar-area">{AREA_LABEL(p.area)}</a></div>
        <h1 className="ar-title">{p.t}</h1>
        <div className="ar-meta">
          <span className="ar-by"><span className="ar-av"><img src="img/lp-logo.png" alt="" /></span>LP Support team</span>
          <span>{fmtDate(p.date)}</span>
          <span>{p.mins} min read</span>
          <span className="ar-share">
            <button onClick={copy} aria-label="Copy link">{copied ? "Link copied ✓" : "Copy link"}</button>
            <a href={share} target="_blank" rel="noreferrer">WhatsApp</a>
          </span>
        </div>
      </header>

      <div className="wrap">
        <figure className="ar-cover"><img ref={cover} src={p.img} alt="" /></figure>
      </div>

      <div className="wrap ar-body">
        <aside className="ar-toc">
          {p.toc.length > 1 && (
            <div className={"toc" + (tocOpen ? " open" : "")}>
              <button className="toc-h" onClick={() => setTocOpen(!tocOpen)} aria-expanded={tocOpen}>In this article <i aria-hidden="true" /></button>
              <ol>
                {p.toc.map(([id, t], i) => (
                  <li key={id} className={active === id ? "on" : ""}>
                    <button onClick={() => go(id)}>{t}</button>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </aside>

        <div className="prose" ref={prose} dangerouslySetInnerHTML={{ __html: p.html }} />

        <aside className="ar-shop">
          <div className="shop-card">
            <p className="eyebrow">Shop this article</p>
            <h3>{AREA_LABEL(p.area)} supports</h3>
            <ul>
              {shop.map((x) => (
                <li key={x.h}>
                  <a href={productHref(x.h)}><img src={x.imgs[0]} alt="" /></a>
                  <div>
                    <a href={productHref(x.h)} className="sc-name">{x.name}</a>
                    <span className="sc-price">{inr(x.price)}{x.compare > x.price && <s>{inr(x.compare)}</s>}</span>
                  </div>
                  {x.sizes.length > 1
                    ? <a href={productHref(x.h)} className="sc-add" aria-label={`Choose a size for ${x.name}`}><Arrow /></a>
                    : <button className="sc-add" onClick={() => onAdd(x.h)} aria-label={`Add ${x.name} to cart`}>+</button>}
                </li>
              ))}
            </ul>
            <a href={colHref(p.area)} className="sc-all">Shop all {AREA_LABEL(p.area).toLowerCase()} <Arrow /></a>
          </div>
        </aside>
      </div>

      <div className="wrap ar-end">
        <p className="ar-note"><Icon n="shield" size={18} /> This article is general information, not medical advice. For pain that lasts or gets worse, see a doctor or physiotherapist.</p>
      </div>

      <section className="wrap">
        <a href={postHref(next.h)} className="ar-next">
          <img src={next.img} alt="" loading="lazy" />
          <span className="ar-next-shade" />
          <span className="ar-next-in">
            <span className="eyebrow light">Next article</span>
            <span className="ar-next-t">{next.t}</span>
            <span className="ar-next-m">{next.mins} min read <Arrow /></span>
          </span>
        </a>
      </section>

      {related.length > 0 && (
        <section className="ar-rel">
          <div className="wrap">
            <div className="sec-top">
              <div><p className="eyebrow">Keep reading</p><h2 className="title-xl">Related articles</h2></div>
              <Pill href="#/blog" tone="navy">All articles</Pill>
            </div>
            <div className="pc-grid">{related.map((x, i) => <PostCard key={x.h} p={x} i={i} />)}</div>
          </div>
        </section>
      )}
    </article>
  );
}
