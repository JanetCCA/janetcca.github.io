// What the student dashboard shows from the website: programmes open for registration and the newest articles.
// Rebuilt with every publish, so Home stays in step with the site. No author names: some articles have a contributing writer.
import { ogPath } from "../og.js";

export default class {
  data() { return { permalink: "/dashboard-feed.json", eleventyExcludeFromCollections: true }; }
  render({ collections }) {
    const plain = (t) => String(t || "").replace(/\s*—\s*/g, ", ");
    return JSON.stringify({
      programmes: collections.programmes.filter((p) => ["upcoming", "registration_open"].includes(p.status)).map((p) => {
        const days = (p.sessions || []).map((s) => s.starts).filter(Boolean).sort();
        return { title: p.title, subtitle: plain(p.subtitle), kicker: plain(p.kicker), summary: plain(p.summary), url: `/learn/${p.slug}/`, starts: days[0] || p.start_date || null, sessions: days.length, open: p.status === "registration_open" };
      }),
      articles: collections.posts.filter((p) => p.data.kind !== "case-study").slice(0, 3).map((p) => ({ title: p.data.title, url: p.url, summary: plain(p.data.excerpt), image: ogPath(p.url) || null, published: new Date(p.date).toISOString() })),
    });
  }
}
