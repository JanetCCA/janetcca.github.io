import { ogPath } from "../og.js";

// What the student dashboard shows from the website: programmes open for registration and the newest articles.
// Rebuilt with every publish, so the dashboard stays in step with the site. No author names: some articles have a contributing writer.
export default class {
  data() { return { permalink: "/dashboard-feed.json", eleventyExcludeFromCollections: true }; }
  render({ collections, founder }) {
    const plain = (t) => String(t || "").replace(/\s*—\s*/g, ", ");
    return JSON.stringify({
      teacher: { name: founder.name, bio: plain(founder.bio_2), about: plain(founder.bio), topics: founder.expertise || [] },
      programmes: collections.programmes.filter((p) => ["upcoming", "registration_open"].includes(p.status)).map((p) => {
        const S = (p.sessions || []).filter((s) => s.starts), days = S.map((s) => s.starts).sort();
        return {
          slug: p.slug, title: p.title, subtitle: plain(p.subtitle), kicker: plain(p.kicker), summary: plain(p.summary), url: `/learn/${p.slug}/`, starts: days[0] || p.start_date || null, sessions: S.length,
          open: p.status === "registration_open", register: p.status === "registration_open" ? p.register_url || null : null, checkout: p.status === "registration_open" ? p.checkout_url || p.register_url || null : null, image: p.image || null, imageArt: p.image_art || null, imageSay: [p.image_line_1, p.image_line_2].filter(Boolean).map(plain), imageAlt: p.image_alt || "", seats: p.seats || null, early: p.earlybird_ends ? { ends: p.earlybird_ends, price: p.earlybird_price, then: p.standard_price, seats: p.earlybird_seats } : null, reach: p.reach || null, partNote: plain(p.sessions_note), audience: plain(p.audience), outcomes: (p.objectives || []).map(plain), includes: (p.includes || []).map(plain),
          price: (p.pricing_lines || []).map((l) => ({ label: plain(l.label), text: plain(l.text) })),
          list: S.map((s) => ({ title: s.title, text: plain(s.description), starts: s.starts, minutes: s.duration_minutes || null, part: s.part || null })),
        };
      }),
      articles: collections.posts.slice(0, 7).map((p) => ({ title: p.data.title, url: p.url, summary: plain(p.data.excerpt || p.data.seo_description), kind: p.data.kind === "case-study" ? "Case study" : p.data.series || "Article", image: ogPath(p.url), published: new Date(p.date).toISOString() })),
    });
  }
}
