/*
  Pulls the live store's blog posts and policies into src/data/content.json and
  downloads each post's cover image to public/img/blog/<handle>.webp.

  node scripts/build-content.mjs          (re-uses cached HTML in ../live/pages)
  node scripts/build-content.mjs --fresh  (re-downloads every page)
*/
import { parse } from "node-html-parser";
import fs from "fs";
import path from "path";

const STORE = "https://www.lp-support.in";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
const CACHE = path.resolve(ROOT, "../live/pages/blog");
const IMG = path.resolve(ROOT, "public/img/blog");
const OUT = path.resolve(ROOT, "src/data/content.json");
const FRESH = process.argv.includes("--fresh");
fs.mkdirSync(CACHE, { recursive: true });
fs.mkdirSync(IMG, { recursive: true });

const UA = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function page(url, file) {
  const f = path.join(CACHE, file);
  if (!FRESH && fs.existsSync(f)) return fs.readFileSync(f, "utf8");
  for (let i = 0; i < 3; i++) {
    const r = await fetch(url, { headers: UA });
    if (r.ok) { const t = await r.text(); fs.writeFileSync(f, t); await sleep(250); return t; }
    if (r.status === 404) return null;
    await sleep(1500 * (i + 1));
  }
  throw new Error("failed " + url);
}

async function image(url, file) {
  const f = path.join(IMG, file);
  if (fs.existsSync(f)) return;
  const r = await fetch(url, { headers: { ...UA, Accept: "image/webp,image/*" } });
  if (!r.ok) throw new Error("img " + r.status + " " + url);
  fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
}

/* ---------- HTML cleaning: keep simple semantic markup only ---------- */
const catalog = JSON.parse(fs.readFileSync(path.resolve(ROOT, "src/data/catalog.json"), "utf8"));
const productSet = new Set(catalog.products.map((p) => p.h));
const MAP = { P: "p", H1: "h2", H2: "h2", H3: "h3", H4: "h4", H5: "h4", H6: "h4", UL: "ul", OL: "ol", LI: "li", STRONG: "strong", B: "strong", EM: "em", I: "em", A: "a", BLOCKQUOTE: "blockquote", TABLE: "table", THEAD: "thead", TBODY: "tbody", TR: "tr", TD: "td", TH: "th" };
const SKIP = new Set(["SCRIPT", "STYLE", "IMG", "SVG", "IFRAME", "BUTTON", "FORM", "NOSCRIPT"]);

function link(href = "") {
  const u = href.replace(/^https?:\/\/(www\.)?lp-support\.in/, "");
  let m;
  if ((m = u.match(/^\/(?:collections\/[\w-]+\/)?products\/([\w-]+)/)) && productSet.has(m[1])) return `#/p/${m[1]}`;
  if ((m = u.match(/^\/collections\/([\w-]+)\/?$/))) return `#/c/${m[1]}`;
  if ((m = u.match(/^\/blogs\/blog\/([\w-]+)/))) return `#/blog/${m[1]}`;
  if ((m = u.match(/^\/policies\/([\w-]+)/))) return `#/policies/${m[1]}`;
  if (u.startsWith("/")) return STORE + u;
  return href;
}

function walk(node) {
  let out = "";
  for (const c of node.childNodes) {
    if (c.nodeType === 3) { out += c.rawText; continue; }
    if (c.nodeType !== 1 || SKIP.has(c.tagName)) continue;
    if (c.tagName === "BR") { out += "<br>"; continue; }
    const t = MAP[c.tagName];
    const inner = walk(c);
    if (!t) { out += /^(DIV|SECTION)$/.test(c.tagName) ? `\n${inner}\n` : inner; continue; }
    if (t === "a") {
      const href = link(c.getAttribute("href"));
      const ext = /^https?:/.test(href) ? ' target="_blank" rel="noreferrer"' : "";
      out += `<a href="${href}"${ext}>${inner}</a>`;
    } else out += `<${t}>${inner}</${t}>`;
  }
  return out;
}

