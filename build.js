#!/usr/bin/env node
/*
 * build.js — bakes config.js into a plain, crawler-friendly index.html.
 * No dependencies. Run:  node build.js
 *
 *   config.js  +  template.html  ──►  index.html, sitemap.xml, robots.txt
 *
 * The generated index.html contains all your text as real HTML, so search engines,
 * link previews and screen readers see everything without running any JavaScript.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const cp = require("child_process");

const root = __dirname;
const cfg = require("./config.js");
const warn = (m) => console.warn("⚠  " + m);

// ── helpers ────────────────────────────────────────────────────────────────
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (i) => String(i + 1).padStart(2, "0");
const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const exists = (p) => fs.existsSync(path.join(root, p));
const fileVer = (p) => (exists(p) ? crypto.createHash("sha1").update(fs.readFileSync(path.join(root, p))).digest("hex").slice(0, 8) : "0");
const lines = (v) => arr(v).map((t) => "<span>" + esc(t) + "</span>").join("");

// Public site URL: config.seo.url → GitHub Actions env → git remote → none.
function siteUrl() {
  let u = (cfg.seo && cfg.seo.url) || "";
  const fromRepo = (owner, repo) => {
    owner = owner.toLowerCase();
    return repo.toLowerCase() === owner + ".github.io" ? "https://" + owner + ".github.io/" : "https://" + owner + ".github.io/" + repo + "/";
  };
  if (!u && process.env.GITHUB_REPOSITORY) {
    const [o, r] = process.env.GITHUB_REPOSITORY.split("/");
    u = fromRepo(o, r);
  }
  if (!u) {
    try {
      const remote = cp.execSync("git remote get-url origin", { cwd: root, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
      const m = remote.match(/github\.com[:/]([^/]+)\/(.+?)(?:\.git)?$/);
      if (m) u = fromRepo(m[1], m[2]);
    } catch (e) { /* not a git checkout */ }
  }
  if (u && !u.endsWith("/")) u += "/";
  return u;
}
const url = siteUrl();
if (!url) warn("No site URL found. Set seo.url in config.js so canonical links, the sitemap and link previews work.");

