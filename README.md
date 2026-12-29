<p align="center"><img src="icon.svg" alt="Knot icon" width="96" height="96"></p>

# Knot

Knot is a desktop email client for Gmail, Outlook, Microsoft 365 and any IMAP account. It connects
straight to your email provider and keeps your mail on your computer.

This repository holds Knot's public website. The app's source code is not published here.

## Links

- **Homepage:** <https://akaytatsu.github.io/knot/>
- **Privacy policy:** <https://akaytatsu.github.io/knot/privacy.html>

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

The [privacy policy](https://akaytatsu.github.io/knot/privacy.html) has the full details and is the
version that applies.

## About this site

Plain HTML, CSS and a little JavaScript, with no build step and no external requests, published with
GitHub Pages from the `main` branch. The sample screens are built from the app's own Highlights scenes,
and the page stays readable without JavaScript.

| File | Purpose |
| --- | --- |
| `index.html` | Homepage |
| `privacy.html` | Privacy policy |
| `style.css`, `icon.svg` | Styles and app icon |
| `site.js` | The thread down the page and the interactive sample screens |
| `i18n.js`, `i18n/*.json` | Language detection and the translations |
| `check-i18n.mjs` | Checks that every language has every text |
| `app-*.webp` | Captures of the app running with sample data |
| `photo-*.webp`, `share.png` | Trail photos (Unsplash License) and the link preview image |
| `google*.html` | Google site ownership check. Do not remove it, or the verification is lost. |

### Languages

The pages are written in English and translated in the browser to Brazilian Portuguese, Spanish, French,
German, Russian, Simplified Chinese, Japanese, Hindi, Arabic and Indonesian. The site uses the first
supported language in the browser's list, or English when there is none. The menu at the top overrides
that and is remembered; a link can also set it, as in `privacy.html?lang=es`.

Each `i18n/<language>.json` maps an English text to its translation. After changing a text on a page or in
`site.js`, update its entry in every file and run `node check-i18n.mjs`. A text without a translation is
shown in English. The English privacy policy is the one that applies.

To preview it locally, run `python3 -m http.server` in this folder and open <http://localhost:8000>.

## Contact

Knot is developed by Thiago Freitas. For questions or privacy requests, write to
[thiagosistemas3@gmail.com](mailto:thiagosistemas3@gmail.com).
