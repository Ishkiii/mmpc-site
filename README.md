# mmpc.info

Website of MM PC Servis (https://mmpc.info), served by GitHub Pages from `main`. Static files, no build step.

| File | What it is |
|---|---|
| `index.html`, `en.html` | home page, Croatian and English |
| `cafeos/` | CafeOS pages (HR, EN) and release notes (`updates.html`, filled by the CafeOS publish scripts: keep its marker comment) |
| `cafeos/update-games.html`, `cafeos/azuriranje-igara.html` | article about updating games, with the YouTube video (loads on click, see `data-yt` in `site.js`) |
| `popravak-laptopa.html`, `ciscenje-laptopa.html`, `instalacija-windowsa.html`, `ssd-nadogradnja.html`, `spasavanje-podataka.html` | service pages in Croatian, linked to each other |
| `laptop-repair.html`, `laptop-cleaning.html`, `windows-installation.html`, `ssd-upgrade.html`, `data-recovery.html` | the same service pages in English |
| `privatnost.html`, `privacy.html` | privacy policy |
| `style.css`, `site.js`, `stage.js` | shared look, page behaviour, 3D hero |
| `intro.js` | the loading percentage intro on the home pages (every time someone comes in, not when moving between the site's own pages or with the Back button); a one-line script in the `<head>` of `index.html` and `en.html` decides if it shows; `mmpc.info/?intro` always shows it |
| `a11y.js` | accessibility panel; its looks are the `html.a11y-*` rules at the end of `style.css`, and a one-line script in each `<head>` applies a saved choice |
| `sw.js` | keeps fonts, pictures and the 3D library on visitors' devices for faster later visits |
| `_google-forma/` | the owner's own form script for Google Apps Script and its steps (on: its address is in `FORM_URL` in `site.js`, with FormSubmit as the backup; empty `FORM_URL` = FormSubmit only; the folder is not published, because of the `_`) |
| `projekti/` | CafeOS screenshots (WebP) and teaser videos |
| `fonts/`, `vendor/three/` | self-hosted fonts and three.js, with their licences |

Change text in both languages. No cookies; visits are counted anonymously (described in the privacy policy).
Every page has a Content-Security-Policy tag: an inline script runs only if its sha256 is listed there (after editing one, the browser console shows the new hash), and a new outside service must be added too.
A new page must be added to `sitemap.xml` and to `PAGES` in the visit counter (Google Apps Script "mmpc.info visit counter", then deploy a new version), or its visits are not counted.
When a page changes, update its date in `sitemap.xml` (the release notes page has none on purpose: it changes with every CafeOS release).
Keep `googlef48ca4ba920a0d33.html` (Search Console) and `CNAME`.
