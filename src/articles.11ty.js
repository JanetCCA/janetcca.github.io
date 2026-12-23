// A plain list of every published article and case study, for Nia, search tools and anyone building on CCA content.
import { modified } from "../eleventy.config.js";

export default class {
  data() { return { permalink: "/articles.json", eleventyExcludeFromCollections: true }; }
  render({ collections, site, founder }) {
    return JSON.stringify({
      publisher: site.name,
      items: collections.posts.map((p) => ({
        title: p.data.title,
        url: site.url + p.url,
        type: p.data.kind === "case-study" ? "case-study" : "article",
        description: p.data.seo_description || p.data.excerpt || "",
        author: p.data.author || founder.name,
        published: new Date(p.date).toISOString(),
        updated: modified(p.data, p.date).toISOString(),
        series: p.data.series || null,
        focus_area: p.data.pillar || null,
        category: p.data.category || null,
        tags: p.data.post_tags || [],
      })),
    }, null, 1);
  }
}
