// Builds src/data/catalog.json from the live store export (../live/*.json)
// and downloads product images into public/img/p/. Run: node scripts/build-catalog.mjs [--no-img]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { parse } from "node-html-parser";

const RAW = JSON.parse(readFileSync("../live/products.json", "utf8"));
const COLS = JSON.parse(readFileSync("../live/colmap.json", "utf8"));
const NO_IMG = process.argv.includes("--no-img");

const clean = (s) => s.replace(/ /g, " ").replace(/\s+/g, " ").trim();

function blocks(html) {
  const root = parse(html || "");
  const out = [];
  root.querySelectorAll("h1,h2,h3,h4,h5,h6,p,li").forEach((el) => {
    const tag = el.tagName.toLowerCase();
    if ((tag === "li" || tag === "p") && el.querySelector("p,li")) return; // keep leaves only
    const text = clean(el.text);
    if (!text || /^read more$/i.test(text)) return;
    const isHead = /^h\d$/.test(tag) || (tag === "p" && text.length < 60 && !/[.:]$/.test(text) && el.querySelector("strong,b") && clean(el.querySelector("strong,b").text) === text);
    out.push({ head: isHead, text });
  });
  return out;
}

function sections(html) {
  const res = { specs: [], description: [], features: [], benefits: [], extra: [] };
  let cur = "description";
  let extra = null;
  for (const b of blocks(html)) {
    if (b.head) {
      const h = b.text.toLowerCase();
      if (h.includes("specification")) cur = "specs";
      else if (h.includes("description")) cur = "description";
      else if (h.includes("feature")) cur = "features";
      else if (h.includes("benefit")) cur = "benefits";
      else { cur = "extra"; extra = { title: b.text, items: [] }; res.extra.push(extra); }
      continue;
    }
    if (cur === "specs") {
      const i = b.text.indexOf(":");
      if (i > 0 && i < 40) res.specs.push([b.text.slice(0, i).trim(), b.text.slice(i + 1).trim()]);
      else res.description.push(b.text);
    } else if (cur === "extra") extra.items.push(b.text);
    else res[cur].push(cur === "description" ? b.text : b.text.replace(/\.$/, ""));
  }
  // specs that only repeat price are noisy for shoppers
  res.specs = res.specs.filter(([k]) => !/^price$/i.test(k));
  return res;
}

const BODY = ["knee", "ankle", "back-spine", "wrist", "elbow", "neck-shoulder", "thigh-shin", "waist", "footcare-insoles"];
const PHYSIO = ["lp-band", "lp-wrap", "lp-cold-and-hot-therapy", "lp-grip-buddy", "lp-advanced-wrap", "lp-compression-cold-therapy-units"];
const TECH = ["ca-series", "xt-series", "target-compression"];
const PARENTS = ["body-protection", "sport-protection", "sports-physio-aids", "lp-technology"];
const SPORTS = ["walking-running-jogging", "gym-power-training", "cricket", "badminton", "football", "basketball", "tennis", "volleyball", "hockey", "hiking", "aerobics", "cycling", "athletics", "pickleball", "golf", "kabaddi"];

const inCol = {};
for (const [h, c] of Object.entries(COLS)) for (const ph of c.handles) (inCol[ph] ||= []).push(h);

mkdirSync("public/img/p", { recursive: true });
const products = [];
const jobs = [];
for (const p of RAW) {
  const cols = inCol[p.handle] || [];
  const primary = [...BODY, ...PHYSIO, ...TECH, ...SPORTS, ...PARENTS].find((h) => cols.includes(h)) || "body-protection";
  const parent = PARENTS.find((h) => cols.includes(h)) || (BODY.includes(primary) ? "body-protection" : PHYSIO.includes(primary) ? "sports-physio-aids" : TECH.includes(primary) ? "lp-technology" : "sport-protection");
  const prices = p.variants.map((v) => +v.price);
  const price = Math.min(...prices);
  const cv = p.variants.find((v) => +v.price === price);
  const compare = cv.compare_at_price ? +cv.compare_at_price : 0;
  const sizeOpt = p.options.find((o) => /size/i.test(o.name));
  const sizeIdx = sizeOpt ? p.options.indexOf(sizeOpt) + 1 : 0;
  const sizes = sizeOpt && !(sizeOpt.values.length === 1 && /default/i.test(sizeOpt.values[0]))
    ? sizeOpt.values.map((v) => {
        const vs = p.variants.filter((x) => x["option" + sizeIdx] === v);
        const pick = vs.find((x) => x.available) || vs[0];
        return { v, ok: vs.some((x) => x.available), id: pick?.id };
      })
    : [];
  // variant used for checkout when no size is chosen (Shopify cart permalink: /cart/<variant>:<qty>)
  const vid = (p.variants.find((v) => v.available && +v.price === price) || p.variants.find((v) => v.available) || cv).id;
  const [name, code] = (() => {
    const t = clean(p.title).replace(/&amp;/g, "&");
    const m = t.match(/^(.*?)\s*\/\s*([^/]+)$/);
    return m ? [m[1].trim(), m[2].replace(/ - .*/, "").trim()] : [t, ""];
  })();
  const imgs = p.images.slice(0, 5).map((im, i) => {
    const ext = (im.src.split("?")[0].match(/\.(png|webp|jpe?g)$/i)?.[1] || "jpg").toLowerCase().replace("jpeg", "jpg");
    const file = `img/p/${p.handle}-${i}.${ext}`;
    jobs.push([im.src.split("?")[0] + "?width=900", "public/" + file]);
    return file;
  });
  products.push({
    h: p.handle, name, code, title: clean(p.title),
    price, compare: compare > price ? compare : 0,
    available: p.variants.some((v) => v.available),
    vid, sizes, imgs, cols, primary, parent,
    tags: p.tags || [],
    ...sections(p.body_html),
  });
}

const collections = {};
for (const [h, c] of Object.entries(COLS)) collections[h] = { t: c.title, d: clean(c.desc || ""), hs: c.handles };

writeFileSync("src/data/catalog.json", JSON.stringify({ products, collections }));
console.log("products", products.length, "images", jobs.length, "bytes", JSON.stringify({ products, collections }).length);
const s = products.find((x) => x.h === "wrist-brace-1-0-130xt");
console.log(JSON.stringify(s, null, 1).slice(0, 1500));

if (!NO_IMG) {
  let ok = 0, fail = 0;
  const run = async (q) => {
    while (q.length) {
      const [u, f] = q.shift();
      if (existsSync(f)) { ok++; continue; }
      try {
        const r = await fetch(u.startsWith("//") ? "https:" + u : u);
        if (!r.ok) throw new Error(r.status);
        writeFileSync(f, Buffer.from(await r.arrayBuffer()));
        ok++;
      } catch (e) { fail++; console.log("fail", u, e.message); }
    }
  };
  const q = [...jobs];
  await Promise.all(Array.from({ length: 8 }, () => run(q)));
  console.log("images ok", ok, "fail", fail);
}
