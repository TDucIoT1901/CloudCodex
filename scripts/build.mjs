import { build } from "esbuild";
import { readFile, mkdir, cp, rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import { chapters } from "../src/catalog.js";
const icons = new Set([
  ...chapters.map((c) => c.icon),
  "layout-dashboard",
  "library-big",
  "bookmark",
  "notebook-pen",
  "orbit",
  "chart-no-axes-column-increasing",
  "layers-2",
  "menu",
  "search",
  "x",
  "clock-3",
  "book-open",
  "play",
  "rotate-ccw",
  "flask-conical",
  "circle-check-big",
  "files",
]);
const symbols = await Promise.all(
  [...icons].map(async (name) => {
    const svg = await readFile(
      "node_modules/lucide/icons/" + name + ".svg",
      "utf8",
    );
    return (
      '<symbol id="' +
      name +
      '" viewBox="0 0 24 24">' +
      svg.slice(
        svg.indexOf(">", svg.indexOf("<svg")) + 1,
        svg.lastIndexOf("</svg>"),
      ) +
      "</symbol>"
    );
  }),
);
const client = await build({
  entryPoints: ["src/client.js"],
  bundle: true,
  minify: true,
  write: false,
  format: "esm",
});
const font = "node_modules/@fontsource-variable/inter/files/inter-";
const files = {
  "/app.css": ["text/css; charset=utf-8", await readFile("public/app.css")],
  "/hero.webp": ["image/webp", await readFile("public/hero.webp")],
  "/client.js": [
    "text/javascript; charset=utf-8",
    client.outputFiles[0].contents,
  ],
  "/icons.svg": [
    "image/svg+xml",
    '<svg xmlns="http://www.w3.org/2000/svg">' + symbols.join("") + "</svg>",
  ],
  "/favicon.svg": [
    "image/svg+xml",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="9" fill="#e65835"/><g fill="none" stroke="white" stroke-width="2.5"><circle cx="20" cy="20" r="10"/><ellipse cx="20" cy="20" rx="17" ry="7" transform="rotate(-36 20 20)"/></g></svg>',
  ],
  "/inter.woff2": [
    "font/woff2",
    await readFile(font + "latin-wght-normal.woff2"),
  ],
  "/inter-vi.woff2": [
    "font/woff2",
    await readFile(font + "vietnamese-wght-normal.woff2"),
  ],
};
const assets = Object.fromEntries(
  Object.entries(files).map(([url, [type, data]]) => [
    url,
    [type, Buffer.from(data).toString("base64")],
  ]),
);
const hash = createHash("sha256").update(JSON.stringify(assets));
for (const file of [
  "content/lessons.json",
  "src/catalog.js",
  "src/views.js",
  "src/labs.js",
  "src/progress.js",
  "src/worker.js",
])
  hash.update(await readFile(file));
const revision = hash.digest("hex").slice(0, 12);
await rm("dist", { recursive: true, force: true });
await mkdir("dist/server", { recursive: true });
await mkdir("dist/.openai", { recursive: true });
await build({
  entryPoints: ["src/worker.js"],
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  outfile: "dist/server/index.js",
  plugins: [
    {
      name: "static-assets",
      setup(b) {
        b.onResolve({ filter: /^atlas:assets$/ }, () => ({
          path: "assets",
          namespace: "virtual",
        }));
        b.onLoad({ filter: /.*/, namespace: "virtual" }, () => ({
          contents:
            "export const assets=" +
            JSON.stringify(assets) +
            ";export const revision=" +
            JSON.stringify(revision) +
            ";",
          loader: "js",
        }));
      },
    },
  ],
});
await cp(".openai/hosting.json", "dist/.openai/hosting.json");
await cp("drizzle", "dist/drizzle", { recursive: true });
console.log(
  "Built Web Atlas " +
    revision +
    " with " +
    chapters.length +
    " chapters and " +
    Object.keys(assets).length +
    " static assets.",
);
