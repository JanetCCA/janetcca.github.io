// Turns a pasted link into an embedded player.
// Shared by the site build and the editor preview, so both show the same thing.

const esc = (s) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const PROVIDERS = [
  { name: "YouTube", test: /(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/i,
    src: (m) => `https://www.youtube-nocookie.com/embed/${m[1]}`, ratio: "16 / 9" },
  { name: "Vimeo", test: /vimeo\.com\/(?:video\/)?(\d+)/i,
    src: (m) => `https://player.vimeo.com/video/${m[1]}`, ratio: "16 / 9" },
  { name: "Loom", test: /loom\.com\/(?:share|embed)\/(\w+)/i,
    src: (m) => `https://www.loom.com/embed/${m[1]}`, ratio: "16 / 9" },
  { name: "Instagram", test: /instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/i,
    src: (m) => `https://www.instagram.com/${m[1]}/${m[2]}/embed`, height: 640, narrow: true },
  { name: "TikTok", test: /tiktok\.com\/@[\w.-]+\/video\/(\d+)/i,
    src: (m) => `https://www.tiktok.com/embed/v2/${m[1]}`, height: 760, narrow: true },
  { name: "LinkedIn", test: /linkedin\.com\/(?:embed\/)?(?:feed\/update\/)(urn:li:(?:activity|share|ugcPost):\d+)/i,
    src: (m) => `https://www.linkedin.com/embed/feed/update/${m[1]}`, height: 600, narrow: true },
  { name: "LinkedIn", test: /linkedin\.com\/posts\/[^?#]*?-(activity|share|ugcPost)-(\d+)/i,
    src: (m) => `https://www.linkedin.com/embed/feed/update/urn:li:${m[1]}:${m[2]}`, height: 600, narrow: true },
  { name: "Spotify", test: /open\.spotify\.com\/(?:intl-[\w-]+\/)?(episode|show|track|playlist|album)\/(\w+)/i,
    src: (m) => `https://open.spotify.com/embed/${m[1]}/${m[2]}`,
    height: (m) => (m[1] === "episode" || m[1] === "track" ? 152 : 352) },
  { name: "Apple Podcasts", test: /podcasts\.apple\.com\/(\S+)/i,
    src: (m) => `https://embed.podcasts.apple.com/${m[1]}`,
    height: (m) => (/[?&]i=\d+/.test(m[1]) ? 175 : 450) },
  { name: "Google Docs", test: /docs\.google\.com\/document\/d\/([\w-]+)/i,
    src: (m) => `https://docs.google.com/document/d/${m[1]}/preview`, height: 720 },
  { name: "Google Sheets", test: /docs\.google\.com\/spreadsheets\/d\/([\w-]+)/i,
    src: (m) => `https://docs.google.com/spreadsheets/d/${m[1]}/preview`, height: 560 },
  { name: "Google Slides", test: /docs\.google\.com\/presentation\/d\/([\w-]+)/i,
    src: (m) => `https://docs.google.com/presentation/d/${m[1]}/embed`, ratio: "16 / 9" },
  { name: "Google Forms", test: /docs\.google\.com\/forms\/d\/(e\/)?([\w-]+)/i,
    src: (m) => `https://docs.google.com/forms/d/${m[1] || ""}${m[2]}/viewform?embedded=true`, height: 820 },
  { name: "Tally", test: /tally\.so\/(?:r|embed)\/([\w-]+)/i,
    src: (m) => `https://tally.so/embed/${m[1]}?alignLeft=1&hideTitle=1&transparentBackground=1`, height: 560 },
  { name: "Calendly", test: /(calendly\.com\/[^?#\s"]+)/i,
    src: (m) => `https://${m[1]}?hide_gdpr_banner=1`, height: 760 },
];

/** Which service a link belongs to, or null. */
export function providerFor(url) {
  const u = String(url || "").trim();
  for (const p of PROVIDERS) {
    const m = u.match(p.test);
    if (m) return { provider: p, match: m };
  }
  return null;
}

/** HTML for an embedded link. Unknown or unsafe links become a plain link, never a broken box. */
export function renderEmbed(url, caption = "") {
  const u = String(url || "").trim();
  if (!u) return "";
  if (!/^https:\/\//i.test(u)) {
    // Only web links become links; anything else is shown as plain text.
    return /^http:\/\//i.test(u)
      ? `<p class="embed-link"><a href="${esc(u)}" rel="noopener">${esc(u)}</a></p>`
      : `<p class="embed-link">${esc(u)}</p>`;
  }
  const hit = providerFor(u);
  const cap = caption ? `<figcaption>${esc(caption)}</figcaption>` : "";
  if (!hit) {
    return `<figure class="embed embed--link"><a class="embed-card" href="${esc(u)}" rel="noopener">${esc(caption || u)}</a></figure>`;
  }
  const { provider: p, match: m } = hit;
  const src = p.src(m);
  const h = typeof p.height === "function" ? p.height(m) : p.height;
  const size = p.ratio ? `aspect-ratio:${p.ratio}` : `height:${h}px`;
  const kind = p.name.toLowerCase().replace(/[^a-z]+/g, "-");
  const title = caption ? `${p.name}: ${caption}` : `${p.name} embed`;
  return (
    `<figure class="embed embed--${kind}${p.narrow ? " embed--narrow" : ""}">` +
    `<div class="embed__frame" style="${size}">` +
    `<iframe src="${esc(src)}" title="${esc(title)}" loading="lazy" ` +
    `allow="autoplay; encrypted-media; picture-in-picture; clipboard-write; fullscreen" allowfullscreen ` +
    `referrerpolicy="strict-origin-when-cross-origin"></iframe></div>${cap}</figure>`
  );
}

/** Embed code pasted from a service (e.g. a form or a booking widget). Kept as written. */
export function renderEmbedCode(code) {
  const c = String(code || "").trim();
  return c ? `<div class="embed embed--code">${c}</div>` : "";
}
