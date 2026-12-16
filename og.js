// Social preview cards: one 1200x630 picture per page, drawn at build time.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export function ogPath(url) {
  const s = String(url || "/").replace(/^\/|\/$/g, "").replace(/\//g, "-") || "home";
  return `/assets/og/${s}.png`;
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const decode = (s) => String(s).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

function wrap(text, size, maxW, maxLines) {
  const cw = size * 0.47;
  const per = Math.floor(maxW / cw);
  const words = text.split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > per && cur) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const cut = lines.slice(0, maxLines);
    cut[maxLines - 1] = cut[maxLines - 1].replace(/[\s,.;:–-]*$/, "") + "…";
    return cut;
  }
  return lines;
}

const KICK = { "case-studies": "Results", blog: "Blog", learn: "Learn", work: "Work with us", speaking: "Speaking", start: "Start here", contact: "Contact", waitlist: "Join the waitlist", resources: "Resources" };

function kicker(url) {
  const seg = url.split("/").filter(Boolean);
  if (!seg.length) return "";
  if (seg[0] === "case-studies" && seg.length > 1) return "Case study";
  if (seg[0] === "blog" && seg[1] === "series") return "Blog series";
  if (seg[0] === "blog" && seg.length > 1) return "Blog";
  if (seg[0] === "learn" && seg.length > 1) return "Programme";
  return KICK[seg[0]] || "";
}

export function card({ title, url, sub, root }) {
  const logo = readFileSync(join(root, "src/assets/img/cca-logo-dark.png")).toString("base64");
  const size = title.length > 70 ? 56 : title.length > 42 ? 66 : 78;
  const lines = wrap(title, size, 1040, 4);
  const k = kicker(url);
  const lh = size * 1.08;
  const blockH = lines.length * lh;
  const top = Math.max(190, 300 - blockH / 2);
  let y = top + (k ? 46 : 0);
  const tspans = lines.map((l, i) => `<text x="72" y="${(y + size * 0.85 + i * lh).toFixed(0)}" font-family="Cormorant Garamond" font-weight="700" font-size="${size}" fill="#FEF2EA" stroke="#FEF2EA" stroke-width="1.6" stroke-linejoin="round">${esc(l)}</text>`).join("");
  const subY = y + blockH + 30;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><radialGradient id="g" cx="0.9" cy="0.05" r="0.9"><stop offset="0" stop-color="#4a2c1b"/><stop offset="0.55" stop-color="#2a1a11"/><stop offset="1" stop-color="#1B130E"/></radialGradient></defs>
<rect width="1200" height="630" fill="url(#g)"/>
<rect x="0" y="0" width="14" height="630" fill="#FCCDAC"/>
<image x="72" y="52" width="196" height="70" href="data:image/png;base64,${logo}"/>
${k ? `<text x="72" y="${top + 24}" font-family="Cormorant Garamond" font-weight="600" font-size="32" fill="#E8B48A">${esc(k)}</text>` : ""}
${tspans}
${sub ? `<text x="72" y="${subY}" font-family="Cormorant Garamond" font-weight="500" font-size="34" fill="#F3D9C5">${esc(sub)}</text>` : ""}
<line x1="72" y1="566" x2="1128" y2="566" stroke="#FCCDAC" stroke-opacity="0.35" stroke-width="1.5"/>
<text x="72" y="604" font-family="Cormorant Garamond" font-weight="600" font-size="28" fill="#FCCDAC">confidentcreatoracademy.com</text>
</svg>`;
}

export function render(svg, root, Resvg) {
  const r = new Resvg(svg, { font: { fontFiles: [join(root, "og-assets/CormorantGaramond.ttf")], loadSystemFonts: false, defaultFontFamily: "Cormorant Garamond" }, fitTo: { mode: "width", value: 1200 } });
  return r.render().asPng();
}

export async function buildCards({ dir, results }, root = process.cwd()) {
  let Resvg;
  try { ({ Resvg } = await import("@resvg/resvg-js")); } catch (e) { console.warn("[og] resvg not available, skipping social cards:", e.message); return; }
  const seen = new Set();
  let homeHead = "Become discoverable, trusted and chosen.";
  try { homeHead = JSON.parse(readFileSync(join(root, "src/_data/home.json"), "utf8")).hero.heading || homeHead; } catch {}
  mkdirSync(join(dir.output, "assets/og"), { recursive: true });
  let n = 0;
  for (const r of results || []) {
    const c = r.content;
    if (typeof c !== "string") continue;
    const m = c.match(/property="og:image" content="[^"]*?(\/assets\/og\/[^"]+\.png)"/);
    if (!m || seen.has(m[1])) continue;
    seen.add(m[1]);
    const t = c.match(/property="og:title" content="([^"]*)"/);
    let title = decode(t ? t[1] : "Confident Creator Academy").replace(/\s*\|\s*Confident Creator Academy\s*$/, "");
    let sub = "";
    if (r.url === "/") { title = homeHead; sub = "Training, speaking and advisory in digital marketing"; }
    try {
      writeFileSync(join(dir.output, m[1]), render(card({ title, url: r.url, sub, root }), root, Resvg));
      n++;
    } catch (e) { console.warn("[og] skipped", r.url, e.message); }
  }
  console.log(`[og] ${n} social preview images`);
}
