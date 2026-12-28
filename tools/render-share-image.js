// npm run render-share-image -> public/share.png, the picture people see when the link is shared.
// Needs Google Chrome installed on your computer.
import { readFile, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "base64");
const [font, ratings] = await Promise.all([
  read("src/assets/instrument-sans.woff2"),
  read("src/assets/ratings.webp"),
]);

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`
  <style>
    @font-face { font-family: "Instrument Sans"; src: url(data:font/woff2;base64,${font}); font-weight: 400 700; }
    * { margin: 0; }
    body { background: #0f0f0e; color: #fff; font-family: "Instrument Sans"; overflow: hidden; }
    img { position: absolute; left: -212px; top: 222px; width: 1560px; mask: linear-gradient(#0000 8%, #000 26%); }
    .logo { position: absolute; left: 64px; top: 52px; display: flex; align-items: center; gap: 12px; font-size: 32px; font-weight: 600; letter-spacing: -0.02em; }
    h1 { position: absolute; left: 60px; top: 126px; font-size: 92px; font-weight: 500; line-height: 1; letter-spacing: -0.045em; white-space: nowrap; }
  </style>
  <img src="data:image/webp;base64,${ratings}">
  <div class="logo">
    <svg width="42" height="42" viewBox="0 0 26 26">
      <rect x="2" y="7" width="15" height="15" rx="2.5" fill="none" stroke="#fff" stroke-width="1.75" stroke-dasharray="3.2 2.6" />
      <rect x="9" y="3" width="15" height="15" rx="2.5" fill="#fff" />
    </svg>
    PrepSlate
  </div>
  <h1>Find out how sure<br>you really are.</h1>`);
await page.evaluate(() => Promise.all([document.fonts.ready, document.querySelector("img").decode()]));

const file = fileURLToPath(new URL("public/share.png", root));
await page.screenshot({ path: file });
await browser.close();
console.log(`public/share.png, ${Math.round((await stat(file)).size / 1024)} KB`);
