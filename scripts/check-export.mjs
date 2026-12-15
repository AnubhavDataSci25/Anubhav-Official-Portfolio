import { access, copyFile, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const output = new URL("../out/", import.meta.url);
const origin = "https://preview.invalid";
const topRoutes = ["about", "qualifications", "achievements", "projects", "blog", "services", "contact"];
const homepage = await readFile(new URL("index.html", output), "utf8");
const canonicalOrigin = homepage.match(/<link rel="canonical" href="([^"]+)"/)?.[1];

function legacyPage(destination) {
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Page moved | Anubhav Yadav</title>
<meta name="robots" content="noindex, follow">
<script>location.replace(${JSON.stringify(destination)} + location.search + location.hash)</script>
<meta http-equiv="refresh" content="0; url=${destination}">
<link rel="canonical" href="${canonicalOrigin ? new URL(destination, canonicalOrigin).href : destination}">
<p>This page has moved. <a href="${destination}">Continue to the new page</a>.</p>
</html>
`;
}

const aliases = topRoutes.map((route) => [`${route}.html`, `/${route}/`]);
const blogEntries = await readdir(new URL("blog/", output), { withFileTypes: true });
for (const entry of blogEntries) {
  if (entry.isDirectory() && /^[a-z0-9-]+$/.test(entry.name)) {
    aliases.push([`blog/${entry.name}.html`, `/blog/${entry.name}/`]);
  }
}

for (const [source, destination] of aliases) {
  await access(new URL(`.${destination}index.html`, output));
  await writeFile(new URL(source, output), legacyPage(destination));
}

async function htmlFiles(path = "") {
  const entries = await readdir(new URL(path || "./", output), { withFileTypes: true });
  const nested = await Promise.all(entries
    .filter((entry) => !entry.name.startsWith("_"))
    .map((entry) => {
      const name = join(path, entry.name).replaceAll("\\", "/");
      return entry.isDirectory() ? htmlFiles(`${name}/`) : name.endsWith(".html") ? [name] : [];
    }));
  return nested.flat();
}

const files = await htmlFiles();

// Next's Windows exporter stores route segments in folders. The browser
// prefetch client also requests the flattened names used by static hosts.
async function addSegmentAliases(directory, name) {
  const entries = await readdir(new URL(`${name}/`, directory), { withFileTypes: true });
  for (const entry of entries) {
    const segment = `${name}/${entry.name}`;
    if (entry.isDirectory()) await addSegmentAliases(directory, segment);
    else if (entry.name.endsWith(".txt")) {
      await copyFile(new URL(segment, directory), new URL(segment.replaceAll("/", "."), directory));
    }
  }
}

for (const file of files.filter((entry) => entry.endsWith("index.html"))) {
  const directory = new URL("./", new URL(file, output));
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && entry.name.startsWith("__next.")) await addSegmentAliases(directory, entry.name);
  }
}

const errors = [];
for (const file of files) {
  const contents = await readFile(new URL(file, output), "utf8");
  const links = contents.matchAll(/\s(?:href|src|srcSet)="([^"]+)"/gi);
  for (const [, value] of links) {
    for (const reference of value.split(",").map((candidate) => candidate.trim().split(/\s+/)[0])) {
      if (!reference.startsWith("/") && !reference.startsWith("#")) continue;
      const url = new URL(reference, new URL(file, origin));
      if (url.origin !== origin) continue;
      const path = url.pathname.endsWith("/") ? `${url.pathname}index.html` : url.pathname;
      try {
        const target = new URL(`.${path}`, output);
        await access(target);
        if (url.hash && path.endsWith(".html")) {
          const destination = path.slice(1) === file ? contents : await readFile(target, "utf8");
          if (!destination.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`)) {
            errors.push(`${file} → missing anchor ${reference}`);
          }
        }
      } catch {
        errors.push(`${file} → missing file ${reference}`);
      }
    }
  }
}

if (errors.length > 0) throw new Error([...new Set(errors)].join("\n"));
console.log(`Verified local destinations and assets across ${files.length} HTML files, including ${aliases.length} legacy paths.`);
