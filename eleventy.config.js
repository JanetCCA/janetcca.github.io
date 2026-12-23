// Confident Creator Academy — site build.
// You never need to edit this file. Content lives in src/_data (pages, settings)
// and src/blog (posts), and is edited at /admin.

import { renderEmbed, renderEmbedCode } from "./src/admin/embeds.js";
import { renderBlock } from "./src/admin/blocks.js";
import { readFileSync } from "node:fs";
import { ogPath, buildCards } from "./og.js";

const WPM = 200;

/** A post is live when it is marked published and its publish date has arrived. */
export function isLive(data, now = new Date()) {
  if (!data) return false;
  if ((data.status || "draft") !== "published") return false;
  const d = data.date instanceof Date ? data.date : new Date(data.date);
  if (Number.isNaN(d.getTime())) return false;
  return d.getTime() <= now.getTime();
}

/** When a post last changed: its "Updated" date if that is after publishing and not in the future. */
export function modified(data, date, now = new Date()) {
  const d = new Date(date), u = data && data.updated ? new Date(data.updated) : null;
  return u && !Number.isNaN(u.getTime()) && u > d && u <= now ? u : d;
}

/** Home > section > page, for search engines. Returns null for top-level pages. */
const SECTIONS = { blog: "Blog", "case-studies": "Results", work: "Work with us", learn: "Learn with us", speaking: "Speaking" };
export function crumbs(url, name, base) {
  const parts = String(url || "").split("/").filter(Boolean);
  if (parts.length < 2 || !SECTIONS[parts[0]] || !name) return null;
  if (parts[0] === "blog" && (parts[1] === "page" || parts[1] === "series")) return null; // series pages carry their own
  const root = String(base || "").replace(/\/$/, "");
  const list = [["Home", "/"], [SECTIONS[parts[0]], `/${parts[0]}/`], [String(name).split(" | ")[0], url]];
  return { "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: list.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: root + u })) };
}

const slugify = (s) =>
  String(s || "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const stripHtml = (s) => String(s || "").replace(/<[^>]*>/g, " ");

const isEngagement = (d) =>
  !!(d && d.page && d.page.inputPath && d.page.inputPath.includes("/engagements/") && d.page.inputPath.endsWith(".md"));

// Programmes live in src/_data/programmes, one file each, with their sessions inside.
const LIVE = ["upcoming", "registration_open", "registration_closed", "in_progress"];
const STATUS = {
  upcoming: "Coming soon", registration_open: "Registration open", registration_closed: "Registration closed",
  in_progress: "In progress", completed: "Completed", archived: "Archived",
};
const SESSION_STATUS = { rescheduled: "Rescheduled", cancelled: "Cancelled", done: "Done" };
const sessionEnd = (s) => new Date(s.starts).getTime() + (Number(s.duration_minutes) || 90) * 60e3;
const progList = (obj) =>
  Object.entries(obj || {})
    .map(([slug, p]) => ({
      slug, ...p,
      sessions: [...((p && p.sessions) || [])].filter((s) => s && s.starts)
        .sort((a, b) => new Date(a.starts) - new Date(b.starts)),
    }))
    .sort((a, b) => String(a.start_date || "").localeCompare(String(b.start_date || "")));
const SOCIAL = {
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 9h3.3v11H5zM6.6 3.5a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zM10.4 9h3.2v1.5c.5-.9 1.6-1.8 3.3-1.8 3.5 0 4.1 2.3 4.1 5.2V20h-3.3v-5.4c0-1.3 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V20h-3.4z"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.2 3c.4 2.6 2 4.2 4.4 4.4v3.2a7.6 7.6 0 0 1-4.3-1.4v6.4c0 3.5-2.8 6.2-6.2 6.2S3.8 19 3.8 15.6c0-3.6 3.1-6.4 6.7-6v3.3c-1.7-.4-3.5.9-3.5 2.7a2.9 2.9 0 0 0 2.9 2.9c1.7 0 2.9-1.3 2.9-3V3h3.4z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.6 21.5v-7.6h2.6l.4-3.1h-3V8.9c0-.9.3-1.5 1.5-1.5h1.6V4.6c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.3H7.9v3.1h2.6v7.6z"/></svg>',
  youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.3 5 12 5 12 5s-6.3 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.7 19 12 19 12 19s6.3 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z"/></svg>',
};

export default function (eleventyConfig) {
  const BUILD_TIME = new Date();

  eleventyConfig.addPassthroughCopy({ "src/assets/js": "assets/js" });
  eleventyConfig.addPassthroughCopy({ "src/assets/fonts": "assets/fonts" });
  eleventyConfig.addPassthroughCopy({ "src/assets/img": "assets/img" });
  eleventyConfig.addPassthroughCopy({ "src/assets/video": "assets/video" });
  eleventyConfig.addPassthroughCopy({ "src/assets/brand": "assets/brand" });
  eleventyConfig.addPassthroughCopy({ "src/assets/icons": "assets/icons" });
  eleventyConfig.addPassthroughCopy({ "src/assets/icons": "assets/icons" });
  eleventyConfig.addPassthroughCopy({ "src/assets/css/site.css": "assets/css/site.css" });
  eleventyConfig.addPassthroughCopy({ "src/assets/css/footer.css": "assets/css/footer.css" });
  eleventyConfig.addPassthroughCopy({ "src/assets/css/student.css": "assets/css/student.css" });
  eleventyConfig.addPassthroughCopy({ "src/uploads": "uploads" });
  eleventyConfig.addPassthroughCopy({ "src/admin/config.yml": "admin/config.yml" });
  eleventyConfig.addPassthroughCopy({ "src/admin/cms.js": "admin/cms.js" });
  eleventyConfig.addPassthroughCopy({ "src/admin/embeds.js": "admin/embeds.js" });
  eleventyConfig.addPassthroughCopy({ "src/admin/blocks.js": "admin/blocks.js" });
  eleventyConfig.addPassthroughCopy({ "src/CNAME": "CNAME" });
  eleventyConfig.addPassthroughCopy({ "src/robots.txt": "robots.txt" });
  eleventyConfig.addPassthroughCopy({ "src/google0135eb0e94aa5767.html": "google0135eb0e94aa5767.html" });
  eleventyConfig.addPassthroughCopy({ "src/29de36f8fac8bb53356bab07a240675c.txt": "29de36f8fac8bb53356bab07a240675c.txt" }); // IndexNow key: lets us tell Bing about new pages
  eleventyConfig.addPassthroughCopy({ "src/.nojekyll": ".nojekyll" });

  // Blog posts: drafts and future-dated posts are never written to the site.
  eleventyConfig.addGlobalData("eleventyComputed.permalink", () => (data) => {
    if (data.page && data.page.inputPath && data.page.inputPath.includes("/blog/") && data.page.inputPath.endsWith(".md")) {
      if (!isLive(data, BUILD_TIME)) return false;
      const slug = slugify(data.url_slug) || data.page.fileSlug;
      return `/blog/${slug}/`;
    }
    if (isEngagement(data)) return data.published === true ? `/speaking/${slugify(data.page.fileSlug)}/` : false;
    return data.permalink;
  });
  eleventyConfig.addGlobalData("eleventyComputed.eleventyExcludeFromCollections", () => (data) => {
    if (data.page && data.page.inputPath && data.page.inputPath.includes("/blog/") && data.page.inputPath.endsWith(".md")) {
      return !isLive(data, BUILD_TIME);
    }
    if (isEngagement(data)) return data.published !== true;
    return data.eleventyExcludeFromCollections;
  });

  eleventyConfig.addCollection("posts", (api) =>
    api
      .getFilteredByGlob("src/blog/*.md")
      .filter((p) => isLive(p.data, BUILD_TIME))
      .sort((a, b) => b.date - a.date)
  );

  const isCase = (p) => (p.data.kind || "article") === "case-study";
  eleventyConfig.addCollection("articles", (api) =>
    api.getFilteredByGlob("src/blog/*.md").filter((p) => isLive(p.data, BUILD_TIME) && !isCase(p))
      .sort((a, b) => (b.data.featured ? 1 : 0) - (a.data.featured ? 1 : 0) || b.date - a.date));
  eleventyConfig.addCollection("caseStudies", (api) =>
    api.getFilteredByGlob("src/blog/*.md").filter((p) => isLive(p.data, BUILD_TIME) && isCase(p)).sort((a, b) => b.date - a.date));

  eleventyConfig.addCollection("postCategories", (api) => {
    const map = new Map();
    api.getFilteredByGlob("src/blog/*.md")
      .filter((p) => isLive(p.data, BUILD_TIME))
      .forEach((p) => {
        const c = (p.data.category || "").trim();
        if (!c) return;
        const key = slugify(c);
        if (!map.has(key)) map.set(key, { name: c, slug: key, posts: [] });
        map.get(key).posts.push(p);
      });
    return [...map.values()].map((c) => ({ ...c, posts: c.posts.sort((a, b) => b.date - a.date) }));
  });

  // The recurring series (set under Pages → Blog series). Each lists its live articles, newest first.
  eleventyConfig.addCollection("seriesList", (api) => {
    let defs = [];
    try { defs = JSON.parse(readFileSync("src/_data/blogseries.json", "utf8")).series || []; } catch (e) { defs = []; }
    const posts = api.getFilteredByGlob("src/blog/*.md").filter((p) => isLive(p.data, BUILD_TIME) && !isCase(p));
    return defs.filter((d) => d && d.name).map((d) => ({
      ...d,
      slug: d.slug || slugify(d.name),
      posts: posts.filter((p) => (p.data.series || "").trim() === d.name).sort((a, b) => b.date - a.date),
    }));
  });

  // CCA's five focus areas (set under Pages → Focus areas). Each lists its live articles and case studies.
  eleventyConfig.addCollection("pillarList", (api) => {
    let defs = [];
    try { defs = JSON.parse(readFileSync("src/_data/pillars.json", "utf8")).pillars || []; } catch (e) { defs = []; }
    const posts = api.getFilteredByGlob("src/blog/*.md").filter((p) => isLive(p.data, BUILD_TIME));
    return defs.filter((d) => d && d.name).map((d) => ({
      ...d,
      slug: d.slug || slugify(d.name),
      posts: posts.filter((p) => (p.data.pillar || "").trim() === d.name).sort((a, b) => b.date - a.date),
    })).filter((d) => d.posts.length);
  });

  eleventyConfig.addCollection("postTags", (api) => {
    const map = new Map();
    api.getFilteredByGlob("src/blog/*.md")
      .filter((p) => isLive(p.data, BUILD_TIME))
      .forEach((p) => {
        (p.data.post_tags || []).forEach((t) => {
          const name = String(t || "").trim();
          if (!name) return;
          const key = slugify(name);
          if (!map.has(key)) map.set(key, { name, slug: key, posts: [] });
          map.get(key).posts.push(p);
        });
      });
    return [...map.values()].map((t) => ({ ...t, posts: t.posts.sort((a, b) => b.date - a.date) }));
  });

  eleventyConfig.addCollection("engagements", (api) =>
    api.getFilteredByGlob("src/engagements/*.md").filter((p) => p.data.published === true).sort((a, b) => b.date - a.date)
  );
  eleventyConfig.addCollection("programmes", (api) => {
    const all = api.getAll();
    return progList(all.length ? all[0].data.programmes : {}).filter((p) => p.status !== "archived");
  });

  // ── programmes and sessions ──
  const isOver = (p) => p.sessions.length > 0 && p.sessions.every((s) => sessionEnd(s) < BUILD_TIME.getTime());
  const liveOf = (obj) => progList(obj).filter((p) => LIVE.includes(p.status) && !isOver(p));
  eleventyConfig.addFilter("liveProgrammes", liveOf);
  eleventyConfig.addFilter("pastProgrammes", (obj) =>
    progList(obj).filter((p) => p.status === "completed" || (LIVE.includes(p.status) && isOver(p))).reverse());
  eleventyConfig.addFilter("featuredProgramme", (obj) => { const l = liveOf(obj); return l.find((p) => p.featured) || l[0] || null; });
  eleventyConfig.addFilter("liveWithSessions", (obj) =>
    liveOf(obj).map((p) => ({ ...p, sessions: p.sessions.filter((s) => sessionEnd(s) > BUILD_TIME.getTime()) }))
      .filter((p) => p.sessions.length));
  eleventyConfig.addFilter("otherPosts", (arr, url, n = 3) => (arr || []).filter((p) => p.url !== url).slice(0, n));
  eleventyConfig.addFilter("without", (arr, item) => (arr || []).filter((p) => !item || p.slug !== item.slug));
  eleventyConfig.addFilter("statusLabel", (s) => STATUS[s] || "");
  eleventyConfig.addFilter("sessionStatus", (s) => SESSION_STATUS[s] || "");
  eleventyConfig.addFilter("canRegister", (p) => !!(p && p.register_url && ["upcoming", "registration_open"].includes(p.status)));
  eleventyConfig.addFilter("sessionDate", (d) =>
    new Date(d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Nairobi" }));
  eleventyConfig.addFilter("sessionTime", (s) => {
    const f = (x) => new Date(x).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Africa/Nairobi" });
    return `${f(s.starts)} to ${f(sessionEnd(s))} EAT`;
  });
  eleventyConfig.addFilter("yearOf", (d) => new Date(d).toLocaleDateString("en-GB", { year: "numeric", timeZone: "Africa/Nairobi" }));
  eleventyConfig.addFilter("publishedTopics", (obj) =>
    Object.values(obj || {}).filter((t) => t && t.title && t.published !== false)
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0) || String(a.title).localeCompare(String(b.title))));
  eleventyConfig.addFilter("socialIcon", (name) => SOCIAL[String(name || "").toLowerCase().replace(/[^a-z]/g, "")] || "");
  eleventyConfig.addFilter("embed", (url, caption) => renderEmbed(url, caption || ""));

  // ── filters ─────────────────────────────────────────
  eleventyConfig.addFilter("slug", slugify);
  eleventyConfig.addFilter("head", (arr, n) => (arr || []).slice(0, n));
  eleventyConfig.addFilter("readingTime", (html) => {
    const words = stripHtml(html).trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / WPM));
  });
  eleventyConfig.addFilter("dateLong", (d) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Nairobi" })
  );
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString());
  eleventyConfig.addFilter("rfc822", (d) => new Date(d).toUTCString());
  eleventyConfig.addFilter("absUrl", (path, base) => {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;
    return String(base || "").replace(/\/$/, "") + (path.startsWith("/") ? path : "/" + path);
  });
  eleventyConfig.addFilter("excerpt", (post) => {
    if (post.data && post.data.excerpt) return post.data.excerpt;
    const text = stripHtml(post.content || "").replace(/\s+/g, " ").trim();
    return text.length > 180 ? text.slice(0, 177).replace(/\s+\S*$/, "") + "…" : text;
  });
  eleventyConfig.addFilter("related", (posts, current, n = 3) => {
    if (!current || !posts) return [];
    const cat = (current.data.category || "").trim();
    const pillar = (current.data.pillar || "").trim();
    const tags = new Set((current.data.post_tags || []).map((t) => slugify(t)));
    // Articles chosen by hand in the editor come first; the rest are matched automatically.
    const picks = (current.data.related_posts || []).map((s) => String(s || "").trim());
    const chosen = picks.map((s) => posts.find((p) => p.fileSlug === s && p.url !== current.url)).filter(Boolean);
    const auto = posts
      .filter((p) => p.url !== current.url && !chosen.includes(p))
      .map((p) => {
        let score = 0;
        if (cat && (p.data.category || "").trim() === cat) score += 2;
        if (pillar && (p.data.pillar || "").trim() === pillar) score += 2;
        (p.data.post_tags || []).forEach((t) => { if (tags.has(slugify(t))) score += 1; });
        return { p, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || b.p.date - a.p.date)
      .map((x) => x.p);
    return [...chosen, ...auto].slice(0, n);
  });
  // The date a post last changed: its "Updated" date when that is later than its publish date.
  eleventyConfig.addFilter("lastChanged", (p) => modified(p.data, p.date));
  eleventyConfig.addFilter("newest", (posts) =>
    (posts || []).reduce((m, p) => { const d = modified(p.data, p.date); return !m || d > m ? d : m; }, null));
  eleventyConfig.addFilter("crumbs", crumbs);
  eleventyConfig.addFilter("upcoming", (items) => {
    const now = BUILD_TIME.getTime();
    return (items || [])
      .filter((s) => s && s.starts && new Date(s.starts).getTime() > now - 3 * 3600e3)
      .sort((a, b) => new Date(a.starts) - new Date(b.starts));
  });
  eleventyConfig.addFilter("sessionWhen", (d) =>
    new Date(d).toLocaleString("en-GB", {
      weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
      hour12: true, timeZone: "Africa/Nairobi",
    }) + " EAT"
  );
  // Menu and homepage links to Resources stay hidden until the library has something in it.
  eleventyConfig.addFilter("isHere", (item, here) => [item, ...(item.children || [])].some((i) => i.url && (i.url === "/" ? here === "/" : String(here || "").startsWith(i.url))));
  eleventyConfig.addFilter("flatMenu", (items) => (items || []).flatMap((i) => [i, ...(i.children || [])]).filter((i) => i.url));
  eleventyConfig.addFilter("isHere", (item, here) => [item, ...(item.children || [])].some((i) => i.url && (i.url === "/" ? here === "/" : String(here || "").startsWith(i.url))));
  eleventyConfig.addFilter("flatMenu", (items) => (items || []).flatMap((i) => [i, ...(i.children || [])]).filter((i) => i.url));
  const hideEmpty = (url, nPosts, nRes) => url === "/resources/" && !nRes;
  eleventyConfig.addFilter("liveLinks", (items, nPosts, nRes, key = "label") =>
    (items || []).filter((i) => i && String(i[key] || "").trim() && !hideEmpty(i.url, nPosts, nRes)));
  eleventyConfig.addFilter("homeChannels", (chans) =>
    (chans || []).filter((c) => c && c.show_on_home !== false && String(c.url || "").trim()));
  eleventyConfig.addFilter("uniqueKinds", (items) =>
    [...new Set((items || []).map((i) => String(i.kind || "").trim()).filter(Boolean))]);
  eleventyConfig.addFilter("visible", (items) => (items || []).filter((i) => i && i.show !== false));
  eleventyConfig.addFilter("filled", (items, key) => (items || []).filter((i) => i && String(i[key] || "").trim()));
  eleventyConfig.addFilter("fontsHref", (brand) => {
    const fams = [...new Set([brand.heading_font, brand.body_font].filter(Boolean))];
    const q = fams.map((f) => "family=" + encodeURIComponent(f).replace(/%20/g, "+") + ":ital,wght@0,400;0,500;0,600;0,700;1,400;1,500").join("&");
    return "https://fonts.googleapis.com/css2?" + q + "&display=swap";
  });
  // Offer ladder: tiers live in src/_data/offers.json and are edited at /admin.
  eleventyConfig.addFilter("offersFor", (tiers, place) =>
    (tiers || []).filter((t) => t && String(t.name || "").trim() && t.show !== false && (t.show_on || []).includes(place)));
  eleventyConfig.addFilter("offerStages", (tiers) => {
    const order = [];
    const by = {};
    (tiers || []).filter((t) => t && String(t.name || "").trim() && t.show !== false).forEach((t) => {
      const k = String(t.stage || "More").trim() || "More";
      if (!by[k]) { by[k] = []; order.push(k); }
      by[k].push(t);
    });
    return order.map((k) => ({ stage: k, tiers: by[k] }));
  });
  eleventyConfig.addFilter("offerNames", (tiers) => {
    const o = {};
    (tiers || []).forEach((t) => { if (t && t.id && t.name) o[t.id] = t.name; });
    return JSON.stringify(o).replace(/</g, "\\u003c");
  });
  eleventyConfig.addFilter("year", () => String(BUILD_TIME.getFullYear()));
  // Adds anchors to headings and builds a contents list for long articles.
  eleventyConfig.addFilter("withHeadings", (html) => {
    const used = new Set();
    const toc = [];
    const out = String(html || "").replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, lvl, inner) => {
      const text = stripHtml(inner).replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
      let id = slugify(text) || "section";
      let n = 2; const base = id;
      while (used.has(id)) id = base + "-" + n++;
      used.add(id);
      if (lvl === "2") toc.push({ id, text });
      return `<h${lvl} id="${id}">${inner}</h${lvl}>`;
    });
    return { html: out, toc };
  });
  eleventyConfig.addFilter("jsonld", (obj) => JSON.stringify(obj).replace(/</g, "\\u003c"));
  eleventyConfig.addFilter("isExternal", (u) => /^https?:\/\//i.test(String(u || "")));

  // ── embeds: posts contain <div class="cca-embed" data-url="…"></div> markers
  // written by the editor; they become players here, at build time.
  eleventyConfig.addTransform("embeds", function (content) {
    if (!(this.page.outputPath || "").endsWith(".html")) return content;
    return content
      .replace(/<div class="cca-embed" data-url="([^"]*)"(?: data-caption="([^"]*)")?><\/div>/g,
        (_, url, cap) => renderEmbed(decode(url), cap ? decode(cap) : ""))
      .replace(/<div class="cca-block" data-type="([a-z]+)" data-json="([^"]*)"><\/div>/g, (_, type, json) => {
        try { return renderBlock(type, JSON.parse(decode(json))); } catch (e) { return ""; }
      })
      .replace(/<div class="cca-embed-code"><!-- embed:start -->\n?([\s\S]*?)\n?<!-- embed:end --><\/div>/g,
        (_, code) => renderEmbedCode(code));
  });

  // Homepage "Fresh from the desk": first in-article graphic of a post, and whether it is new.
  eleventyConfig.addFilter("coverImg", (p) => {
    const m = String((p && p.rawInput) || "").match(/(\/assets\/img\/(?:blog|proof)\/[a-z0-9-]+\.webp)/i);
    return m ? m[1] : "";
  });
  eleventyConfig.addFilter("isNew", (d) => d && (BUILD_TIME - new Date(d)) < 14 * 864e5);
  eleventyConfig.addFilter("ogPath", ogPath);
  eleventyConfig.on("eleventy.after", async (data) => { try { await buildCards(data); } catch (e) { console.warn("[og] failed:", e.message); } });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: false, // post text is never run as code
    htmlTemplateEngine: "njk",
    templateFormats: ["njk", "md", "11ty.js"],
  };
}

function decode(s) {
  return String(s)
    .replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"').replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}
