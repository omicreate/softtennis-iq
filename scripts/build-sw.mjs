// ビルド後に dist/sw.js の事前キャッシュ一覧とバージョンを埋め込む
// ルート別コード分割（React.lazy）後もオフラインで全ツールが動くよう、assets/*.{js,css} をすべて事前キャッシュに含める
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const dist = new URL("../dist/", import.meta.url);
const assetFiles = readdirSync(new URL("assets/", dist))
  .filter((name) => /\.(js|css)$/.test(name))
  .sort()
  .map((name) => `./assets/${name}`);

const shell = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-192.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
  "./hawk-sensei.png",
  "./hawk-mark.png",
  ...assetFiles,
];

const version = createHash("sha256").update(shell.join("\n")).digest("hex").slice(0, 10);
const swPath = new URL("sw.js", dist);
const sw = readFileSync(swPath, "utf8")
  .replaceAll("__VERSION__", version)
  .replaceAll("__PRECACHE__", JSON.stringify(shell, null, 2));
writeFileSync(swPath, sw);
console.log(`sw.js: version=${version}, precache=${shell.length} files`);
