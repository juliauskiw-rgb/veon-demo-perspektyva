// VEON demo base: technical setup only. Visual design comes from design/concept.md of each client.
import { defineConfig } from "astro/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// With the default base "/" the built page uses relative asset paths (./_astro/…, ./logo-…),
// so dist/index.html also opens from a file:// path or any sub-folder. A build with
// `--base /<repo>/` (GitHub Pages publish) keeps Astro's own prefixed paths untouched.
function relativeAssets() {
  let base = "/";
  return {
    name: "veon-relative-assets",
    hooks: {
      "astro:config:done": ({ config }) => { base = config.base || "/"; },
      "astro:build:done": ({ dir }) => {
        if (base !== "/") return;
        const root = path.resolve(fileURLToPath(dir));
        const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
          const p = path.join(d, e.name);
          return e.isDirectory() ? walk(p) : [p];
        });
        for (const file of walk(root)) {
          if (file.endsWith(".html") && path.dirname(file) === root) {
            const src = fs.readFileSync(file, "utf8");
            const out = src.replace(/([\s"'(,=])\/(_astro\/|logo-)/g, "$1./$2");
            if (out !== src) fs.writeFileSync(file, out);
          } else if (file.endsWith(".css") && path.basename(path.dirname(file)) === "_astro") {
            const src = fs.readFileSync(file, "utf8");
            const out = src.replace(/url\((\s*["']?)\/_astro\//g, "url($1./");
            if (out !== src) fs.writeFileSync(file, out);
          }
        }
      },
    },
  };
}

export default defineConfig({
  build: { inlineStylesheets: "auto" },
  compressHTML: true,
  devToolbar: { enabled: false },
  integrations: [relativeAssets()],
});
