// Confident Creator Academy — editor additions.
// Adds "Embed a link" and "Embed code" to the post editor, and styles the preview like the site.
import { providerFor, renderEmbed } from "./embeds.js";
import { renderBlock } from "./blocks.js";

const CMS = window.CMS;

const attr = (s) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const unattr = (s) =>
  String(s ?? "").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

const SERVICES =
  "YouTube, Vimeo, Loom, Instagram, TikTok, LinkedIn, Spotify, Apple Podcasts, Google Docs, Sheets, Slides and Forms, Tally or Calendly";

CMS.registerEditorComponent({
  id: "embed",
  label: "Embed a link",
  icon: "smart_display",
  mode: "dialog",
  summary: "{{url}}",
  fields: [
    { name: "url", label: "Link", widget: "string", hint: `Paste a link from ${SERVICES}. Other links show as a plain link.` },
    { name: "caption", label: "Caption", widget: "string", required: false },
  ],
  pattern: /^<div class="cca-embed" data-url="([^"]*)"(?: data-caption="([^"]*)")?><\/div>$/m,
  fromBlock: (m) => ({ url: unattr(m[1]), caption: m[2] ? unattr(m[2]) : "" }),
  toBlock: ({ url = "", caption = "" } = {}) =>
    `<div class="cca-embed" data-url="${attr(String(url).trim())}"${caption ? ` data-caption="${attr(caption)}"` : ""}></div>`,
  toPreview: ({ url = "", caption = "" } = {}) => {
    const box = document.createElement("div");
    if (!url) {
      box.textContent = "Paste a link to embed.";
      box.className = "cca-note";
      return box;
    }
    const hit = providerFor(url);
    box.innerHTML = renderEmbed(url, caption); // renderEmbed escapes every value
    if (!hit) {
      const note = document.createElement("p");
      note.className = "cca-note";
      note.textContent = "This link isn't from a service that can be embedded, so it will show as a link.";
      box.prepend(note);
    }
    return box;
  },
});

CMS.registerEditorComponent({
  id: "embed-code",
  label: "Embed code",
  icon: "code",
  mode: "dialog",
  summary: "Embed code",
  fields: [
    {
      name: "code",
      label: "Embed code",
      widget: "text",
      hint: "Paste the embed code a service gives you (e.g. a form or booking widget). Only use code from services you trust.",
    },
  ],
  pattern: /^<div class="cca-embed-code"><!-- embed:start -->\n([\s\S]*?)\n<!-- embed:end --><\/div>$/m,
  fromBlock: (m) => ({ code: m[1] }),
  toBlock: ({ code = "" } = {}) => {
    // Blank lines would end the block in Markdown, so they are removed.
    const clean = String(code).trim().replace(/\n\s*\n/g, "\n") || "<!-- empty -->";
    return `<div class="cca-embed-code"><!-- embed:start -->\n${clean}\n<!-- embed:end --></div>`;
  },
  toPreview: ({ code = "" } = {}) => {
    const box = document.createElement("div");
    box.className = "cca-note";
    box.textContent = code.trim()
      ? "Embed code: it runs on the live page, not in this preview."
      : "Paste embed code to add it.";
    return box;
  },
});


// ── Editorial blocks: one marker in the text, drawn by the site when it builds. ──
const addBlock = (id, label, icon, fields, note) =>
  CMS.registerEditorComponent({
    id: `cca-${id}`,
    label,
    icon,
    mode: "dialog",
    fields,
    pattern: new RegExp(`^<div class="cca-block" data-type="${id}" data-json="([^"]*)"></div>$`, "m"),
    fromBlock: (m) => { try { return JSON.parse(unattr(m[1])); } catch (e) { return {}; } },
    toBlock: (data = {}) => `<div class="cca-block" data-type="${id}" data-json="${attr(JSON.stringify(data))}"></div>`,
    toPreview: (data = {}) => {
      const box = document.createElement("div");
      box.innerHTML = renderBlock(id, data) || `<p class="cca-note">${note}</p>`;
      return box;
    },
  });

addBlock("callout", "Callout box", "campaign", [
  { name: "kind", label: "Style", widget: "select", default: "note", options: [
    { label: "Note", value: "note" }, { label: "Tip", value: "tip" }, { label: "Watch out", value: "warning" }, { label: "Result", value: "success" } ] },
  { name: "title", label: "Title", widget: "string", required: false, hint: "Optional. The style name is used if empty." },
  { name: "text", label: "Text", widget: "text" },
], "Add the text for the box.");

addBlock("pullquote", "Pull quote", "format_quote", [
  { name: "quote", label: "Quote", widget: "text" },
  { name: "who", label: "Who said it", widget: "string", required: false, hint: "Only add a name for a real quote you have permission to use." },
], "Add the quote.");

addBlock("button", "Button", "smart_button", [
  { name: "label", label: "Button text", widget: "string" },
  { name: "url", label: "Link", widget: "string", hint: "A page on this site such as /learn/ or a full link starting with https://" },
  { name: "style", label: "Look", widget: "select", default: "solid", options: [{ label: "Solid", value: "solid" }, { label: "Outline", value: "outline" }] },
], "Add the button text and link.");

addBlock("takeaways", "Key takeaways", "checklist", [
  { name: "title", label: "Title", widget: "string", required: false, hint: "Optional. Shows Key takeaways if empty." },
  { name: "items", label: "Points", widget: "list", fields: [{ name: "text", label: "Point", widget: "string" }] },
], "Add the points.");

addBlock("stats", "Numbers row", "bar_chart", [
  { name: "items", label: "Numbers (up to four)", widget: "list", max: 4, fields: [
    { name: "value", label: "Number", widget: "string", hint: "For example 3x, 42% or 1,200. Only real figures." },
    { name: "label", label: "What it means", widget: "string" } ] },
], "Add the numbers.");

