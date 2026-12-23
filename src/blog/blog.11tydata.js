// Settings shared by every blog post. You never need to edit this file.
import { isLive, modified } from "../../eleventy.config.js";

// The article's own opening, as plain text, for search results when no summary was written.
function opening(d, max = 158) {
  const raw = String((d.page && d.page.rawInput) || "")
    .replace(/<div class="cca-[^"]*"[^>]*><\/div>/g, "").replace(/<[^>]+>/g, " ")
    .split(/\n\s*\n/).map((x) => x.trim()).filter((x) => x && !/^(#|>|-|\||\*\s|\d+\.)/.test(x));
  let joined = ""; for (const para of raw) { joined += (joined ? " " : "") + para; if (joined.length >= 120) break; }
  const t = joined.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max); return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "") + "…";
}

export default {
  layout: "layouts/post.njk",
  eleventyComputed: {
    // Case studies live under /case-studies/, everything else under /blog/.
    // Drafts and not-yet-due posts get no page at all.
    permalink: (d) => !isLive(d) ? false : `/${(d.kind || "article") === "case-study" ? "case-studies" : "blog"}/${d.page.fileSlug}/`,
    // The editor keeps search fields together under "seo".
    seo_title: (d) => (d.seo && d.seo.seo_title) || d.seo_title || "",
    seo_description: (d) => (d.seo && d.seo.seo_description) || d.seo_description || d.excerpt || opening(d),
    share_image: (d) => (d.seo && d.seo.share_image) || d.share_image || d.featured_image || "",
    published_iso: (d) => (d.page && d.page.date ? new Date(d.page.date).toISOString() : ""),
    modified_iso: (d) => (d.page && d.page.date ? modified(d, d.page.date).toISOString() : ""),
    canonical_url: (d) => (d.seo && d.seo.canonical_url) || "",
    cms_entry: (d) => (d.page ? `#/collections/blog/entries/${d.page.fileSlug}` : ""),
    jsonld: (d) => ({
      "@context": "https://schema.org",
      "@type": (d.kind || "article") === "case-study" ? "Article" : "BlogPosting",
      headline: d.title,
      description: (d.seo && d.seo.seo_description) || d.excerpt || opening(d) || undefined,
      keywords: (d.post_tags && d.post_tags.length) ? d.post_tags.join(", ") : undefined,
      inLanguage: "en-KE",
      datePublished: d.page && d.page.date ? new Date(d.page.date).toISOString() : undefined,
      dateModified: d.page && d.page.date ? modified(d, d.page.date).toISOString() : undefined,
      ...(d.pillar ? { about: { "@type": "Thing", name: d.pillar } } : {}),
      ...(d.series ? { isPartOf: { "@type": "CreativeWorkSeries", name: d.series } } : {}),
      ...(d.category ? { articleSection: d.category } : {}),
      author: (d.author && d.author !== (d.founder && d.founder.name))
        ? { "@type": "Person", name: d.author }
        : { "@type": "Person", "@id": `${d.site.url}/#founder`, name: (d.founder && d.founder.name) || d.site.founder, jobTitle: "Founder and CEO of Confident Creator Academy (CCA)", url: `${d.site.url}/about/` },
      publisher: { "@type": "Organization", "@id": `${d.site.url}/#org`, name: d.site.name, url: `${d.site.url}/`, logo: { "@type": "ImageObject", url: `${d.site.url}/assets/img/cca-logo-light.png` } },
      image: new URL((d.seo && d.seo.share_image) || d.featured_image || `/assets/og/${(d.page.url || "/").replace(/^\/|\/$/g, "").replace(/\//g, "-")}.png`, d.site.url).href,
      mainEntityOfPage: d.page && d.page.url ? new URL(d.page.url, d.site.url).href : undefined,
    }),
  },
};
