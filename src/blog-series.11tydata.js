// Search-engine details for each series page. You never need to edit this file.
export default {
  eleventyComputed: {
    title: (d) => d.s && d.s.name,
    seo_title: (d) => (d.s ? `${d.s.name} | Series | ${d.site.name}` : ""),
    seo_description: (d) => (d.s ? d.s.description : ""),
    jsonld: (d) => {
      if (!d.s) return undefined;
      const base = d.site.url.replace(/\/$/, "");
      return {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "CollectionPage",
            name: d.s.name,
            description: d.s.description,
            url: `${base}/blog/series/${d.s.slug}/`,
            isPartOf: { "@type": "Blog", name: `${d.site.name} Blog`, url: `${base}/blog/` },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Blog", item: `${base}/blog/` },
              { "@type": "ListItem", position: 2, name: d.s.name, item: `${base}/blog/series/${d.s.slug}/` },
            ],
          },
        ],
      };
    },
  },
};
