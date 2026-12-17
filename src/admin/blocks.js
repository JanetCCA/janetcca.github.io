// Editorial blocks for posts and case studies: callouts, pull quotes, buttons,
// key takeaways, stat rows, FAQs and galleries.
// Shared by the site build and the editor preview, so both show the same thing.
// Every value is escaped, so nothing typed in the editor can break the page.

const esc = (s) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const lines = (s) => esc(s).replace(/\r?\n/g, "<br>");
const list = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const safeUrl = (u) => {
  const v = String(u || "").trim();
  return /^(https?:\/\/|\/|mailto:|tel:|#)/i.test(v) ? v : "";
};

const KINDS = { note: "Note", tip: "Tip", warning: "Watch out", success: "Result" };

export const BLOCK_TYPES = ["callout", "pullquote", "button", "takeaways", "stats", "faq", "gallery", "shot"];

export function renderBlock(type, data = {}) {
  switch (type) {
    case "callout": {
      const kind = KINDS[data.kind] ? data.kind : "note";
      const title = data.title || KINDS[kind];
      return `<aside class="callout callout--${kind}"><p class="callout__t">${esc(title)}</p><p>${lines(data.text)}</p></aside>`;
    }
    case "pullquote": {
      if (!String(data.quote || "").trim()) return "";
      const who = data.who ? `<figcaption>${esc(data.who)}</figcaption>` : "";
      return `<figure class="pullquote"><blockquote><p>${lines(data.quote)}</p></blockquote>${who}</figure>`;
    }
    case "button": {
      const href = safeUrl(data.url);
      if (!href || !String(data.label || "").trim()) return "";
      const ext = /^https?:\/\//i.test(href) ? ' rel="noopener"' : "";
      const cls = data.style === "outline" ? "btn btn--ghost" : "btn";
      return `<p class="prose-btn"><a class="${cls}" href="${esc(href)}"${ext}>${esc(data.label)}</a></p>`;
    }
    case "takeaways": {
      const items = list(data.items).map((i) => (typeof i === "string" ? i : i && i.text)).filter(Boolean);
      if (!items.length) return "";
      return `<aside class="takeaways"><p class="callout__t">${esc(data.title || "Key takeaways")}</p><ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></aside>`;
    }
    case "stats": {
      const items = list(data.items).filter((i) => i && String(i.value || "").trim()).slice(0, 4);
      if (!items.length) return "";
      return `<ul class="stats">${items.map((i) => `<li><strong>${esc(i.value)}</strong><span>${esc(i.label || "")}</span></li>`).join("")}</ul>`;
    }
    case "faq": {
      const items = list(data.items).filter((i) => i && String(i.q || "").trim());
      if (!items.length) return "";
      const ld = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((i) => ({ "@type": "Question", name: String(i.q), acceptedAnswer: { "@type": "Answer", text: String(i.a || "") } })) }).replace(/</g, "\\u003c");
      return `<div class="faq">${items.map((i) => `<details><summary>${esc(i.q)}</summary><p>${lines(i.a)}</p></details>`).join("")}</div><script type="application/ld+json">${ld}</script>`;
    }
    case "gallery": {
      const items = list(data.items).filter((i) => i && safeUrl(i.image));
      if (!items.length) return "";
      return `<ul class="gallery gallery--${Math.min(3, Math.max(2, items.length))}">${items
        .map((i) => `<li><img src="${esc(safeUrl(i.image))}" alt="${esc(i.alt || "")}" loading="lazy">${i.caption ? `<span>${esc(i.caption)}</span>` : ""}</li>`)
        .join("")}</ul>`;
    }
    case "shot": {
      // A screenshot placed inside the story, right where it is discussed, with a plain caption.
      const src = safeUrl(data.image);
      if (!src) return "";
      const size = Number(data.w) && Number(data.h) ? ` width="${Number(data.w)}" height="${Number(data.h)}"` : "";
      const cap = data.caption ? `<figcaption>${esc(data.caption)}</figcaption>` : "";
      return `<figure class="cs-shot"><img src="${esc(src)}" alt="${esc(data.alt || "")}" loading="lazy"${size}>${cap}</figure>`;
    }
    default:
      return "";
  }
}
