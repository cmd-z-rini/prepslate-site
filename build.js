// Turns src/ into one self-contained page, public/index.html.
// Fonts, images, styles and scripts are all placed inside it, so nothing can fail to load.
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { build, transform } from "esbuild";

const src = new URL("./src/", import.meta.url);
const read = (path) => readFile(new URL(path, src), "utf8");
const TYPES = { webp: "image/webp", woff2: "font/woff2" };

// Order matters: later files can override earlier ones.
const STYLES = ["base", "story", "tour", "features", "audience", "more", "ending"];

async function inlineAssets(text) {
  for (const file of await readdir(new URL("assets/", src))) {
    const type = TYPES[file.split(".").pop()];
    if (!type || !text.includes(`assets/${file}`)) continue;
    const data = await readFile(new URL(`assets/${file}`, src), "base64");
    text = text.replaceAll(`assets/${file}`, `data:${type};base64,${data}`);
  }
  const missing = text.match(/["(]assets\/[^"')]+/);
  if (missing) throw new Error(`Missing file: ${missing[0].slice(1)}`);
  return text;
}

const css = (await Promise.all(STYLES.map((name) => read(`styles/${name}.css`)))).join("\n");
const minified = await transform(css, { loader: "css", minify: true });

const bundle = await build({
  entryPoints: [new URL("scripts/main.js", src).pathname],
  bundle: true,
  minify: true,
  format: "iife",
  write: false,
});

const parts = {
  "<!-- styles -->": `<style>${minified.code}</style>`,
  "<!-- include shapes.html -->": await read("shapes.html"),
  "<!-- scripts -->": `<script>${bundle.outputFiles[0].text.replaceAll("</script", "<\\/script")}</script>`,
};

let html = await read("index.html");
for (const [marker, content] of Object.entries(parts)) {
  if (!html.includes(marker)) throw new Error(`src/index.html is missing ${marker}`);
  html = html.replace(marker, () => content);
}
html = await inlineAssets(html);

await mkdir(new URL("./public/", import.meta.url), { recursive: true });
await writeFile(new URL("./public/index.html", import.meta.url), html);
console.log(`public/index.html, ${Math.round(Buffer.byteLength(html) / 1024)} KB`);
