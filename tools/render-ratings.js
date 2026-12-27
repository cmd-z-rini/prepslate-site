// npm run render-ratings -> src/assets/ratings.webp, the five blocks at the end of the page.
// Needs Google Chrome installed on your computer.
import { readFile, writeFile } from "node:fs/promises";
import { build } from "esbuild";
import { chromium } from "playwright-core";

const here = new URL("./", import.meta.url);
const font = await readFile(new URL("../src/assets/instrument-sans.woff2", here), "base64");
const scene = await build({
  entryPoints: [new URL("ratings-scene.js", here).pathname],
  bundle: true,
  format: "iife",
  write: false,
});

const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
const page = await browser.newPage();
await page.setContent(
  `<style>@font-face{font-family:"Instrument Sans";src:url(data:font/woff2;base64,${font});font-weight:400 700}</style><canvas></canvas>`,
);
await page.evaluate(() => document.fonts.load('550 20px "Instrument Sans"'));
await page.addScriptTag({ content: scene.outputFiles[0].text });
await page.waitForFunction("window.done", null, { timeout: 90000 });

const image = await page.evaluate(() => {
  const small = Object.assign(document.createElement("canvas"), { width: 2000, height: 717 });
  const ctx = small.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(document.querySelector("canvas"), 0, 0, 2000, 717);
  return small.toDataURL("image/webp", 0.86).split(",")[1];
});
await writeFile(new URL("../src/assets/ratings.webp", here), Buffer.from(image, "base64"));
await browser.close();
console.log("src/assets/ratings.webp updated");
