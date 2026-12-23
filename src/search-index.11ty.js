export default class {
  data() {
    return {
      permalink: "/search-index.json",
      eleventyExcludeFromCollections: true,
    };
  }

  render(data) {
    const blocked = ["/account/", "/dashboard/", "/studio/", "/admin/", "/certificate/", "/verify/", "/waitlist/", "/search/", "/blog/tag/", "/blog/category/", "/blog/page/"];
    const clean = (value) => String(value || "").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&quot;/gi, '\"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
    const pages = (data.collections && data.collections.all ? data.collections.all : [])
      .filter((item) => {
        const url = item && item.url;
        const d = item && item.data ? item.data : {};
        return !!url && url.startsWith("/") && !blocked.some((prefix) => url.startsWith(prefix)) && d.noindex !== true && d.eleventyExcludeFromCollections !== true && url !== "/404.html" && !url.endsWith(".xml") && !url.endsWith(".txt") && !url.endsWith(".json");
      })
      .map((item) => {
        const d = item.data || {};
        const url = item.url;
        const title = clean(d.seo_title || d.title || (item.page && item.page.fileSlug) || "CCA resource");
        const description = clean(d.seo_description || d.excerpt || d.description || "");
        const body = clean(item.templateContent || item.content || (item.page && item.page.rawInput) || "");
        const kind = url.startsWith("/blog/series/") ? "Series" : url.startsWith("/blog/focus/") ? "Focus area" : url.startsWith("/work/") ? "Service" : url.startsWith("/blog/") ? "Article" : url.startsWith("/case-studies/") ? "Case study" : url.startsWith("/learn/") ? "Programme" : url.startsWith("/resources/") ? "Resource" : url.startsWith("/speaking/") ? "Speaking" : "CCA page";
        return { title, description, url, kind, text: clean(title + " " + description + " " + body).slice(0, 14000) };
      });
    // Programme pages are built outside the main page list, so they are added here.
    (data.collections.programmes || []).forEach((p) => {
      const lines = [p.subtitle, p.audience, ...(p.objectives || []), ...(p.includes || []), ...p.sessions.map((x) => `${x.title} ${x.description || ""}`)];
      pages.push({ title: clean(p.title), description: clean(p.summary), url: `/learn/${p.slug}/`, kind: "Programme", text: clean([p.title, p.summary, ...lines].join(" ")).slice(0, 14000) });
    });
    return JSON.stringify(pages);
  }
}
