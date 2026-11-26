import { useRef, useState } from "react";
import { POLICIES, POLICY, CONTACT } from "../data/content";
import { scrollToEl } from "../lib/router";
import { useRaf, clamp } from "../lib/motion";
import { Arrow } from "../components/Layout";
import Icon from "../components/Icons";

const ICON = { "shipping-policy": "truck", "refund-policy": "return", "privacy-policy": "shield", "terms-of-service": "badge" };
const BLURB = {
  "shipping-policy": "How and when your order is delivered.",
  "refund-policy": "Refunds, returns, exchanges and cancellations.",
  "privacy-policy": "What we collect and how we protect it.",
  "terms-of-service": "The terms for using this website.",
};

export default function Policies({ handle }) {
  const p = POLICY[handle] || POLICIES[0];
  const body = useRef();
  const bar = useRef();
  const activeRef = useRef("");
  const [active, setActive] = useState("");

  useRaf(() => {
    const el = body.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (bar.current) bar.current.style.transform = `scaleX(${clamp((innerHeight * 0.3 - r.top) / r.height)})`;
    let cur = "";
    el.querySelectorAll("h2[id]").forEach((h) => { if (h.getBoundingClientRect().top < innerHeight * 0.32) cur = h.id; });
    if (cur !== activeRef.current) { activeRef.current = cur; setActive(cur); }
  });

  return (
    <div className="pol" key={p.h}>
      <span className="ar-progress" aria-hidden="true"><i ref={bar} /></span>
      <section className="pol-hero">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span>/</span><span>Policies</span><span>/</span><span>{p.t}</span></nav>
          <p className="eyebrow">Store policies</p>
          <h1 className="mega-type">{p.t}</h1>
          <p className="pol-lede">{BLURB[p.h]} <span>{Math.max(1, Math.round(p.words / 220))} min read</span></p>
          <nav className="pol-tabs" aria-label="Policies">
            {POLICIES.map((x) => (
              <a key={x.h} href={`#/policies/${x.h}`} className={x.h === p.h ? "on" : ""} aria-current={x.h === p.h ? "page" : undefined}>
                <Icon n={ICON[x.h]} size={18} /> {x.t}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section className="wrap pol-body">
        <aside className="pol-side">
          {p.toc.length > 1 && (
            <div className="toc open">
              <p className="toc-h static">On this page</p>
              <ol>
                {p.toc.map(([id, t], i) => (
                  <li key={id} className={active === id ? "on" : ""}>
                    <button onClick={() => scrollToEl(document.getElementById(id), 110)}>{t.charAt(0) + t.slice(1).toLowerCase()}</button>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <div className="pol-help">
            <b>Questions about this policy?</b>
            <a href={"mailto:" + CONTACT.email}>{CONTACT.email}</a>
            <a href={"tel:" + CONTACT.phones[0].replace(/\s/g, "")}>{CONTACT.phones[0]}</a>
            <a href="#/contact" className="pol-help-go">Contact us <Arrow /></a>
          </div>
        </aside>
        <div className="prose pol-prose" ref={body} dangerouslySetInnerHTML={{ __html: p.html }} />
      </section>

      <section className="wrap pol-more">
        {POLICIES.filter((x) => x.h !== p.h).map((x) => (
          <a key={x.h} href={`#/policies/${x.h}`} className="pol-card">
            <span className="pol-card-i"><Icon n={ICON[x.h]} size={22} /></span>
            <b>{x.t}</b>
            <span>{BLURB[x.h]}</span>
            <i><Arrow /></i>
          </a>
        ))}
      </section>
    </div>
  );
}
