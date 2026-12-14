// Settings shared by every blog post. You never need to edit this file.
export default {
  layout: "layouts/post.njk",
  eleventyComputed: {
    // The editor keeps search fields together under "seo".
    seo_title: (d) => (d.seo && d.seo.seo_title) || d.seo_title || "",
    seo_description: (d) => (d.seo && d.seo.seo_description) || d.seo_description || d.excerpt || "",
    share_image: (d) => (d.seo && d.seo.share_image) || d.share_image || d.featured_image || "",
    published_iso: (d) => (d.page && d.page.date ? new Date(d.page.date).toISOString() : ""),
    cms_entry: (d) => (d.page ? `#/collections/blog/entries/${d.page.fileSlug}` : ""),
    jsonld: (d) => ({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: d.title,
      description: (d.seo && d.seo.seo_description) || d.excerpt || undefined,
      datePublished: d.page && d.page.date ? new Date(d.page.date).toISOString() : undefined,
      author: { "@type": "Person", name: d.site.founder },
      publisher: { "@type": "Organization", name: d.site.name, url: d.site.url },
      image: (d.seo && d.seo.share_image) || d.featured_image
        ? new URL((d.seo && d.seo.share_image) || d.featured_image, d.site.url).href
        : undefined,
      mainEntityOfPage: d.page && d.page.url ? new URL(d.page.url, d.site.url).href : undefined,
    }),
  },
};
