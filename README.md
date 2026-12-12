# Portfolio template

A fast, good-looking one-page **personal brand / portfolio site** that you set up by editing **one file**. Black-and-white design, no framework, no build tools required, hosted for free on GitHub Pages.

**[Live demo →](https://truziqscripting.github.io/portfolio-template/)**

![Desktop preview](docs/screenshot-desktop.jpg)

<img src="docs/screenshot-mobile.jpg" alt="Mobile preview" width="260">

- **One config file.** Name, photo, about text, focus areas, values, socials, accent colour and SEO all live in [`config.js`](config.js).
- **Fast.** Lighthouse 98+ on mobile and 100 on desktop. Static HTML, minified CSS/JS, AVIF/WebP photos, no JavaScript needed to see your content.
- **SEO-ready.** Your text is baked into real HTML (not rendered in the browser), plus canonical URL, Open Graph / Twitter cards, `sitemap.xml`, `robots.txt` and structured data (schema.org Person).
- **Accessible.** Skip link, semantic landmarks, keyboard focus styles, reduced-motion support.
- **Free hosting** on GitHub Pages. A custom domain works too.

---

## Quick start (5 minutes, no coding tools needed)

1. Click the green **Use this template** button at the top of this repository → **Create a new repository**. Make it **Public** and give it a name, e.g. `portfolio`.
2. **Switch on auto-build (one time).** In your new repository choose **Add file → Create new file**, type the name `.github/workflows/build.yml` (typing the slashes creates the folders), paste in the contents of [`docs/build.yml`](docs/build.yml) and commit. This small GitHub Action rebuilds your page whenever you change `config.js` or a photo. (Skip this step if you prefer to build on your own computer, see *Working on your computer*.)
3. Open [`config.js`](config.js), click the ✏️ pencil, and replace the placeholder text with your own. Click **Commit changes**.
4. Upload your photo: open the `assets` folder → **Add file → Upload files** → drop in a square picture, e.g. `me.jpg`. Then set `photo: "assets/me.jpg"` in `config.js`.
5. Turn on GitHub Pages: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `/ (root)` → Save.**
6. Wait about a minute. Your site is live at `https://YOUR-USERNAME.github.io/YOUR-REPO/`.

Each time you commit a change to `config.js` or `assets/`, the *Build site* Action (**Actions** tab) rebuilds the page in about 30 seconds and commits the result. You do not need to install anything.

> If the Action cannot push (rare, mostly on organisation accounts): **Settings → Actions → General → Workflow permissions → Read and write permissions**, then re-run it from the Actions tab.

---

## How it works (and why SEO is safe)

```
config.js  ──►  node build.js  ──►  index.html  (+ sitemap.xml, robots.txt)
assets/photo ─► node optimize-images.js ─► assets/img/*  (AVIF / WebP / JPG, favicons, share image)
styles.css, script.js ─► npm run minify ─► styles.min.css, script.min.js
```

The page is **built ahead of time**: [`build.js`](build.js) reads `config.js` and writes the complete `index.html` with all your content as ordinary HTML. Search engines, social-media link previews and screen readers get the full page immediately, with no client-side rendering. The build runs in two places:

- **On GitHub**, automatically, through the Action in [`docs/build.yml`](docs/build.yml) (installed as `.github/workflows/build.yml`, see Quick start). This is the zero-install route.
- **On your computer**, if you prefer: `npm install` once, then `npm run build`.

The shipped `index.html` is already built from the placeholder content, so the demo works straight away.

---

## Editing `config.js`

It is a plain JavaScript object with comments on every field. The essentials:

| Field | What it does |
|---|---|
| `name` | Your name: page title, logo alt text, footer, structured data. |
| `accent` | Highlight colour for buttons, labels and focus rings (e.g. `"#C6FF3D"`). Choose a bright colour; the page is black. Text on buttons switches between black and white automatically. |
| `photo` | Path to your photo, e.g. `"assets/me.jpg"`. |
| `seo` | `title`, `description`, `url`. Leave `url` empty on GitHub Pages (auto-detected); set it for a custom domain. |
| `hero` | Badge, two-line headline, intro, the numbered list next to your photo. |
| `about` | Heading, any number of paragraphs (the first is the large lead), optional quote. |
| `focus` | **Any number of cards** (title + text) and an optional hobby pill with an icon (`star`, `bike`, `camera`, `music`, `book`). |
| `values`, `philosophy` | Lists of values and big statement lines. |
| `socials` | Instagram, LinkedIn, X, GitHub, YouTube, TikTok, email or any website. The first one becomes the main button in the top bar and hero. |
| `footer`, `nav`, `lang` | Footer slogan, menu labels, page language (`"en"`, `"nl"`, …). |

**Remove a section** by setting it to `null` (e.g. `values: null,`). It disappears from the page and the menu. Plain text only, no HTML; special characters are escaped for you.

---

## Swapping the photo

1. Put a **square** photo (at least 600×600 px) in `assets/`, for example `assets/me.jpg`. JPG, PNG, WebP and SVG all work.
2. Set `photo: "assets/me.jpg"` in `config.js`.
3. Commit. The GitHub Action (or `npm run build` locally) will **optimise it automatically**: sized AVIF, WebP and JPG versions for the top bar and hero, a round favicon, an Apple touch icon and a 600×600 share image for link previews, all written to `assets/img/`.

Without the optimisation step the original file is used as it is. That works, but a big photo makes the page slower, so keep it under ~300 KB if you skip it. The optimiser uses [sharp](https://sharp.pixelplumbing.com/) and only reruns when the photo changes.

---

## Working on your computer

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPO.git && cd YOUR-REPO
npm install          # once: sharp (images), csso + terser (minify)
npm run build        # images → minify → index.html
npm run serve        # preview at http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run build` | Everything below, in order. |
| `npm run images` | Optimise the photo from `config.js`. |
| `npm run minify` | Regenerate `styles.min.css` and `script.min.js` from `styles.css` and `script.js`. **Do this after any design change.** |
| `node build.js` | Only regenerate `index.html`, `sitemap.xml`, `robots.txt` (needs no `npm install`). |

The page links to `styles.min.css` and `script.min.js`; edit `styles.css` / `script.js` (the readable sources) and re-minify. File versions (`?v=…`) are updated automatically so visitors never see stale files. Colours and spacing are CSS variables at the top of `styles.css`. The page structure is in [`template.html`](template.html) (outer shell) and [`build.js`](build.js) (sections).

---

## Custom domain

Add a `CNAME` file with your domain (or set it under **Settings → Pages**), then set `seo.url: "https://yourdomain.com/"` in `config.js` so canonical links and the sitemap use it.

---

## Fonts and licences

- **Code and design:** MIT, see [LICENSE](LICENSE). Please keep the credit line below.
- **Clash Display** (headings) is © Indian Type Foundry, distributed by [Fontshare](https://www.fontshare.com/fonts/clash-display) under the ITF Free Font License. That licence does **not** allow re-distributing the font files, so they are **not in this repository**. The site loads them from Fontshare's official CDN, which the licence explicitly permits. If you self-host, download the font from Fontshare yourself and do not publish the files in a public repo.
- **Urbanist** (body text) is open source under the [SIL Open Font License](https://scripts.sil.org/OFL), loaded from Google Fonts' CDN. It may be self-hosted if you prefer (for example for stricter privacy rules in the EU).
- Both fonts use `font-display: swap` and are preloaded, so text shows immediately in a fallback font and swaps when loaded.
- Icons are simple inline SVGs (Lucide-style, ISC licence).

---

## Troubleshooting

- **My changes do not show up.** Did you add `.github/workflows/build.yml` (Quick start, step 2)? Check the **Actions** tab for a green *Build site* run, then hard-refresh (the Pages CDN can take a minute).
- **The Action fails to push.** See the note under Quick start (Workflow permissions).
- **Page shows "Your Name".** Make sure you committed to the `main` branch and that Pages is set to `main` / root.
- **Build warnings** (printed by `build.js`) tell you about missing photos, bad accent colours or a missing site URL.

---

## Credits

Design by [Omar Elhoushi](https://truziqscripting.github.io/omar-portfolio/). Released under the [MIT licence](LICENSE).
