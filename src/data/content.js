import content from "./content.json";
import { CAT } from "./store";

/* Blog posts and policies pulled from the live store by scripts/build-content.mjs */
export const POSTS = content.posts.map((p) => ({ ...p, img: p.img || CAT[p.area]?.img || "img/stock/hero-gym.jpg" }));
export const POST = Object.fromEntries(POSTS.map((p) => [p.h, p]));
export const POLICIES = content.policies;
export const POLICY = Object.fromEntries(POLICIES.map((p) => [p.h, p]));
export const KINDS = ["Guides", "Sport", "Seasonal"];
export const AREA_LABEL = (h) => CAT[h]?.t || "Body protection";

export const fmtDate = (iso) =>
  iso ? new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";

/* store contact details (from the live store footer) */
export const CONTACT = {
  phones: ["+91 98332 42707", "+91 93200 08695"],
  email: "info@lp-support.in",
  address: ["#202, 2nd floor, Sagar Pallazio Mall", "Kurla-Andheri Road, Saki-Naka Junction", "Andheri (E), Mumbai 400072", "Maharashtra, India"],
  map: "https://www.google.com/maps/search/?api=1&query=Sagar+Pallazio+Mall+Saki+Naka+Andheri+East+Mumbai+400072",
  instagram: "https://www.instagram.com/lpsupport_india",
  youtube: "https://www.youtube.com/@lp_official",
};
