// Bundles src/main.ts and writes the page the app is served from:
//   ../dist/index.html     full standalone page (what main.py and tools/screenshot.py load)
//   dist/artifact.html     fragment (no <html>/<head>/<body>) for the Artifact host
//
// The Tahoma-metric face is inlined as a data URL when tools/fetch-font.sh has
// fetched it (the file is not committed: it is LGPL). Inlining is what makes
// the render identical on a machine that has no Tahoma: no network, no system
// font lookup, same metrics everywhere. Without the file the @font-face is
// omitted and the CSS fallback chain decides, which is why the chain is real.
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = new URL("../../", import.meta.url); // the repository root
const FONT_FILE = fileURLToPath(new URL("tools/fonts/tahoma.ttf", ROOT));
const OUT_DIR = fileURLToPath(new URL("dist/", ROOT));

const TITLE = "e-Plus sales invoice";
const SEARCH =
  "Arabic right-to-left pharmacy point-of-sale screen replicating a Windows desktop sales invoice for home delivery. Has a menu bar, left toolbar, invoice header, address list, totals strip and an editable items grid. Type an item code such as 63987 in the blue row and press Enter to add a line. Also called pharmacy invoice, ERP sales invoice, e-Plus clone.";

/** The @font-face for the Tahoma-metric face, inlined, or nothing when it was not fetched. */
async function fontFace() {
  if (!existsSync(FONT_FILE)) {
    console.warn("tools/fonts/tahoma.ttf missing: run `sh tools/fetch-font.sh` for a faithful render");
    return "";
  }
  const base64 = (await readFile(FONT_FILE)).toString("base64");
  const src = `url(data:font/ttf;base64,${base64}) format("truetype")`;
  return [
    `@font-face{font-family:Tahoma;src:${src};font-weight:400;font-style:normal;font-display:block}`,
    `@font-face{font-family:Tahoma;src:${src};font-weight:700;font-style:normal;font-display:block}`,
  ].join("\n");
}

const result = await build({
  entryPoints: ["src/main.ts"],
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2022",
  write: false,
});

const js = result.outputFiles[0].text.replaceAll("</script", "<\\/script");
const css = `${await fontFace()}\n${await readFile("src/ui/styles/app.css", "utf8")}`;
const markup = `<div class="stage"><div class="app" id="app"></div></div>\n<div class="toast" id="toast" role="status" aria-live="polite"></div>`;

const fragment = `<title>${TITLE}</title>
<meta name="claude:search" content="${SEARCH}">
<meta name="claude:viewport-fit-sides" content="cover">
<style>
${css}
</style>
${markup}
<script>${js}</script>
`;

const page = `<!doctype html>
<html lang="ar">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${TITLE}</title>
<style>
${css}
</style>
</head>
<body>
${markup}
<script>${js}</script>
</body>
</html>
`;

await mkdir("dist", { recursive: true });
await mkdir(OUT_DIR, { recursive: true });
await writeFile("dist/artifact.html", fragment);
await writeFile(`${OUT_DIR}index.html`, page);
console.log(`built dist/index.html (${(page.length / 1024).toFixed(1)} KB) and dist/artifact.html`);