const plain = (h) => h.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;|’/g, "’").replace(/\s+/g, " ").trim();
const slug = (s) => plain(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

function clean(el) {
  let h = walk(el)
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .replace(/<\/(strong|em)>\s*<\1>/g, " ")
    .replace(/<(strong|em)>\s*<\/\1>/g, "")
    .replace(/<p>\s*(<br>\s*)*<\/p>/g, "")
    .replace(/<(h[234])>\s*<strong>(.*?)<\/strong>\s*<\/\1>/g, "<$1>$2</$1>")
    .replace(/<(h[234])>\s*<\/\1>/g, "")
    .replace(/\s*(<\/?(p|h2|h3|h4|ul|ol|li|table|tr|blockquote)>)\s*/g, "$1")
    .trim();
  // "· item" paragraphs become a real list
  h = h.replace(/(?:<p>\s*[·•]\s*.*?<\/p>)+/g, (m) => "<ul>" + m.replace(/<p>\s*[·•]\s*(.*?)<\/p>/g, "<li>$1</li>") + "</ul>");
  return h;
}
// a paragraph that is only a short bold line reads as a heading
const promote = (h, tag) => h.replace(/<p>\s*<strong>([^<]{2,90})<\/strong>\s*:?\s*<\/p>/g, (m, x) => (x.trim().split(/\s+/).length <= 12 ? `<${tag}>${x.trim().replace(/:$/, "")}</${tag}>` : m));
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/* ---------- topics ---------- */
const AREAS = [
  [/wrist|thumb|carpal/i, "wrist"], [/knee/i, "knee"], [/shoulder|clavic/i, "neck-shoulder"], [/back[- ]?(support|pain|brace)|spine|lumbar|posture|backpack/i, "back-spine"],
  [/ankle/i, "ankle"], [/elbow/i, "elbow"],
  [/insole|feet|foot|plantar|heel|podiatry|silicone/i, "footcare-insoles"], [/compression/i, "target-compression"],
  [/cricket/i, "cricket"], [/badminton|pickleball/i, "badminton"], [/run|walk/i, "walking-running-jogging"], [/gym|workout|fitness/i, "gym-power-training"],
];
const KIND = (t) =>
  /monsoon|rain(y|s)?|festiv|independence|janmashtami|dahi|school|mid-year|season/i.test(t) ? "Seasonal"
  : /cricket|badminton|pickleball|volleyball|basketball|running|gym|tennis|match|sport/i.test(t) ? "Sport"
  : "Guides";

/* ---------- blog ---------- */
async function blog() {
  const handles = [];
  for (let n = 1; n <= 30; n++) {
    const html = await page(`${STORE}/blogs/blog?page=${n}`, `list-${n}.html`);
    if (!html) break;
    const r = parse(html);
    const found = r.querySelectorAll("article.article-item a[href^='/blogs/blog/']").map((a) => a.getAttribute("href").split("/").pop().split("?")[0]);
    const fresh = [...new Set(found)].filter((h) => !handles.includes(h));
    if (!fresh.length) break;
    handles.push(...fresh);
  }
  console.log(handles.length, "articles");

  const posts = [];
  for (const h of handles) {
    const html = await page(`${STORE}/blogs/blog/${h}`, `${h}.html`);
    if (!html) continue;
    const r = parse(html);
    const meta = (p) => r.querySelector(`meta[property="${p}"]`)?.getAttribute("content") || "";
    const title = plain(r.querySelector(".article-heading .title")?.innerHTML || meta("og:title"));
    const dateTxt = plain(r.querySelector(".article-heading .info-item.date")?.innerHTML || "");
    const d = new Date(dateTxt);
    const body = r.querySelector(".article-content");
    if (!body) { console.warn("no body", h); continue; }
    let html2 = clean(body);
    // drop a short leading heading that only repeats part of the title
    const lead = html2.match(/^<h2>(.*?)<\/h2>/);
    if (lead && plain(lead[1]).split(" ").length <= 7) html2 = html2.slice(lead[0].length);
    if (!/<h2/.test(html2) && /<h3/.test(html2)) html2 = html2.replace(/<(\/?)h3>/g, "<$1h2>").replace(/<(\/?)h4>/g, "<$1h3>");
    if (!/<h2/.test(html2)) html2 = promote(html2, "h2");
    html2 = html2.replace(/(<br>\s*)+<\/p>/g, "</p>").replace(/<p>\s*(<br>\s*)+/g, "<p>");
    const toc = [];
    html2 = html2.replace(/<h2>(.*?)<\/h2>/g, (_, x) => { const id = slug(x) || "s" + toc.length; toc.push([id, plain(x)]); return `<h2 id="${id}">${x}</h2>`; });
    const words = plain(html2).split(" ").length;
    const area = (AREAS.find(([re]) => re.test(title)) || [null, "body-protection"])[1];
    let img = null;
    const og = meta("og:image:secure_url") || meta("og:image");
    if (og) {
      const file = `${h}.webp`;
      try { await image(og.replace(/^http:/, "https:") + (og.includes("?") ? "&" : "?") + "width=1400", file); img = `img/blog/${file}`; } catch (e) { console.warn(e.message); }
    }
    posts.push({ h, t: title, date: isNaN(d) ? null : iso(d), desc: meta("og:description") || plain(html2).slice(0, 180), img, mins: Math.max(2, Math.round(words / 220)), kind: KIND(title), area, toc, html: html2 });
    process.stdout.write(".");
  }
  console.log();
  return posts;
}

/* ---------- policies ---------- */
async function policies() {
  const out = [];
  for (const h of ["shipping-policy", "refund-policy", "privacy-policy", "terms-of-service"]) {
    const f = path.resolve(ROOT, `../live/pages/pol-${h}.html`);
    const html = fs.existsSync(f) && !FRESH ? fs.readFileSync(f, "utf8") : await page(`${STORE}/policies/${h}`, `pol-${h}.html`);
    const r = parse(html);
    const t = plain(r.querySelector(".shopify-policy__title")?.innerHTML || h);
    const body = r.querySelector(".shopify-policy__body .rte") || r.querySelector(".shopify-policy__body");
    let b = promote(clean(body), "h2");
    const toc = [];
    b = b.replace(/<(h2|h3)>(.*?)<\/\1>/g, (_, tag, x) => { const id = slug(x) || "s" + toc.length; toc.push([id, plain(x)]); return `<h2 id="${id}">${x}</h2>`; });
    out.push({ h, t, toc, words: plain(b).split(" ").length, html: b });
  }
  return out;
}

const posts = await blog();
const pols = await policies();
fs.writeFileSync(OUT, JSON.stringify({ posts, policies: pols }));
console.log("wrote", OUT, posts.length, "posts,", pols.length, "policies,", (fs.statSync(OUT).size / 1024).toFixed(0), "KB");
