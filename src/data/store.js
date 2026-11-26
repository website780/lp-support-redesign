import catalog from "./catalog.json";

export const STORE = "https://www.lp-support.in";
export const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
const S = (n) => `img/stock/${n}.jpg`;

/* ---------------- products & collections ---------------- */
export const ALL = catalog.products;
export const PRODUCTS = Object.fromEntries(ALL.map((p) => [p.h, p]));
export const COLLECTIONS = catalog.collections;
export const productsIn = (h) => (COLLECTIONS[h]?.hs || []).map((x) => PRODUCTS[x]).filter(Boolean);
export const fromPrice = (h) => {
  const l = productsIn(h);
  return l.length ? Math.min(...l.map((p) => p.price)) : 0;
};
export const countIn = (h) => productsIn(h).length;
export const BEST = productsIn("best-seller");

/* Checkout runs on Shopify: a cart permalink (/cart/<variant>:<qty>,…) fills the
   live store's cart and opens its checkout with these items. */
export const variantOf = (h, size) => {
  const p = PRODUCTS[h];
  const s = size && p.sizes.find((x) => x.v === size);
  return (s && s.id) || p.vid;
};
export const checkoutUrl = (lines) => STORE + "/cart/" + lines.map(([h, size, q]) => `${variantOf(h, size)}:${q}`).join(",");

/* ---------------- menu (mirrors the live store menu) ---------------- */
export const CAT = {
  // Body Protection
  "neck-shoulder": { t: "Neck & Shoulder", img: S("cat-neck"), d: "Cervical, clavicle and rotator cuff support" },
  elbow: { t: "Elbow", img: S("cat-elbow"), d: "Tennis and golfer's elbow, hyperextension" },
  wrist: { t: "Wrist", img: S("cat-wrist"), d: "Sprains, weak grip, thumb and carpal support" },
  "back-spine": { t: "Back & Spine", img: S("cat-back"), d: "Lumbar, sacro-iliac and posture support" },
  waist: { t: "Waist", img: S("cat-waist"), d: "Waist belts and trimmers for your core" },
  "thigh-shin": { t: "Thigh & Shin", img: S("cat-thigh"), d: "Hamstring, quad, calf and shin support" },
  knee: { t: "Knee", img: S("cat-knee"), d: "Patella, ligament and meniscus support" },
  ankle: { t: "Ankle", img: S("cat-ankle"), d: "Sprains, instability and Achilles support" },
  "footcare-insoles": { t: "Footcare & Insoles", img: S("cat-foot"), d: "Heel, arch, bunion and forefoot care" },
  // Sport Protection
  basketball: { t: "Basketball", img: S("sport-basketball") },
  football: { t: "Football", img: S("sport-football") },
  cricket: { t: "Cricket", img: S("sport-cricket") },
  badminton: { t: "Badminton", img: S("sport-badminton") },
  tennis: { t: "Tennis", img: S("sport-tennis") },
  volleyball: { t: "Volleyball", img: S("sport-volleyball") },
  hiking: { t: "Hiking", img: S("sport-hiking") },
  aerobics: { t: "Aerobics", img: S("sport-aerobics") },
  cycling: { t: "Cycling", img: S("sport-cycling") },
  athletics: { t: "Athletics", img: S("sport-athletics") },
  hockey: { t: "Hockey", img: S("sport-hockey") },
  pickleball: { t: "Pickleball", img: S("sport-pickleball") },
  golf: { t: "Golf", img: S("sport-golf") },
  kabaddi: { t: "Kabaddi", img: S("sport-kabaddi") },
  "walking-running-jogging": { t: "Walking / Running", img: S("sport-running") },
  "gym-power-training": { t: "Gym / Power Training", img: S("sport-gym") },
  // Physio-aids
  "lp-band": { t: "LP Band", img: S("phy-bands"), d: "Resistance bands for strength and rehab" },
  "lp-wrap": { t: "LP Wrap", img: S("phy-wrap"), d: "Wraps for wrist, knee, ankle and elbow" },
  "lp-cold-and-hot-therapy": { t: "Cold & Hot Therapy", img: S("phy-cold2"), d: "Ice bags and hot/cold wraps" },
  "lp-grip-buddy": { t: "LP Grip Buddy", img: S("phy-grip"), d: "Grip and hand strength trainer" },
  "lp-advanced-wrap": { t: "LP Advanced Wrap", img: S("phy-adv"), d: "Max wraps and taping for targeted support" },
  "lp-compression-cold-therapy-units": { t: "Compression Cold Therapy", img: S("phy-compress"), d: "Cold therapy with compression" },
  // LP Technology
  "ca-series": { t: "CA Series", img: S("tech-ca"), d: "Extreme supports for high-intensity sport" },
  "xt-series": { t: "XT Series", img: S("tech-xt"), d: "3D-knit braces with Magic Power Band" },
  "target-compression": { t: "Target Compression", img: S("tech-target"), d: "Compression sleeves and tops" },
  // parents
  "body-protection": { t: "Body Protection", img: S("make-research"), d: "Everyday orthopaedic support for every joint, from neck to foot." },
  "sport-protection": { t: "Sport Protection", img: S("sport-football"), d: "Braces and sleeves built for match day, across 16 sports." },
  "sports-physio-aids": { t: "Sports Physio-Aids", img: S("phy-compress"), d: "Wraps, bands, ice and compression for the hours between sessions." },
  "lp-technology": { t: "LP Technology", img: S("cat-tech"), d: "Our engineered series: CA, XT and Target Compression." },
  "best-seller": { t: "Best Sellers", img: S("hero-gym"), d: "The supports athletes and everyday movers come back for." },
};
for (const h in CAT) if (!CAT[h].d) CAT[h].d = `Supports and protection for ${CAT[h].t.toLowerCase()}`;

