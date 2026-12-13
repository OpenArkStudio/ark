import { copyFile, cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, sep } from "node:path";
import { docsBase, pagesBase, pagesOrigin } from "./site-url.mjs";

const output = "dist-pages";
const docs = "dist";
const routes = JSON.parse(await readFile(new URL("../src/legacy-routes.json", import.meta.url), "utf8"));
const aliases = new Set(Object.keys(routes).map(route => join(route.slice(1), "index.html")));

await rm(output, { recursive: true, force: true });
await cp(docs, join(output, "docs"), { recursive: true });

const landing = await readFile(new URL("pages-landing.html", import.meta.url), "utf8");
const canonical = new URL(pagesBase + "/", pagesOrigin).href;
await writeFile(join(output, "index.html"), landing.replace("__CANONICAL__", canonical));
await copyFile(join(docs, "404.html"), join(output, "404.html"));
await copyFile(join(docs, "robots.txt"), join(output, "robots.txt"));

// When GitHub redirects an old github.io link to this domain, it preserves
// the path below the project root. Keep that path working for published pages.
for (const file of await readdir(docs, { recursive: true })) {
  if (!file.endsWith(sep + "index.html")) continue;
  const filename = join(output, file);
  await mkdir(dirname(filename), { recursive: true });
  if (aliases.has(file)) {
    await copyFile(join(docs, file), filename);
  } else {
    const route = file.slice(0, -"index.html".length).split(sep).map(encodeURIComponent).join("/");
    const target = docsBase + "/" + route;
    const redirect = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="robots" content="noindex">
  <link rel="canonical" href="${target}">
  <meta http-equiv="refresh" content="0; url=${target}">
  <title>Moved | ARK</title>
</head>
<body>
  <h1>Moved</h1>
  <a href="${target}">Continue to the documentation</a>
  <script>location.replace(${JSON.stringify(target)} + location.search + location.hash);</script>
</body>
</html>
`;
    await writeFile(filename, redirect);
  }
}
console.log(`Packaged the ARK landing page and docs at ${docsBase}/.`);
