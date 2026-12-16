// Settings shared by every blog post. You never need to edit this file.
import { isLive } from "../../eleventy.config.js";

export default {
  layout: "layouts/post.njk",
  eleventyComputed: {
    // Case studies live under /case-studies/, everything else under /blog/.
    // Drafts and not-yet-due posts get no page at all.
    permalink: (d) => !isLive(d) ? false : `/${(d.kind || "article") === "case-study" ? "case-studies" : "blog"}/${d.page.fileSlug}/`,
    // The editor keeps search fields together under "seo".
    seo_title: (d) => (d.seo && d.seo.seo_title) || d.seo_title || "",
    seo_description: (d) => (d.seo && d.seo.seo_description) || d.seo_description || d.excerpt || "",
    share_image: (d) => (d.seo && d.seo.share_image) || d.share_image || d.featured_image || "",
    published_iso: (d) => (d.page && d.page.date ? new Date(d.page.date).toISOString() : ""),
    cms_entry: (d) => (d.page ? `#/collections/blog/entries/${d.page.fileSlug}` : ""),
    jsonld: (d) => ({
      "@context": "https://schema.org",
      "@type": (d.kind || "article") === "case-study" ? "Article" : "BlogPosting",
      headline: d.title,
      description: (d.seo && d.seo.seo_description) || d.excerpt || undefined,
      datePublished: d.page && d.page.date ? new Date(d.page.date).toISOString() : undefined,
      ...(d.series ? { isPartOf: { "@type": "CreativeWorkSeries", name: d.series } } : {}),
      ...(d.category ? { articleSection: d.category } : {}),
      author: { "@type": "Person", name: d.author || d.site.founder },
      publisher: { "@type": "Organization", name: d.site.name, url: d.site.url },
      image: (d.seo && d.seo.share_image) || d.featured_image
        ? new URL((d.seo && d.seo.share_image) || d.featured_image, d.site.url).href
        : undefined,
      mainEntityOfPage: d.page && d.page.url ? new URL(d.page.url, d.site.url).href : undefined,
    }),
  },
};