// ── accent colour ──────────────────────────────────────────────────────────
let accent = String(cfg.accent || "#FFFFFF").trim();
if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(accent)) { warn("accent must be a hex colour like #C6FF3D. Using white."); accent = "#FFFFFF"; }
if (accent.length === 4) accent = "#" + accent.slice(1).split("").map((c) => c + c).join("");
const [r, g, b] = [1, 3, 5].map((i) => parseInt(accent.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
const onAccent = 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? "#000000" : "#FFFFFF";
if (0.2126 * r + 0.7152 * g + 0.0722 * b < 0.12) warn("Your accent colour is very dark on the black background. A brighter colour reads better.");

// ── photo (optimised variants if present, otherwise the file itself) ───────
if (!exists(cfg.photo)) warn("photo not found: " + cfg.photo);
const hasVariants = exists("assets/img/avatar-264.jpg") && exists("assets/img/avatar-264.avif") && exists("assets/img/avatar-264.webp");
const imgVer = hasVariants ? fileVer("assets/img/avatar-264.jpg") : fileVer(cfg.photo);
const q = (p) => p + "?v=" + imgVer;
function photo(ws, sizes, cls, size, priority) {
  const alt = esc(cfg.photoAlt || cfg.name);
  const attrs = " width=\"" + size + "\" height=\"" + size + "\" " + (priority ? "fetchpriority=\"high\"" : "loading=\"lazy\"") + " decoding=\"async\"";
  if (!hasVariants) return "<img class=\"" + cls + "\" src=\"" + q(cfg.photo) + "\" alt=\"" + alt + "\"" + attrs + ">";
  const set = (ext) => ws.map((x) => q("assets/img/avatar-" + x + "." + ext) + " " + x + "w").join(", ");
  const mid = ws[1];
  return "<picture><source type=\"image/avif\" srcset=\"" + set("avif") + "\" sizes=\"" + sizes + "\"><source type=\"image/webp\" srcset=\"" + set("webp") + "\" sizes=\"" + sizes + "\">" +
    "<img class=\"" + cls + "\" src=\"" + q("assets/img/avatar-" + mid + ".jpg") + "\" srcset=\"" + set("jpg") + "\" sizes=\"" + sizes + "\" alt=\"" + alt + "\"" + attrs + "></picture>";
}

// ── icons ──────────────────────────────────────────────────────────────────
const svg = (inner, size, sw) => "<svg width=\"" + size + "\" height=\"" + size + "\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"" + (sw || 1.8) + "\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">" + inner + "</svg>";
const ICONS = {
  instagram: "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.5\" cy=\"6.5\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/>",
  linkedin: "<path d=\"M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z\"/><rect width=\"4\" height=\"12\" x=\"2\" y=\"9\"/><circle cx=\"4\" cy=\"4\" r=\"2\"/>",
  x: "<path d=\"M4 4l16 16M20 4L4 20\"/>",
  github: "<path d=\"M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4\"/><path d=\"M9 18c-4.51 2-5-2-7-2\"/>",
  youtube: "<path d=\"M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17\"/><path d=\"m10 15 5-3-5-3z\"/>",
  tiktok: "<path d=\"M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5\"/>",
  email: "<rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/><path d=\"m22 7-10 6L2 7\"/>",
  website: "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M2 12h20\"/><path d=\"M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z\"/>",
};
const HOBBY_ICONS = {
  star: "<path d=\"m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z\"/>",
  bike: "<circle cx=\"5.5\" cy=\"16.5\" r=\"3.5\"/><circle cx=\"18.5\" cy=\"16.5\" r=\"3.5\"/><path d=\"M5.5 16.5 9 10h5l4.5 6.5\"/><path d=\"M14 10l-1.5-3.5H10\"/><path d=\"M15 6.5h2.5l1 3\"/>",
  camera: "<path d=\"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z\"/><circle cx=\"12\" cy=\"13\" r=\"3\"/>",
  music: "<path d=\"M9 18V5l12-2v13\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><circle cx=\"18\" cy=\"16\" r=\"3\"/>",
  book: "<path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20\"/>",
};
const NETWORK_NAMES = { instagram: "Instagram", linkedin: "LinkedIn", x: "X", github: "GitHub", youtube: "YouTube", tiktok: "TikTok", email: "Email", website: "Website" };
const VERBS = { instagram: "Follow", linkedin: "Connect", x: "Follow", github: "Follow", youtube: "Subscribe", tiktok: "Follow", email: "Say hi", website: "Visit" };

const socials = arr(cfg.socials).filter((s) => s && s.url).map((s) => {
  const network = ICONS[s.network] ? s.network : "website";
  let href = String(s.url).trim();
  if (network === "email" && !/^mailto:/i.test(href)) href = "mailto:" + href;
  return {
    network, href,
    label: s.label || NETWORK_NAMES[network],
    name: NETWORK_NAMES[network],
    verb: s.verb || VERBS[network],
    ext: !/^mailto:/i.test(href),
  };
});
const linkAttrs = (s) => (s.ext ? " target=\"_blank\" rel=\"noopener\"" : "");
const first = socials[0];

// ── sections ───────────────────────────────────────────────────────────────
const nav = Object.assign({ about: "About", focus: "Focus", values: "Values", philosophy: "Philosophy", contact: "Contact" }, cfg.nav || {});
const navItems = [];
const sections = [];
const h = cfg.hero || {};

sections.push(
  "  <section class=\"hero\" id=\"top\">\n    <div class=\"wrap\">\n" +
  (h.badge ? "      <p class=\"badge\">" + esc(h.badge) + "</p>\n" : "") +
  "      <h1>" + lines(h.headline) + "</h1>\n" +
  (h.intro ? "      <p class=\"lede\">" + esc(h.intro) + "</p>\n" : "") +
  "      <div class=\"actions\">\n" +
  (first ? "        <a class=\"btn btn-primary\" href=\"" + esc(first.href) + "\"" + linkAttrs(first) + ">" + svg(ICONS[first.network], 18, 2) + esc(first.verb + " " + first.label) + "</a>\n" : "") +
  (cfg.about ? "        <a class=\"btn btn-ghost\" href=\"#about\">" + esc(h.secondaryLabel || "About me") + "</a>\n" : "") +
  "      </div>\n    </div>\n" +
  "    <div class=\"stage\">\n      <div class=\"horizon\" aria-hidden=\"true\"></div>\n      <div class=\"wrap\">\n        <figure class=\"piece\">\n          <div class=\"piece-visual\">\n" +
  "            <span class=\"ring\" aria-hidden=\"true\"></span><span class=\"ring\" aria-hidden=\"true\"></span><span class=\"ring\" aria-hidden=\"true\"></span>\n" +
  "            " + photo([132, 264, 396], "(max-width: 720px) 116px, 132px", "core-photo", 132, true) + "\n          </div>\n" +
  "          <ol class=\"piece-list\">\n" +
  arr(h.list).map((it, i) => "            <li><span>" + num(i) + "</span><b>" + esc(it.title) + "</b>" + (it.note ? "<em>" + esc(it.note) + "</em>" : "<em></em>") + "</li>").join("\n") + "\n          </ol>\n" +
  (h.caption ? "          <figcaption>" + esc(h.caption) + "</figcaption>\n" : "") +
  "        </figure>\n      </div>\n    </div>\n  </section>"
);

const head = (s, withIntro) =>
  "      <div class=\"section-head\">\n        <span class=\"eyebrow\">" + esc(s.eyebrow) + "</span>\n        <h2>" + lines(s.heading) + "</h2>\n" +
  (withIntro && s.intro ? "        <p class=\"prose\">" + esc(s.intro) + "</p>\n" : "") + "      </div>\n";
const section = (id, body) => "  <section class=\"section reveal\" id=\"" + id + "\">\n    <div class=\"wrap\">\n" + body + "    </div>\n  </section>";

if (cfg.about) {
  const a = cfg.about;
  navItems.push(["about", nav.about]);
  sections.push(section("about",
    head(a, false) + "      <div class=\"about-body\">\n" +
    arr(a.paragraphs).map((p, i) => "        <p class=\"prose" + (i === 0 ? " lead-para" : "") + "\">" + esc(p) + "</p>").join("\n") + "\n" +
    (a.quote ? "        <blockquote class=\"quote\">\n          <footer>" + esc(a.quote.label) + "</footer>\n          <p>" + esc(a.quote.text) + "</p>\n        </blockquote>\n" : "") +
    "      </div>\n"));
}
if (cfg.focus) {
  const f = cfg.focus, hb = f.hobby;
  // Card layout on a 6-column grid: rows of 3; a short last row is stretched (2 cards) or the last 4 cards become 2 + 2.
  const n = arr(f.cards).length, spans = [];
  for (let i = 0; i < n; i++) spans.push("");
  const rest = n % 3;
  if (rest === 2) { spans[n - 1] = spans[n - 2] = " s3"; }
  else if (rest === 1 && n === 1) spans[0] = " s6";
  else if (rest === 1) { for (let i = n - 4; i < n; i++) spans[i] = " s3"; }
  navItems.push(["focus", nav.focus]);
  sections.push(section("focus",
    head(f, true) + "      <div class=\"focus-grid\">\n" +
    arr(f.cards).map((c, i) => "        <article class=\"card" + spans[i] + "\"><span class=\"num\">" + num(i) + "</span><h3>" + esc(c.title) + "</h3><p>" + esc(c.text) + "</p></article>").join("\n") + "\n      </div>\n" +
    (hb ? "      <p class=\"hobby\"><span class=\"hobby-label\">" + esc(hb.label || "Off the clock") + "</span><span class=\"hobby-sep\" aria-hidden=\"true\"></span>" +
      svg(HOBBY_ICONS[hb.icon] || HOBBY_ICONS.star, 18, 1.6) + "<span>" + (hb.prefix ? esc(hb.prefix) + ": " : "") + "<b>" + esc(hb.text) + "</b></span></p>\n" : "")));
}
if (cfg.values) {
  const v = cfg.values;
  navItems.push(["values", nav.values]);
  sections.push(section("values",
    head(v, false) + "      <div class=\"levels\">\n" +
    arr(v.items).map((it, i) => "        <div class=\"level\"><b>" + num(i) + "</b><div><b>" + esc(it.title) + "</b><p>" + esc(it.text) + "</p></div></div>").join("\n") + "\n      </div>\n"));
}
if (cfg.philosophy) {
  const p = cfg.philosophy;
  navItems.push(["philosophy", nav.philosophy]);
  sections.push("  <section class=\"section close philosophy reveal\" id=\"philosophy\">\n    <div class=\"wrap\">\n      <span class=\"eyebrow\">" + esc(p.eyebrow) + "</span>\n      <h2 class=\"statement-big\">\n" +
    arr(p.lines).map((l) => "        <span>" + esc(l) + "</span>").join("\n") + "\n      </h2>\n    </div>\n  </section>");
}
if (cfg.contact && socials.length) {
  const c = cfg.contact;
  navItems.push(["contact", nav.contact]);
  const card = (s) => "      <a class=\"ig-card\" href=\"" + esc(s.href) + "\"" + linkAttrs(s) + ">\n        <span class=\"ig-mark\" aria-hidden=\"true\">" + svg(ICONS[s.network], 22, 1.8) + "</span>\n        <span class=\"ig-copy\"><strong>" + esc(s.label) + "</strong><span>" + esc(s.name) + "</span></span>\n        <span class=\"ig-go\">" + esc(s.verb) + "</span>\n      </a>\n";
  sections.push(section("contact", head(c, true) +
    "      <div class=\"contact-cards\">\n" + socials.map(card).join("") + "      </div>\n"));
}

// ── head / meta ────────────────────────────────────────────────────────────
const seo = cfg.seo || {};
const title = seo.title || cfg.name;
const description = seo.description || "";
const ogImgFile = exists("assets/img/avatar-og.jpg") ? "assets/img/avatar-og.jpg" : cfg.photo;
const ogImgUrl = url ? url + ogImgFile + "?v=" + fileVer(ogImgFile) : "";
const ogIsSvg = /\.svg$/i.test(ogImgFile);
const jsonld = JSON.stringify(Object.assign(
  { "@context": "https://schema.org", "@type": "Person", name: cfg.name },
  description ? { description } : {},
  url ? { url } : {},
  ogImgUrl && !ogIsSvg ? { image: ogImgUrl } : {},
  socials.some((s) => s.ext) ? { sameAs: socials.filter((s) => s.ext).map((s) => s.href) } : {}
)).replace(/</g, "\\u003c");
const icons = exists("assets/img/favicon-64.png")
  ? ["<link rel=\"icon\" type=\"image/png\" sizes=\"64x64\" href=\"assets/img/favicon-64.png?v=" + imgVer + "\">",
     "<link rel=\"icon\" type=\"image/png\" sizes=\"32x32\" href=\"assets/img/favicon-32.png?v=" + imgVer + "\">",
     "<link rel=\"apple-touch-icon\" href=\"assets/img/apple-touch-icon.png?v=" + imgVer + "\">"].join("\n") + "\n"
  : "<link rel=\"icon\" href=\"" + q(cfg.photo) + "\">\n";

const vars = {
  lang: esc(cfg.lang || "en"), title: esc(title), description: esc(description), name: esc(cfg.name),
  canonical: url ? "<link rel=\"canonical\" href=\"" + esc(url) + "\">\n" : "",
  ogUrl: url ? "<meta property=\"og:url\" content=\"" + esc(url) + "\">\n" : "",
  ogImage: ogImgUrl && !ogIsSvg
    ? "<meta property=\"og:image\" content=\"" + esc(ogImgUrl) + "\">\n<meta property=\"og:image:width\" content=\"600\">\n<meta property=\"og:image:height\" content=\"600\">\n<meta property=\"og:image:alt\" content=\"" + esc(cfg.name) + "\">\n<meta name=\"twitter:image\" content=\"" + esc(ogImgUrl) + "\">\n"
    : "",
  jsonld, icons,
  cssVer: fileVer("styles.min.css"), jsVer: fileVer("script.min.js"),
  accent, onAccent,
  topAvatar: photo([38, 76, 114], "(max-width: 767px) 36px, 38px", "avatar", 38, true),
  footAvatar: photo([38, 76, 114], "38px", "avatar", 38, false),
  nav: navItems.map(([id, label]) => "<a href=\"#" + id + "\">" + esc(label) + "</a>").join("\n      "),
  topCta: first ? "<a class=\"btn btn-primary top-cta\" href=\"" + esc(first.href) + "\"" + linkAttrs(first) + ">" + esc(first.name) + "</a>" : "",
  main: sections.join("\n\n"),
  footerSlogan: esc((cfg.footer && cfg.footer.slogan) || ""),
  footNav: navItems.map(([id, label]) => "<li><a href=\"#" + id + "\">" + esc(label) + "</a></li>").join("\n        "),
  footSocials: socials.length
    ? "<div>\n      <p class=\"footer-label\">Follow</p>\n      <ul class=\"footer-links\">\n        " +
      socials.map((s) => "<li><a href=\"" + esc(s.href) + "\"" + linkAttrs(s) + ">" + esc(s.label === s.name ? s.name : s.name + " " + s.label) + "</a></li>").join("\n        ") + "\n      </ul>\n    </div>"
    : "",
  year: String(new Date().getFullYear()),
};

let html = fs.readFileSync(path.join(root, "template.html"), "utf8");
html = html.replace(/\{\{\{(\w+)\}\}\}/g, (m, k) => (k in vars ? vars[k] : m)).replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vars ? vars[k] : m));
const left = html.match(/\{\{\{?\w+\}?\}\}/g);
if (left) warn("Unresolved placeholders in template.html: " + left.join(", "));

fs.writeFileSync(path.join(root, "index.html"), html);
fs.writeFileSync(path.join(root, "robots.txt"), "User-agent: *\nAllow: /\n" + (url ? "\nSitemap: " + url + "sitemap.xml\n" : ""));
if (url) {
  fs.writeFileSync(path.join(root, "sitemap.xml"), "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n  <url><loc>" + esc(url) + "</loc></url>\n</urlset>\n");
} else if (exists("sitemap.xml")) fs.unlinkSync(path.join(root, "sitemap.xml"));
console.log("✔ index.html built for " + cfg.name + (url ? " → " + url : ""));