addBlock("faq", "Questions and answers", "help", [
  { name: "items", label: "Questions", widget: "list", fields: [
    { name: "q", label: "Question", widget: "string" },
    { name: "a", label: "Answer", widget: "text" } ] },
], "Add the questions.");

addBlock("gallery", "Image gallery", "photo_library", [
  { name: "items", label: "Images", widget: "list", fields: [
    { name: "image", label: "Image", widget: "image", choose_url: true },
    { name: "alt", label: "Describe the image", widget: "string", required: false },
    { name: "caption", label: "Caption", widget: "string", required: false } ] },
], "Add the images.");

CMS.registerPreviewStyle(
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap"
);
CMS.registerPreviewStyle(
  `
  body { background:#FEF2EA; color:#080808; font:500 20px/1.65 "Cormorant Garamond", Georgia, serif; }
  h1, h2, h3, h4 { font-family:"Cormorant Garamond", Georgia, serif; color:#231810; font-weight:600; line-height:1.1; }
  a { color:#613D28; }
  blockquote { margin:1.2em 0; padding:4px 0 4px 20px; border-left:3px solid #AE7F62; font-style:italic; color:#231810; }
  hr { border:0; height:1px; background:#AE7F62; width:40%; margin:2em auto; }
  img { max-width:100%; height:auto; border-radius:3px; }
  figure { margin:1.5em 0; } figcaption { color:#625F5D; font-size:16px; margin-top:6px; }
  .embed__frame { width:100%; background:#fbe6d6; border-radius:3px; overflow:hidden; }
  .embed__frame iframe { width:100%; height:100%; border:0; display:block; }
  .embed--narrow .embed__frame { max-width:540px; margin:0 auto; }
  .embed-card { display:block; padding:14px 16px; border:1.5px solid #AE7F62; border-radius:3px; background:#fff; }
  .callout, .takeaways { border-left:4px solid #AE7F62; background:#fff; border-radius:3px; padding:14px 18px; margin:1.2em 0; }
  .callout p { margin:0; } .callout__t { font-weight:700; margin-bottom:4px !important; }
  .callout--tip { border-left-color:#613D28; } .callout--warning { border-left-color:#b45309; } .callout--success { border-left-color:#2f6f4e; }
  .pullquote { text-align:center; margin:1.6em 0; } .pullquote blockquote { border:0; padding:0; font-size:30px; }
  .stats { list-style:none; padding:0; display:flex; gap:20px; flex-wrap:wrap; } .stats li { border-top:3px solid #613D28; padding-top:8px; }
  .stats strong { display:block; font-size:36px; } .prose-btn a { display:inline-block; padding:10px 20px; border:2px solid #613D28; background:#613D28; color:#fff; text-decoration:none; border-radius:3px; }
  .btn--ghost { background:transparent !important; color:#613D28 !important; }
  .faq details { border-bottom:1px solid #AE7F62; padding:10px 0; } .faq summary { font-weight:700; cursor:pointer; }
  .gallery { list-style:none; padding:0; display:grid; grid-template-columns:repeat(2,1fr); gap:8px; } .gallery img { width:100%; }
  .cca-note { padding:12px 14px; border:1.5px dashed #AE7F62; border-radius:6px; color:#613D28; font-size:16px; }
  `,
  { raw: true }
);

// Post preview laid out like the live article, with a line saying whether it is live.
const fmtDate = (v) => {
  const d = new Date(v);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleString("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Africa/Nairobi" });
};
const React = CMS.React;
if (React && React.createElement) {
  const h = React.createElement;
  const PostPreview = ({ entry, widgetFor, getAsset }) => {
    const get = (k) => (entry && entry.getIn ? entry.getIn(["data", k]) : undefined);
    const status = get("status");
    const when = get("date");
    const future = when && new Date(when).getTime() > Date.now();
    const state =
      status !== "published"
        ? "Draft: not on the site."
        : future
          ? `Scheduled: goes live after ${fmtDate(when)} EAT.`
          : "Published: live once saved.";
    let img = get("featured_image");
    if (img && getAsset) {
      try { const a = getAsset(img); img = (a && (a.url || (a.toString && a.toString()))) || img; } catch (e) { /* keep the path */ }
    }
    const day = when ? fmtDate(when).replace(/,? (at )?\d{1,2}:\d{2}.*$/, "") : "";
    return h("article", { className: "pv" },
      h("p", { className: "pv-state" }, state),
      h("p", { className: "pv-meta" }, [day, get("category")].filter(Boolean).join("   ")),
      h("h1", null, get("title") || "Untitled post"),
      get("excerpt") ? h("p", { className: "pv-dek" }, get("excerpt")) : null,
      img ? h("figure", null,
        h("img", { src: String(img), alt: get("featured_alt") || "" }),
        get("featured_caption") ? h("figcaption", null, get("featured_caption")) : null) : null,
      h("div", { className: "pv-body" }, widgetFor("body"))
    );
  };
  CMS.registerPreviewTemplate("blog", PostPreview);
}
CMS.registerPreviewStyle(
  `
  .pv { max-width: 68ch; margin: 0 auto; padding: 8px 4px 40px; }
  .pv h1 { font-size: 42px; margin: 6px 0 12px; }
  .pv-state { display:inline-block; font-size:15px; padding:3px 12px; border-radius:999px; border:1.5px solid #AE7F62; color:#613D28; background:#fff; }
  .pv-meta { color:#625F5D; font-size:17px; margin:14px 0 0; white-space:pre; }
  .pv-dek { font-size:23px; color:#625F5D; margin:0 0 10px; }
  .pv-body { font-size:21px; line-height:1.68; }
  `,
  { raw: true }
);

CMS.init();
