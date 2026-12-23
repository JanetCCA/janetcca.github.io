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

## Cookie choice (changed 23 December 2026)
Google Analytics, Contentsquare and the Meta Pixel load only after Accept. No choice yet, or Decline: none is requested. Code: `src/assets/js/consent.js`.
- The choice is kept for 6 months in one cookie, `cca_consent` (yes or no), on `.confidentcreatoracademy.com`, so the main site and the masterclass checkout share it. A copy is kept in the browser's local storage.
- An earlier Decline still counts. Visitors who accepted before this date are asked again once, because the old notice did not name Contentsquare.
- Changing from Accept to Decline removes the tools' cookies and reloads the page.
- Google Analytics and Contentsquare never load on /account/, /dashboard/, /studio/, /certificate/ or /verify/, because those pages show personal details.
- Visitors who ignore the notice are not counted, so visit numbers will look lower than before this date.

## Google Analytics events
Property 535126776, tag G-LH826MG1JZ, on both the main site (`src/assets/js/track.js`) and the checkout (Lovable project 84ef74af, `src/lib/analytics.ts`). One tag on each page.
No event carries names, emails, phone numbers, messages, form answers or payment details. Website search terms are sent by `search.js` with emails and phone numbers masked.

**Key events:** purchase, generate_lead, waitlist_signup (close_convert_lead and qualify_lead came with the property and receive no data). registration_click is an ordinary event: a click is not a registration.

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

### Checkout (expertise.confidentcreatoracademy.com)
| Event | When | Details sent |
|---|---|---|
| begin_checkout | The buyer picks a payment plan. Opening the popup is not enough. Once per page load | value due now, currency, item, plan |
| purchase | The buyer's private page opens and the server says the payment is confirmed: verified with Paystack for the exact amount, or approved by Janet for M-Pesa | transaction_id, value, currency, item |

- purchase is the reliable "registration completed" event. No separate one is needed.
- value is the first confirmed payment, so an instalment buyer counts as 4,000 or 5,000. The second instalment is not sent.
- Repeats are blocked in the browser, and transaction_id is there so Google can drop any that still arrive. Payments confirmed before 23 December 2026, 12:00 EAT are never sent.
- The private address of the buyer's page is replaced with /access/ before anything is sent.
- Paystack opens as a popup on the page, so it does not normally become a traffic source. If a visitor does arrive from paystack.com or paystack.co, that referrer is ignored in the code.
- Visits join up across the two sites automatically because they share one main domain.
- The checkout sitemap and canonical address use https://expertise.confidentcreatoracademy.com.

### Limits
- purchase is counted only if the buyer accepted cookies and opens their private page. Use the checkout dashboard for the true number of sales.
- No real purchase has been recorded yet. The rules were tested with stand-in data only.
- The Meta Pixel on the checkout keeps its own rule: outside Europe it runs until the visitor rejects. A Decline on the main site now also stops it there.
- Lovable, which hosts the checkout, keeps its own basic visit count that does not follow the cookie choice.
- There is no newsletter form on the website. Reserved name: newsletter_signup.
- Booking completions happen on Calendly; the website sees only the click.
