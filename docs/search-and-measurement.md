# Search and measurement

## Addresses search tools use
| What | Address |
|---|---|
| Sitemap (every public page) | https://confidentcreatoracademy.com/sitemap.xml |
| Rules for crawlers | https://confidentcreatoracademy.com/robots.txt |
| Article feed (RSS) | https://confidentcreatoracademy.com/feed.xml |
| Article list with dates, authors, series and focus areas (for Nia) | https://confidentcreatoracademy.com/articles.json |
| Website search data | https://confidentcreatoracademy.com/search-index.json |
| Optional AI summary | https://confidentcreatoracademy.com/llms.txt |

Training crawlers (GPTBot, ClaudeBot and others) have no rule of their own. That is unchanged: they follow the general rule. Change it only with Janet's approval.

## Publishing an article
Draft: saved, never on the site. Scheduled: status "Published" with a future date; it goes live at the next hourly rebuild after that time. Published: status "Published" with today's date or earlier. Bing and other IndexNow engines are told automatically in both cases. Google is not part of IndexNow.

## Google Search Console
1. Open https://search.google.com/search-console and choose confidentcreatoracademy.com. The Google verification file is already on the site.
2. Sitemaps > type `sitemap.xml` > Submit. Once is enough.
3. Important new article: paste its full address in the bar at the top > Request indexing.
4. Problems: Indexing > Pages.

## Bing Webmaster Tools
1. Open https://www.bing.com/webmasters and sign in.
2. Choose Import from Google Search Console. This verifies the site without a code.
3. Sitemaps > check that sitemap.xml is listed.

## Google Analytics events
Property 535126776, tag G-LH826MG1JZ. One tag only. Code: `src/assets/js/track.js`.
No event carries names, emails, phone numbers, messages or form answers. Website search terms are sent by `search.js` with emails and phone numbers masked.

| Event | When | Details sent |
|---|---|---|
| article_view | An article or case study opens | article_slug, article_type, article_series, article_focus, article_category |
| article_progress | 25, 50, 75, 100 percent read, after the first scroll | the same, plus percent_read |
| content_click | A link to another article, case study, service, programme or resource | content_group_name, content_path, link_area |
| cta_click | Any button link | cta_label, cta_target, link_area |
| offer_view | A service or learning page opens | offer_id, offer_type |
| registration_click | A link to a masterclass registration site | offer_id, link_area |
| contact_click | Email, phone, WhatsApp or booking link | contact_method, link_area |
| enquiry_start | Someone taps into the enquiry or waitlist form | form_name, form_topic |
| generate_lead | Enquiry form sent | form_name, form_topic |
| waitlist_signup | Waitlist form sent | form_name, form_topic |
| search, cca_search_no_results, select_content | Website search | search_term, content_type |

One tap can count as cta_click and also contact_click, registration_click or content_click. Do not add them together.
Organic visits: Reports > Acquisition > Traffic acquisition > Organic Search. Article landing pages: Reports > Engagement > Landing page.

### Not measured yet
- Masterclass checkout (expertise.confidentcreatoracademy.com): no Google Analytics tag, so begin_checkout and purchase do not exist. When added, use the same tag (visits then join up across subdomains) and list checkout.paystack.com as an unwanted referral. Record purchase only after the payment is confirmed, with transaction_id, value, currency and item only.
- Newsletter: there is no newsletter form on the website. Reserved name: newsletter_signup.
- Booking completions happen on Calendly; the website sees only the click.
