// App details for "Add to Home Screen": one for the website, one for the dashboard, each in light and dark.
const APPS = { site: ["Confident Creator Academy", "CCA", "/"], dashboard: ["My CCA Dashboard", "CCA Dashboard", "/dashboard/"] };
const TONES = { light: "#FEF2EA", dark: "#1B130E" };
export default class {
  data() {
    const files = Object.keys(APPS).flatMap((app) => Object.keys(TONES).map((tone) => ({ app, tone })));
    return { files, pagination: { data: "files", size: 1, alias: "f" }, eleventyExcludeFromCollections: true, permalink: ({ f }) => `/${f.app}-${f.tone}.webmanifest` };
  }
  render({ f }) {
    const [name, short_name, start_url] = APPS[f.app], icon = (n, sizes, purpose) => ({ src: `/assets/icons/icon-${f.tone}-${n}.png`, sizes, type: "image/png", purpose });
    return JSON.stringify({ id: start_url, name, short_name, start_url, scope: "/", display: "standalone", lang: "en", background_color: TONES[f.tone], theme_color: TONES[f.tone], icons: [icon(192, "192x192", "any"), icon(512, "512x512", "any"), icon("mask", "512x512", "maskable")] });
  }
}
