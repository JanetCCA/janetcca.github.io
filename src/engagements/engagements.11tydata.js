// Settings shared by every speaking engagement. You never need to edit this file.
export default {
  layout: "layouts/engagement.njk",
  eleventyComputed: {
    seo_title: (d) => `${d.title} | ${d.organisation} | Confident Creator Academy`,
    seo_description: (d) => d.summary || "",
  },
};
