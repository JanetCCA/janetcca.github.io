# Confident Creator Academy — website

Live at **confidentcreatoracademy.com**. Edit it at **confidentcreatoracademy.com/admin**.

## Signing in to the editor (once per device)
1. GitHub → your photo → **Settings → Developer settings → Personal access tokens →
   Fine-grained tokens → Generate new token**.
2. Name it `CCA editor`. Repository access: **Only select repositories → janetcca.github.io**.
   Permissions → Repository permissions → **Contents: Read and write**. Pick an expiry.
3. **Generate token** and copy it.
4. Open **confidentcreatoracademy.com/admin → Sign In Using Access Token** and paste it.
   Keep the token private: it can change the site. When it expires, make a new one.

## Editing
| You want to… | Go to |
|---|---|
| Write or edit a blog post | **Blog posts** |
| Change page text, buttons, photos | **Pages** → pick the page |
| Change the masterclass price or deadline | **Featured masterclass** |
| Change menu, contact details, social links, logos | **Site settings** |
| Change brand colours or fonts | **Site settings → Brand colours and fonts** |

Press **Save**; the site updates in about two minutes. Signed-in browsers also show an
**Edit this page** button in the bottom-left corner of every page.

**Blog posts:** Draft = saved but hidden. Published + today's date = live on save.
Published + a future date = scheduled; it appears within the hour after that time.
In a post, **Insert → Embed a link** handles YouTube, Vimeo, Loom, Instagram, TikTok,
LinkedIn, Spotify, Apple Podcasts, Google Docs/Sheets/Slides/Forms, Tally and Calendly;
**Insert → Embed code** takes anything else. Every image has alt text and a caption.
The draft *How to write a post* shows every block.

**Resources** stays out of the menu until the library has at least one item.

## How it runs
GitHub Pages hosts the site for free. Every save, and once an hour for scheduled posts,
GitHub rebuilds it (see the **Actions** tab). The domain's DNS is at Hostinger.

## Search and measurement
What we count, and how to use Google Search Console and Bing, is in `docs/search-and-measurement.md`.

## Good to know
- This repository is public, so a saved draft can be read on GitHub even though it is
  hidden on the website. A paid GitHub plan makes the repository private.
- GitHub pauses the hourly schedule after 60 days with no changes; saving anything restarts it.
- Beautifully Delicious Script is a paid font and isn't included. Upload your licensed
  `.woff2` or `.otf` in **Site settings → Brand → Script font file**.
