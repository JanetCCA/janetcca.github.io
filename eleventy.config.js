// Confident Creator Academy — site build.
// You never need to edit this file. Content lives in src/_data (pages, settings)
// and src/blog (posts), and is edited at /admin.

import { renderEmbed, renderEmbedCode } from "./src/admin/embeds.js";

const WPM = 200;

/** A post is live when it is marked published and its publish date has arrived. */
export function isLive(data, now = new Date()) {
  if (!data) return false;
  if ((data.status || "draft") !== "published") return false;
  const d = data.date instanceof Date ? data.date : new Date(data.date);
  if (Number.isNaN(d.getTime())) return false;
  return d.getTime() <= now.getTime();
}

const slugify = (s) =>
  String(s || "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const stripHtml = (s) => String(s || "").replace(/<[^>]*>/g, " ");

export default function (eleventyConfig) {
  const BUILD_TIME = new Date();

  eleventyConfig.addPassthroughCopy({ "src/assets/js": "assets/js" });
  eleventyConfig.addPassthroughCopy({ "src/assets/fonts": "assets/fonts" });
  eleventyConfig.addPassthroughCopy({ "src/assets/img": "assets/img" });
  eleventyConfig.addPassthroughCopy({ "src/assets/css/site.css": "assets/css/site.css" });
  eleventyConfig.addPassthroughCopy({ "src/uploads": "uploads" });
  eleventyConfig.addPassthroughCopy({ "src/admin/config.yml": "admin/config.yml" });
  eleventyConfig.addPassthroughCopy({ "src/admin/cms.js": "admin/cms.js" });
  eleventyConfig.addPassthroughCopy({ "src/admin/embeds.js": "admin/embeds.js" });
  eleventyConfig.addPassthroughCopy({ "src/CNAME": "CNAME" });
  eleventyConfig.addPassthroughCopy({ "src/robots.txt": "robots.txt" });
  eleventyConfig.addPassthroughCopy({ "src/.nojekyll": ".nojekyll" });

  // Blog posts: drafts and future-dated posts are never written to the site.
  eleventyConfig.addGlobalData("eleventyComputed.permalink", () => (data) => {
    if (data.page && data.page.inputPath && data.page.inputPath.includes("/blog/") && data.page.inputPath.endsWith(".md")) {
      if (!isLive(data, BUILD_TIME)) return false;
      const slug = slugify(data.url_slug) || data.page.fileSlug;
      return `/blog/${slug}/`;
    }
    return data.permalink;
  });
  eleventyConfig.addGlobalData("eleventyComputed.eleventyExcludeFromCollections", () => (data) => {
    if (data.page && data.page.inputPath && data.page.inputPath.includes("/blog/") && data.page.inputPath.endsWith(".md")) {
      return !isLive(data, BUILD_TIME);
    }
    return data.eleventyExcludeFromCollections;
  });

  eleventyConfig.addCollection("posts", (api) =>
    api
      .getFilteredByGlob("src/blog/*.md")
      .filter((p) => isLive(p.data, BUILD_TIME))
      .sort((a, b) => b.date - a.date)
  );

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
    const tags = new Set((current.data.post_tags || []).map((t) => slugify(t)));
    return posts
      .filter((p) => p.url !== current.url)
      .map((p) => {
        let score = 0;
        if (cat && (p.data.category || "").trim() === cat) score += 2;
        (p.data.post_tags || []).forEach((t) => { if (tags.has(slugify(t))) score += 1; });
        return { p, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || b.p.date - a.p.date)
      .slice(0, n)
      .map((x) => x.p);
  });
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
  eleventyConfig.addFilter("year", () => String(BUILD_TIME.getFullYear()));
  eleventyConfig.addFilter("jsonld", (obj) => JSON.stringify(obj).replace(/</g, "\\u003c"));
  eleventyConfig.addFilter("isExternal", (u) => /^https?:\/\//i.test(String(u || "")));

  // ── embeds: posts contain <div class="cca-embed" data-url="…"></div> markers
  // written by the editor; they become players here, at build time.
  eleventyConfig.addTransform("embeds", function (content) {
    if (!(this.page.outputPath || "").endsWith(".html")) return content;
    return content
      .replace(/<div class="cca-embed" data-url="([^"]*)"(?: data-caption="([^"]*)")?><\/div>/g,
        (_, url, cap) => renderEmbed(decode(url), cap ? decode(cap) : ""))
      .replace(/<div class="cca-embed-code"><!-- embed:start -->\n?([\s\S]*?)\n?<!-- embed:end --><\/div>/g,
        (_, code) => renderEmbedCode(code));
  });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: false, // post text is never run as code
    htmlTemplateEngine: "njk",
    templateFormats: ["njk", "md"],
  };
}

function decode(s) {
  return String(s)
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}
