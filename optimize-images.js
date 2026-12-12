#!/usr/bin/env node
/*
 * optimize-images.js — turns the photo named in config.js into small, fast variants.
 *
 *   npm install      (once)
 *   npm run images   (or: npm run build)
 *
 * Creates in assets/img/: avatar-{38,76,114,132,264,396}.{avif,webp,jpg}, avatar-og.jpg (link preview),
 * favicon-64.png, favicon-32.png, apple-touch-icon.png. Skips the work if the photo has not changed.
 * Without these files, build.js simply uses the photo as it is (still works, just heavier).
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const cfg = require("./config.js");

let sharp;
try { sharp = require("sharp"); } catch (e) {
  console.error("sharp is not installed. Run:  npm install");
  process.exit(1);
}

const src = path.join(__dirname, cfg.photo);
if (!fs.existsSync(src)) { console.error("Photo not found: " + cfg.photo + " (check config.js)"); process.exit(1); }
const out = path.join(__dirname, "assets", "img");
fs.mkdirSync(out, { recursive: true });

const input = fs.readFileSync(src);
const stamp = crypto.createHash("sha1").update(input).update("v1").digest("hex");
const stampFile = path.join(out, ".source");
if (fs.existsSync(stampFile) && fs.readFileSync(stampFile, "utf8") === stamp && fs.existsSync(path.join(out, "avatar-396.avif")) && fs.existsSync(path.join(out, "favicon-64.png"))) {
  console.log("✔ images up to date");
  process.exit(0);
}

const isSvg = /\.svg$/i.test(cfg.photo);
const square = (size) => sharp(input, isSvg ? { density: 384 } : {}).rotate().resize(size, size, { fit: "cover", position: "centre" });
const circle = (size) => Buffer.from("<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"" + size + "\" height=\"" + size + "\"><circle cx=\"" + size / 2 + "\" cy=\"" + size / 2 + "\" r=\"" + size / 2 + "\"/></svg>");

(async () => {
  for (const f of fs.readdirSync(out)) if (/^(avatar-|favicon-|apple-touch)/.test(f)) fs.unlinkSync(path.join(out, f));
  for (const w of [38, 76, 114, 132, 264, 396]) {
    await square(w).avif({ quality: 55, effort: 6 }).toFile(path.join(out, "avatar-" + w + ".avif"));
    await square(w).webp({ quality: 82 }).toFile(path.join(out, "avatar-" + w + ".webp"));
    await square(w).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(out, "avatar-" + w + ".jpg"));
  }
  await square(600).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(out, "avatar-og.jpg"));
  for (const s of [64, 32]) {
    const buf = await square(s).png().toBuffer();
    await sharp(buf).composite([{ input: circle(s), blend: "dest-in" }]).png({ compressionLevel: 9 }).toFile(path.join(out, "favicon-" + s + ".png"));
  }
  await square(180).png({ compressionLevel: 9 }).toFile(path.join(out, "apple-touch-icon.png"));
  fs.writeFileSync(stampFile, stamp);
  console.log("✔ images optimised from " + cfg.photo);
})().catch((e) => { console.error(e); process.exit(1); });