export const MENU = [
  { h: "body-protection", kids: ["knee", "back-spine", "ankle", "wrist", "elbow", "neck-shoulder", "thigh-shin", "waist", "footcare-insoles"] },
  { h: "sport-protection", kids: ["walking-running-jogging", "gym-power-training", "cricket", "badminton", "football", "basketball", "tennis", "volleyball", "hockey", "hiking", "aerobics", "cycling", "athletics", "pickleball", "golf", "kabaddi"] },
  { h: "sports-physio-aids", kids: ["lp-band", "lp-wrap", "lp-cold-and-hot-therapy", "lp-grip-buddy", "lp-advanced-wrap", "lp-compression-cold-therapy-units"] },
  { h: "lp-technology", kids: ["ca-series", "xt-series", "target-compression"] },
];
export const parentOf = (h) => MENU.find((m) => m.h === h || m.kids.includes(h));

/* ---------------- pain map (hotspots placed on model photo, % of frame) ---------------- */
export const ZONES = [
  { id: "neck-shoulder", label: "Neck & Shoulder", x: 57, y: 23, note: "Stiff neck, clavicle strain, rotator cuff" },
  { id: "elbow", label: "Elbow", x: 33, y: 40, note: "Tennis elbow, golfer's elbow, hyperextension" },
  { id: "back-spine", label: "Back & Spine", x: 50, y: 37, note: "Lower back pain, posture, lumbar strain" },
  { id: "wrist", label: "Wrist", x: 67, y: 52, note: "Sprains, weak grip, repetitive strain" },
  { id: "waist", label: "Waist", x: 47, y: 47, note: "Core support and waist trimming" },
  { id: "thigh-shin", label: "Thigh & Shin", x: 43, y: 60, note: "Hamstring pulls, quad strain, shin splints" },
  { id: "knee", label: "Knee", x: 59.5, y: 67, note: "Patella pain, ligament and meniscus support" },
  { id: "ankle", label: "Ankle", x: 40.5, y: 82, note: "Rolled ankles, instability, Achilles" },
  { id: "footcare-insoles", label: "Foot", x: 62, y: 90, note: "Heel pain, arches, bunions" },
];

/* ---------------- product page content from the draft theme ---------------- */
export const CHIPS_SUPPORT = ["Breathable", "Skin-friendly fabric", "Targeted compression for joint support", "Comfortable all-day wear"];
export const TRUST_SUPPORT = [
  ["truck", "Free shipping", "Across India"],
  ["badge", "100% genuine", "UK-engineered LP"],
  ["shield", "Clinically tested", ""],
  ["wind", "Breathable fabric", ""],
  ["target", "Targeted compression", ""],
];
export const TRUST_AIDS = [
  ["truck", "Free shipping", "Across India"],
  ["badge", "100% genuine", "UK-engineered LP"],
  ["shield", "Clinically tested", ""],
  ["clock", "Fast dispatch", "24–48 hours"],
  ["return", "7-day returns", "Unused, in original pack"],
];
export const FAQS = [
  ["How do I choose the right size?", "Measure around the area as shown in the size guide and pick the size that matches. If you are between sizes, choose the larger one for comfort."],
  ["Can I wear it all day?", "Yes. The breathable fabric is designed for long wear. Remove it while sleeping unless advised by your doctor."],
  ["How do I wash it?", "Hand wash in lukewarm water with mild soap and let it air dry. Do not tumble dry or iron."],
  ["What is your return policy?", "Unused products in original packaging can be returned or exchanged within 7 days of delivery."],
];
export const DELIVERY = "Fast delivery: ships within 24–48 hours. Delivered in 3–7 business days.";

/* ---------------- homepage content ---------------- */
export const ACTIVITY_TILES = ["walking-running-jogging", "gym-power-training", "cricket", "badminton", "football", "basketball"];
export const JOURNAL = [
  { t: "Back supports: who they help and how to wear one properly", img: S("cat-back"), tag: "Back care" },
  { t: "Compression sleeves: what they actually do, according to the evidence", img: S("tech-target"), tag: "Science" },
  { t: "Orthopaedic support: a plain-English guide to choosing the right one", img: S("cat-knee"), tag: "Guide" },
];
