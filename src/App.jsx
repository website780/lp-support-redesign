import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { initMotion, initReveals } from "./lib/motion";
import { useRoute } from "./lib/router";
import { PRODUCTS } from "./data/store";
import { ShopCtx, flyToCart } from "./lib/shop";
import { Announce, Header, Search, CartDrawer, SavedDrawer, Toast, Footer, AskExpert } from "./components/Layout";
import Finder from "./components/Finder";
import Home from "./pages/Home";
import Product from "./pages/Product";
import Categories from "./pages/Categories";
import Collection from "./pages/Collection";
import { BlogIndex, Article } from "./pages/Blog";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Policies from "./pages/Policies";

const loadSaved = () => {
  try { return JSON.parse(localStorage.getItem("lp-saved") || "[]").filter((h) => PRODUCTS[h]); } catch { return []; }
};

export default function App() {
  const route = useRoute();
  const [cart, setCart] = useState({});
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [saved, setSaved] = useState(loadSaved);
  const [finder, setFinder] = useState(null); // null = closed, { area } = open
  const [toast, setToast] = useState("");
  const tt = useRef();

  useEffect(() => { initMotion(); }, []);
  useEffect(() => initReveals(), [route.page, route.handle]);
  useEffect(() => { try { localStorage.setItem("lp-saved", JSON.stringify(saved)); } catch { /* storage unavailable */ } }, [saved]);

  // "/" opens search from anywhere (unless typing in a field)
  useEffect(() => {
    const k = (e) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/input|textarea|select/i.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable) return;
      e.preventDefault();
      setSearch(true);
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);

  const say = (msg) => { setToast(msg); clearTimeout(tt.current); tt.current = setTimeout(() => setToast(""), 2200); };

  // add to cart; `from` is the image the product flies from into the basket
  const add = useCallback((h, size, from) => {
    const key = size ? `${h}|${size}` : h;
    setCart((c) => ({ ...c, [key]: (c[key] || 0) + 1 }));
    say(`${PRODUCTS[h].name}${size ? ` (${size})` : ""} added to cart`);
    flyToCart(from);
  }, []);
  const toggleSave = useCallback((h) => {
    setSaved((s) => {
      const on = s.includes(h);
      say(on ? `Removed from saved` : `${PRODUCTS[h].name} saved`);
      return on ? s.filter((x) => x !== h) : [h, ...s];
    });
  }, []);
  const openFinder = useCallback((area = null) => setFinder({ area }), []);
  const setQty = useCallback((k, q) => setCart((c) => ({ ...c, [k]: Math.max(0, q) })), []);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const shop = useMemo(() => ({ saved, toggleSave, add, openFinder }), [saved, toggleSave, add, openFinder]);

  let page;
  if (route.page === "product") page = <Product key={route.handle} handle={route.handle} onAdd={add} openCart={() => setOpen(true)} />;
  else if (route.page === "collection") page = <Collection key={route.handle} handle={route.handle} onAdd={add} />;
  else if (route.page === "categories") page = <Categories />;
  else if (route.page === "blog") page = <BlogIndex />;
  else if (route.page === "article") page = <Article key={route.handle} handle={route.handle} onAdd={add} />;
  else if (route.page === "about") page = <About />;
  else if (route.page === "contact") page = <Contact />;
  else if (route.page === "policy") page = <Policies key={route.handle} handle={route.handle} />;
  else page = <Home onAdd={add} />;

  return (
    <ShopCtx.Provider value={shop}>
      <Announce />
      <Header page={route.page} count={count} savedCount={saved.length} onCart={() => setOpen(true)} onSearch={() => setSearch(true)} onSaved={() => setSavedOpen(true)} />
      <main>{page}</main>
      <Footer />
      <Search open={search} onClose={() => setSearch(false)} />
      <CartDrawer open={open} onClose={() => setOpen(false)} items={cart} setQty={setQty} />
      <SavedDrawer open={savedOpen} onClose={() => setSavedOpen(false)} />
      <Finder state={finder} onClose={() => setFinder(null)} />
      <AskExpert />
      <Toast msg={toast} />
    </ShopCtx.Provider>
  );
}
