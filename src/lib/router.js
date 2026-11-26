import { useEffect, useState } from "react";

/* hash router:
   #/ home · #/categories · #/c/<collection> · #/p/<product>
   #/blog · #/blog/<article> · #/about · #/contact · #/policies/<policy> */
function read() {
  const h = location.hash;
  let m;
  if ((m = h.match(/^#\/p\/([\w-]+)/))) return { page: "product", handle: m[1] };
  if ((m = h.match(/^#\/c\/([\w-]+)/))) return { page: "collection", handle: m[1] };
  if (/^#\/categories/.test(h)) return { page: "categories" };
  if ((m = h.match(/^#\/blog\/([\w-]+)/))) return { page: "article", handle: m[1] };
  if (/^#\/blogs?\/?$/.test(h)) return { page: "blog" };
  if (/^#\/about/.test(h)) return { page: "about" };
  if (/^#\/contact/.test(h)) return { page: "contact" };
  if ((m = h.match(/^#\/policies\/?([\w-]*)/))) return { page: "policy", handle: m[1] || "shipping-policy" };
  return { page: "home" };
}

const toTop = () => {
  if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true, force: true });
  else scrollTo(0, 0);
};

export function useRoute() {
  const [r, setR] = useState(read);
  useEffect(() => {
    const f = () => {
      setR(read());
      if (location.hash.startsWith("#/")) toTop();
    };
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);
  return r;
}

export const productHref = (h) => `#/p/${h}`;
export const colHref = (h) => `#/c/${h}`;
export const postHref = (h) => `#/blog/${h}`;

/* smooth-scroll to an element inside the page without touching the hash (the hash is the route) */
export function scrollToEl(el, offset = 100) {
  if (!el) return;
  const y = el.getBoundingClientRect().top + scrollY - offset;
  if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.2 });
  else scrollTo({ top: y, behavior: "smooth" });
}
