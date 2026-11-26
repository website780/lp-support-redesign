import { useRef, useState } from "react";
import { finePointer, reduced } from "../lib/motion";

/*
  "How we make it": four photo panels across the full width. The open stage shows wide in
  full colour; the others are slim darkened strips with vertical titles. Only the visitor
  changes the stage (hover, click, tap or keyboard focus); scrolling past leaves it alone.
*/
const STEPS = [
  { t: "Research", k: "Physio-led", d: "Every support starts with how a joint actually moves, studied with physiotherapists and athletes.", img: "img/stock/make-research.jpg" },
  { t: "Design", k: "Materials & build", d: "Materials and stitching are chosen for one job each: compression, stability or comfort.", img: "img/stock/make-design.jpg" },
  { t: "Test", k: "LP Motion Lab", d: "Prototypes are worn, flexed and pushed in the LP Motion Lab until the fit is right.", img: "img/stock/make-test.jpg" },
  { t: "Retest", k: "Real-world wear", d: "Then we test again, because the best support is the one you forget you're wearing.", img: "img/stock/make-retest.jpg" },
];

export default function Make() {
  const imgs = useRef([]);
  const [a, setA] = useState(0);

  const drift = (e, i) => {
    if (!finePointer || reduced || i !== a) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    imgs.current[i].style.translate = `${x * -14}px ${y * -10}px`;
  };

  return (
    <section className="mk" id="make">
      <div className="mk-sticky">
        <div className="wrap mk-head">
          <div>
            <p className="eyebrow">How we make it</p>
            <h2 className="title-xl">From lab to your joint</h2>
          </div>
          <div className="mk-side">
            <p>Four stages behind every LP support. Hover or tap a stage to open it.</p>
          </div>
        </div>

        <div className="wrap">
          <div className="mk-row">
            {STEPS.map((s, i) => (
              <article
                key={s.t}
                className={"mk-panel" + (i === a ? " on" : "")}
                onMouseEnter={() => finePointer && setA(i)}
                onClick={() => setA(i)}
                onPointerMove={(e) => drift(e, i)}
                onPointerLeave={() => imgs.current[i] && (imgs.current[i].style.translate = "")}
                tabIndex={0}
                onFocus={() => setA(i)}
                aria-label={`Step ${i + 1}: ${s.t}`}
              >
                <img ref={(el) => (imgs.current[i] = el)} src={s.img} alt="" loading="lazy" />
                <span className="mk-shade" />
                <span className="mk-vert" aria-hidden="true">{s.t}</span>
                <div className="mk-body">
                  <span className="mk-chip">{s.k}</span>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
