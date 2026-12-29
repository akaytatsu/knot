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

Plain HTML and CSS, published with GitHub Pages from the `main` branch.

| File | Purpose |
| --- | --- |
| `index.html` | Homepage |
| `privacy.html` | Privacy policy |
| `style.css`, `icon.svg` | Styles and app icon |
| `google*.html` | Google site ownership check. Do not remove it, or the verification is lost. |

To preview it locally, run `python3 -m http.server` in this folder and open <http://localhost:8000>.

## Contact

Knot is developed by Thiago Freitas. For questions or privacy requests, write to
[thiagosistemas3@gmail.com](mailto:thiagosistemas3@gmail.com).
