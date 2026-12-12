// Bundles src/main.ts and writes two files:
//   dist/index.html     full standalone page
//   dist/artifact.html  fragment (no <html>/<head>/<body>) for the Artifact host
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const FONT = "https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;600;700&display=swap";
const TITLE = "e-Plus sales invoice";
const SEARCH =
  "Arabic right-to-left pharmacy point-of-sale screen replicating a Windows desktop sales invoice for home delivery. Has a menu bar, left toolbar, invoice header, address list, totals strip and an editable items grid. Type an item code such as 63987 in the blue row and press Enter to add a line. Also called pharmacy invoice, ERP sales invoice, e-Plus clone.";

const result = await build({
  entryPoints: ["src/main.ts"],
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2022",
  write: false,
});

const js = result.outputFiles[0].text.replaceAll("</script", "<\\/script");
const css = await readFile("src/ui/styles/app.css", "utf8");
const markup = `<div class="stage"><div class="app" id="app"></div></div>\n<div class="toast" id="toast" role="status" aria-live="polite"></div>`;

const fragment = `<title>${TITLE}</title>
<meta name="claude:search" content="${SEARCH}">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="${FONT}">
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
<link rel="stylesheet" href="${FONT}">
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
await writeFile("dist/artifact.html", fragment);
await writeFile("dist/index.html", page);
console.log(`built dist/artifact.html (${(fragment.length / 1024).toFixed(1)} KB)`);
