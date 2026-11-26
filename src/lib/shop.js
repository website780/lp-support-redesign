import { createContext, useContext } from "react";
import { reduced } from "./motion";

/* Site-wide shopping actions (cart, wishlist, finder) so any card or panel can use them. */
export const ShopCtx = createContext({ saved: [], toggleSave: () => {}, add: () => {}, openFinder: () => {} });
export const useShop = () => useContext(ShopCtx);

/* first size that is in stock (the default for quick add), or the only size */
export const defaultSize = (p) => (p.sizes.find((s) => s.ok) || p.sizes[0])?.v || null;

/* Fly a copy of a product image into the basket icon, then bump the basket. */
export function flyToCart(src) {
  const bag = document.querySelector(".hdr-bag");
  if (!bag) return;
  const bump = () => { bag.classList.remove("bump"); void bag.offsetWidth; bag.classList.add("bump"); };
  const hdr = document.querySelector(".hdr");
  const hidden = hdr && hdr.classList.contains("hide");
  if (hidden) hdr.classList.remove("hide");
  if (!src || reduced || !src.getBoundingClientRect) return bump();
  const a = src.getBoundingClientRect();
  if (!a.width || a.bottom < 0 || a.top > innerHeight) return bump();
  const b = bag.getBoundingClientRect();
  const targetY = b.top + b.height / 2 + (hidden ? hdr.offsetHeight : 0);
  const s = Math.min(a.width, a.height, 150);
  const img = document.createElement("img");
  img.src = src.currentSrc || src.src;
  img.className = "fly-img";
  img.alt = "";
  Object.assign(img.style, { left: `${a.left + a.width / 2 - s / 2}px`, top: `${a.top + a.height / 2 - s / 2}px`, width: `${s}px`, height: `${s}px` });
  document.body.appendChild(img);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = targetY - (a.top + a.height / 2);
  const anim = img.animate(
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 90}px) scale(0.55)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.1)`, opacity: 0.4 },
    ],
    { duration: 820, easing: "cubic-bezier(0.55, 0, 0.25, 1)" }
  );
  anim.onfinish = () => { img.remove(); bump(); };
}
