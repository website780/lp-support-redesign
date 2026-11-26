import { useEffect, useMemo, useRef, useState } from "react";
import { CAT, COLLECTIONS, MENU, parentOf, productsIn, countIn, inr } from "../data/store";
import { colHref } from "../lib/router";
import { useRaf } from "../lib/motion";
import ProductCard from "../components/ProductCard";
import { Pill, Arrow } from "../components/Layout";
import Icon from "../components/Icons";
import Count from "../components/Count";
import Slider from "../components/Slider";

const PRICES = [
  ["u1", "Under ₹1,000", (p) => p < 1000],
  ["u2", "₹1,000 – ₹2,500", (p) => p >= 1000 && p < 2500],
  ["u3", "₹2,500 – ₹5,000", (p) => p >= 2500 && p < 5000],
  ["u4", "₹5,000 and above", (p) => p >= 5000],
];
const SORTS = [
  ["featured", "Featured"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["off", "Biggest discount"],
  ["az", "Name: A to Z"],
];
const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
const PAGE = 16;

function Check({ on, onChange, children, n }) {
  return (
    <label className={"chk" + (on ? " on" : "")}>
      <input type="checkbox" checked={on} onChange={onChange} />
      <span className="chk-box" aria-hidden="true">✓</span>
      <span className="chk-t">{children}</span>
      {n != null && <span className="chk-n">{n}</span>}
    </label>
  );
}

export default function Collection({ handle, onAdd }) {
  const info = CAT[handle] || { t: COLLECTIONS[handle]?.t || "Collection", img: "img/stock/hero-gym.jpg", d: COLLECTIONS[handle]?.d || "" };
  const group = parentOf(handle);
  const isParent = MENU.some((m) => m.h === handle);
  const all = useMemo(() => productsIn(handle), [handle]);
  const [cats, setCats] = useState([]);
  const [prices, setPrices] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [stock, setStock] = useState(false);
  const [sort, setSort] = useState("featured");
  const [shown, setShown] = useState(PAGE);
  const [drawer, setDrawer] = useState(false);
  const heroImg = useRef();

  useEffect(() => { setCats([]); setPrices([]); setSizes([]); setStock(false); setSort("featured"); setShown(PAGE); }, [handle]);
  useRaf(() => { if (heroImg.current) heroImg.current.style.transform = `translate3d(0, ${scrollY * 0.25}px, 0) scale(1.1)`; });

  const catOpts = useMemo(() => (isParent ? group.kids.map((k) => [k, all.filter((p) => p.cols.includes(k)).length]).filter(([, n]) => n) : []), [handle, all]);
  const sizeOpts = useMemo(() => {
    const s = new Set();
    all.forEach((p) => p.sizes.forEach((x) => s.add(x.v)));
    return [...s].sort((a, b) => (SIZE_ORDER.indexOf(a) + 1 || 99) - (SIZE_ORDER.indexOf(b) + 1 || 99)).slice(0, 10);
  }, [all]);

  const list = useMemo(() => {
    let l = all.filter((p) =>
      (!cats.length || cats.some((c) => p.cols.includes(c))) &&
      (!prices.length || prices.some((k) => PRICES.find((x) => x[0] === k)[2](p.price))) &&
      (!sizes.length || p.sizes.some((s) => sizes.includes(s.v) && s.ok)) &&
      (!stock || p.available)
    );
    const off = (p) => (p.compare ? 1 - p.price / p.compare : 0);
    if (sort === "price-asc") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "off") l = [...l].sort((a, b) => off(b) - off(a));
    if (sort === "az") l = [...l].sort((a, b) => a.name.localeCompare(b.name));
    return l;
  }, [all, cats, prices, sizes, stock, sort]);

  const toggle = (arr, set, v) => { set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]); setShown(PAGE); };
  const active = cats.length + prices.length + sizes.length + (stock ? 1 : 0);
  const clear = () => { setCats([]); setPrices([]); setSizes([]); setStock(false); };
  const chips = group ? (isParent ? group.kids : group.kids) : [];

  const filters = (
    <div className="filters">
      <div className="f-head"><b>Filters</b>{active > 0 && <button onClick={clear}>Clear all ({active})</button>}</div>
      {catOpts.length > 0 && (
        <fieldset><legend>Category</legend>
          {catOpts.map(([k, n]) => <Check key={k} on={cats.includes(k)} onChange={() => toggle(cats, setCats, k)} n={n}>{CAT[k].t}</Check>)}
        </fieldset>
      )}
      <fieldset><legend>Price</legend>
        {PRICES.map(([k, l, f]) => <Check key={k} on={prices.includes(k)} onChange={() => toggle(prices, setPrices, k)} n={all.filter((p) => f(p.price)).length}>{l}</Check>)}
      </fieldset>
      {sizeOpts.length > 0 && (
        <fieldset><legend>Size</legend>
          <div className="f-sizes">
            {sizeOpts.map((s) => <button key={s} className={sizes.includes(s) ? "on" : ""} onClick={() => toggle(sizes, setSizes, s)} aria-pressed={sizes.includes(s)}>{s}</button>)}
          </div>
        </fieldset>
      )}
      <fieldset><legend>Availability</legend>
        <Check on={stock} onChange={() => { setStock(!stock); setShown(PAGE); }} n={all.filter((p) => p.available).length}>In stock only</Check>
      </fieldset>
    </div>
  );

  if (!CAT[handle] && !COLLECTIONS[handle]) {
    return (
      <section className="wrap col-missing">
        <p className="eyebrow">Category not found</p>
        <h1 className="title-xl">We couldn't find that category</h1>
        <p className="muted">It may have moved. Browse all categories or search for a support.</p>
        <Pill href="#/categories" tone="navy">All categories</Pill>
      </section>
    );
  }

  return (
    <div className="col-page">
      <section className="col-hero">
        <img ref={heroImg} src={info.img} alt="" />
        <span className="col-shade" />
        <div className="wrap col-hero-in">
          <nav className="crumbs light" aria-label="Breadcrumb">
            <a href="#/">Home</a><span>/</span><a href="#/categories">Categories</a>
            {group && !isParent && <><span>/</span><a href={colHref(group.h)}>{CAT[group.h].t}</a></>}
            <span>/</span><span aria-current="page">{info.t}</span>
          </nav>
          <h1 className="mega-type light">{info.t}</h1>
          <div className="col-hero-row">
            <p>{info.d}</p>
            <span className="col-count"><Count to={all.length} dur={1000} /> products</span>
          </div>
        </div>
      </section>

      {chips.length > 0 && (
        <Slider className="wrap col-chips-sl" trackClass="col-chips" label="Sub-categories" small>
          {group && <a href={colHref(group.h)} className={"cchip all" + (isParent ? " on" : "")}><Icon n="grid" size={16} /> All {CAT[group.h].t}</a>}
          {chips.map((k) => (
            <a key={k} href={colHref(k)} className={"cchip" + (k === handle ? " on" : "")}>
              <img src={CAT[k].img} alt="" loading="lazy" />{CAT[k].t}<small>{countIn(k)}</small>
            </a>
          ))}
        </Slider>
      )}

      <div className="wrap col-body">
        <aside className="col-side">{filters}</aside>
        <div className="col-main">
          <div className="col-bar">
            <button className="f-open" onClick={() => setDrawer(true)}><Icon n="filter" size={18} /> Filters{active ? ` (${active})` : ""}</button>
            <p><b>{list.length}</b> of {all.length} products</p>
            <label className="sort">
              <span>Sort</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                {SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </label>
          </div>
          {active > 0 && (
            <div className="f-active">
              {cats.map((k) => <button key={k} onClick={() => toggle(cats, setCats, k)}>{CAT[k].t} ✕</button>)}
              {prices.map((k) => <button key={k} onClick={() => toggle(prices, setPrices, k)}>{PRICES.find((x) => x[0] === k)[1]} ✕</button>)}
              {sizes.map((k) => <button key={k} onClick={() => toggle(sizes, setSizes, k)}>Size {k} ✕</button>)}
              {stock && <button onClick={() => setStock(false)}>In stock ✕</button>}
            </div>
          )}
          {list.length === 0 ? (
            <div className="empty">
              <p><b>No products match these filters.</b></p>
              <button className="btn-add" onClick={clear}>Clear filters</button>
            </div>
          ) : (
            <div className="grid g3">
              {list.slice(0, shown).map((p, i) => <ProductCard key={p.h} p={p} onAdd={onAdd} style={{ "--i": i % PAGE }} />)}
            </div>
          )}
          {list.length > PAGE && (
            <div className="lm">
              <p className="lm-t">Showing <b>{Math.min(shown, list.length)}</b> of {list.length} products</p>
              <span className="lm-bar" aria-hidden="true"><i style={{ transform: `scaleX(${Math.min(1, shown / list.length)})` }} /></span>
              {shown < list.length && (
                <button className="lm-btn" onClick={() => setShown(shown + PAGE)}>
                  Load {Math.min(PAGE, list.length - shown)} more <i aria-hidden="true">+</i>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {group && (
        <section className="wrap col-more">
          <div className="sec-top"><h2 className="title-xl">More in {CAT[group.h].t}</h2><Pill href="#/categories" tone="navy">All categories</Pill></div>
          <Slider trackClass="more-rail" label={`More in ${CAT[group.h].t}`}>
            {group.kids.filter((k) => k !== handle).map((k) => (
              <a key={k} href={colHref(k)} className="more-card">
                <img src={CAT[k].img} alt="" loading="lazy" />
                <span className="mc-shade" />
                <span className="mc-t">{CAT[k].t}<small>{countIn(k)} products <Arrow /></small></span>
              </a>
            ))}
          </Slider>
        </section>
      )}

      <div className={"fdrawer" + (drawer ? " open" : "")} aria-hidden={!drawer}>
        <div className="drawer-scrim" onClick={() => setDrawer(false)} />
        <div className="fdrawer-panel" data-lenis-prevent>
          {filters}
          <button className="btn-add" onClick={() => setDrawer(false)}>Show {list.length} products</button>
        </div>
      </div>
    </div>
  );
}
