<p align="center"><img src="public/icon.svg" alt="Knot icon" width="96" height="96"></p>

# Knot

Knot is a desktop email client for Gmail, Outlook, Microsoft 365 and any IMAP account. It connects
straight to your email provider and keeps your mail on your computer.

This repository holds Knot's public website. The app's source code is not published here.

## Links

- **Homepage:** <https://knotmail.app/>
- **Privacy policy:** <https://knotmail.app/privacy>
- **Terms of Service:** <https://knotmail.app/terms>

## What Knot does

- **Mail:** conversations, full-text search, filters, rich-text writing, attachments, signatures and
  scheduled sending across all your accounts.
- **Calendar (optional):** view and edit events from Google Calendar, Outlook or CalDAV.
- **AI (optional):** summaries, reply drafts, translation and questions about your mail, using a
  provider you choose and configure.

## Privacy in short

- Knot has no server that receives your mail, no ads and no telemetry.
- Messages are stored on your computer. Passwords and sign-in tokens are encrypted there.
- If you set up an AI provider, Knot sends it the content needed for the features you use.

The [privacy policy](https://knotmail.app/privacy) has the full details and is the
version that applies.

## About this site

Plain HTML, CSS and a little JavaScript, with no build step and no external requests, served by
Cloudflare at <https://knotmail.app/>. The sample screens are built from the app's own Highlights scenes,
and the page stays readable without JavaScript.

Only the files in `public/` are published. Every push to `main` deploys them, as set in `wrangler.jsonc`.
The `gh-pages` branch holds the site's former address, `akaytatsu.github.io/knot`.

| File | Purpose |
| --- | --- |
| `public/index.html` | Homepage |
| `public/privacy.html` | Privacy policy |
| `public/terms.html` | Terms of Service |
| `public/style.css`, `public/icon.svg` | Styles and app icon |
| `public/site.js` | The thread down the page and the interactive sample screens |
| `public/i18n.js`, `public/i18n/*.json` | Language detection and the translations |
| `check-i18n.mjs` | Checks that every language has every text |
| `public/app-*.webp` | Captures of the app running with sample data |
| `public/photo-*.webp`, `public/share.png` | Trail photos (Unsplash License) and the link preview image |
| `public/.well-known/` | Lets Microsoft confirm that Knot's app owns this domain |
| `public/_headers` | Security headers sent with every page |
| `wrangler.jsonc` | Cloudflare settings |
| `brand/` | App icon as PNG for Google's (120 px) and Microsoft's (215 px) consent screens |

### Languages

The pages are written in English and translated in the browser to Brazilian Portuguese, Spanish, French,
German, Russian, Simplified Chinese, Japanese, Hindi, Arabic and Indonesian. The site uses the first
supported language in the browser's list, or English when there is none. The menu at the top overrides
that and is remembered; a link can also set it, as in `/privacy?lang=es`.

Each `public/i18n/<language>.json` maps an English text to its translation. After changing a text on a page or in
`site.js`, update its entry in every file and run `node check-i18n.mjs`. A text without a translation is
shown in English. The English privacy policy and Terms of Service are the ones that apply.

To preview it locally, run `npx wrangler dev` in this folder and open <http://localhost:8787>.

## Contact

Knot is developed by Thiago Freitas. For questions or privacy requests, write to
[thiagosistemas3@gmail.com](mailto:thiagosistemas3@gmail.com).
