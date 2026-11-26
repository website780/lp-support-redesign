import { useState } from "react";
import { FAQS } from "../data/store";
import { CONTACT } from "../data/content";
import { finePointer, reduced } from "../lib/motion";
import { Arrow } from "../components/Layout";
import Icon from "../components/Icons";

const TOPICS = ["Sizing help", "Order & delivery", "Returns & exchange", "Product question", "Clinic or bulk order"];
const NEEDS_ORDER = ["Order & delivery", "Returns & exchange"];

function Field({ id, label, type = "text", value, onChange, required, as, ...rest }) {
  const Tag = as || "input";
  return (
    <label className={"fld" + (value ? " has" : "")} htmlFor={id}>
      <Tag id={id} type={as ? undefined : type} value={value} onChange={(e) => onChange(e.target.value)} required={required} placeholder=" " {...rest} />
      <span>{label}{required ? "" : " (optional)"}</span>
    </label>
  );
}

function Faq({ q, a, open, onToggle }) {
  return (
    <div className={"cf-faq" + (open ? " open" : "")}>
      <button onClick={onToggle} aria-expanded={open}>{q}<i aria-hidden="true" /></button>
      <div className="cf-faq-b"><div><p>{a}</p></div></div>
    </div>
  );
}

export default function Contact() {
  const [f, setF] = useState({ topic: TOPICS[0], name: "", email: "", phone: "", order: "", msg: "" });
  const [state, setState] = useState("idle");
  const [faq, setFaq] = useState(0);
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const submit = (e) => {
    e.preventDefault();
    setState("sending");
    setTimeout(() => setState("sent"), 900);
  };
  const glow = (e) => {
    if (!finePointer || reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const tel = (p) => "tel:" + p.replace(/\s/g, "");

  return (
    <div className="ct">
      <section className="ct-hero">
        <div className="wrap ct-hero-grid">
          <div>
            <nav className="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span>/</span><span>Contact</span></nav>
            <h1 className="mega-type"><span>Let's</span><span>talk</span></h1>
            <p className="ct-lede">Questions about sizing, an order, or which support suits your injury? Call, write or drop by. Our team is happy to help.</p>
          </div>
          <div className="ct-cards">
            <div className="ct-card" onPointerMove={glow} style={{ "--i": 0 }}>
              <span className="ct-ic"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg></span>
              <div><p className="ct-k">Call us</p>{CONTACT.phones.map((p) => <a key={p} href={tel(p)} className="ct-v">{p}</a>)}</div>
            </div>
            <div className="ct-card" onPointerMove={glow} style={{ "--i": 1 }}>
              <span className="ct-ic"><svg viewBox="0 0 24 24" width="22" height="22"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M3 7l9 6 9-6" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg></span>
              <div><p className="ct-k">Email us</p><a href={"mailto:" + CONTACT.email} className="ct-v">{CONTACT.email}</a></div>
            </div>
            <a className="ct-card" href={CONTACT.map} target="_blank" rel="noreferrer" onPointerMove={glow} style={{ "--i": 2 }}>
              <span className="ct-ic"><Icon n="pin" size={22} /></span>
              <div><p className="ct-k">Visit us</p><p className="ct-addr">{CONTACT.address.slice(0, 3).join(", ")}</p><span className="ct-go">Open in Maps <Arrow /></span></div>
            </a>
          </div>
        </div>
      </section>

      <section className="ct-main">
        <div className="wrap ct-main-grid">
          <div className="ct-form-wrap">
            {state === "sent" ? (
              <div className="ct-done">
                <svg viewBox="0 0 52 52" width="72" height="72" aria-hidden="true"><circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="2.5" /><path d="M15 27l7 7 15-16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <h2 className="title-xl">Thanks{f.name ? `, ${f.name.split(" ")[0]}` : ""}</h2>
                <p>We've got your message about <b>{f.topic.toLowerCase()}</b> and will reply to {f.email || "you"} soon.</p>
                <button className="pill navy" onClick={() => { setState("idle"); setF({ ...f, msg: "", order: "" }); }}><span className="pill-t">Send another message</span></button>
              </div>
            ) : (
              <form className="ct-form" onSubmit={submit}>
                <p className="eyebrow">Send a message</p>
                <h2 className="title-xl">How can we help?</h2>
                <fieldset className="ct-topics">
                  <legend className="sr">Topic</legend>
                  {TOPICS.map((t) => (
                    <label key={t} className={f.topic === t ? "on" : ""}>
                      <input type="radio" name="topic" value={t} checked={f.topic === t} onChange={() => set("topic")(t)} />{t}
                    </label>
                  ))}
                </fieldset>
                <div className="ct-row">
                  <Field id="c-name" label="Your name" value={f.name} onChange={set("name")} required autoComplete="name" />
                  <Field id="c-email" label="Email" type="email" value={f.email} onChange={set("email")} required autoComplete="email" />
                </div>
                <div className="ct-row">
                  <Field id="c-phone" label="Phone" type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" />
                  {NEEDS_ORDER.includes(f.topic)
                    ? <Field id="c-order" label="Order number" value={f.order} onChange={set("order")} />
                    : <span className="ct-hint"><Icon n="ruler" size={16} /> For sizing, tell us the area and your measurement in cm.</span>}
                </div>
                <Field id="c-msg" as="textarea" label="Message" value={f.msg} onChange={set("msg")} required rows={5} maxLength={1000} />
                <div className="ct-submit">
                  <span className="ct-chars">{f.msg.length} / 1000</span>
                  <button type="submit" className={"pill red" + (state === "sending" ? " busy" : "")} disabled={state === "sending"}>
                    <span className="pill-t">{state === "sending" ? "Sending…" : "Send message"}</span>
                    <span className="pill-i"><Arrow /><Arrow /></span>
                  </button>
                </div>
              </form>
            )}
          </div>

          <aside className="ct-side">
            <div className="ct-map">
              <iframe title="LP Support office on Google Maps" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                src="https://maps.google.com/maps?q=Sagar%20Pallazio%20Mall%2C%20Saki%20Naka%2C%20Andheri%20East%2C%20Mumbai&z=15&output=embed" />
              <div className="ct-map-card">
                <b>LP Support India</b>
                {CONTACT.address.map((l) => <span key={l}>{l}</span>)}
              </div>
            </div>
            <div className="ct-quick">
              <p className="eyebrow">Quick answers</p>
              {FAQS.map(([q, a], i) => <Faq key={q} q={q} a={a} open={faq === i} onToggle={() => setFaq(faq === i ? -1 : i)} />)}
              <div className="ct-links">
                <a href="#/policies/shipping-policy">Shipping policy <Arrow /></a>
                <a href="#/policies/refund-policy">Returns & refunds <Arrow /></a>
              </div>
            </div>
            <div className="ct-social">
              <a href={CONTACT.instagram} target="_blank" rel="noreferrer"><span>Instagram</span><small>@lpsupport_india</small><Arrow /></a>
              <a href={CONTACT.youtube} target="_blank" rel="noreferrer"><span>YouTube</span><small>@lp_official</small><Arrow /></a>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
