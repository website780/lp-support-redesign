import { useRef, useState } from "react";
import { inr } from "../data/store";
import { productHref } from "../lib/router";
import { useShop } from "../lib/shop";

/*
  Product card. Products with several sizes get a "Choose options" button that opens the
  product page; single-option products add straight to the cart.
*/
export function Heart({ h, className = "" }) {
  const { saved, toggleSave } = useShop();
  const [burst, setBurst] = useState(0);
  const on = saved.includes(h);
  return (
    <button
      className={`heart ${className}${on ? " on" : ""}`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (!on) setBurst((b) => b + 1); toggleSave(h); }}
      aria-pressed={on}
      aria-label={on ? "Remove from saved" : "Save for later"}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>
      {burst > 0 && <span className="heart-burst" key={burst} aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} style={{ "--a": `${i * 60}deg` }} />)}</span>}
    </button>
  );
}

export default function ProductCard({ p, onAdd, style, className = "" }) {
  const shop = useShop();
  const [added, setAdded] = useState(false);
  const img = useRef();
  if (!p) return null;
  const off = p.compare > p.price ? Math.round((1 - p.price / p.compare) * 100) : 0;
  const multi = p.sizes.length > 1;
  const add = () => {
    (onAdd || shop.add)(p.h, p.sizes[0]?.v || null, img.current);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };
  return (
    <article className={"card " + className} style={style}>
      <a href={productHref(p.h)} className="card-media">
        <img ref={img} src={p.imgs[0]} alt={p.name} loading="lazy" draggable="false" />
        {off > 0 && <span className="card-off">{off}% off</span>}
        {!p.available && <span className="card-sold">Sold out</span>}
        <span className="card-view">View product</span>
      </a>
      <Heart h={p.h} className="card-fav" />
      <div className="card-body">
        <p className="card-code">{p.code || "LP Support"}</p>
        <a href={productHref(p.h)} className="card-name">{p.name}</a>
        <p className="card-price">
          <b>{inr(p.price)}</b>
          {off > 0 && <s>M.R.P. {inr(p.compare)}</s>}
        </p>
        <p className="card-tax">Incl. of all taxes</p>
        {!p.available ? (
          <button className="card-add" disabled>Sold out</button>
        ) : multi ? (
          <a href={productHref(p.h)} className="card-add">Choose options</a>
        ) : (
          <button className={"card-add" + (added ? " done" : "")} onClick={add}>{added ? "Added ✓" : "Add to cart"}</button>
        )}
      </div>
    </article>
  );
}
