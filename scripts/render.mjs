// Kullanım: npm run reels -- <slug>  |  npm run shorts -- <slug>  |  npm run hepsi -- <slug>
// Çıktı: cikti/<slug>-reels.mp4 / cikti/<slug>-shorts.mp4
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const secim = process.argv[2];
const slug = process.argv[3];
if (!["reels", "shorts", "hepsi"].includes(secim) || !slug) {
  console.error("Kullanım: npm run reels -- <slug> | npm run shorts -- <slug> | npm run hepsi -- <slug>");
  process.exit(1);
}
if (!fs.existsSync(`public/videolar/${slug}/video.json`)) {
  console.error(`public/videolar/${slug}/video.json yok.`);
  process.exit(1);
}

fs.mkdirSync("cikti", { recursive: true });
for (const platform of secim === "hepsi" ? ["reels", "shorts"] : [secim]) {
const kompozisyon = platform === "reels" ? "Reels" : "Shorts";
const cikti = `cikti/${slug}-${platform}.mp4`;
execFileSync(
  "npx",
  [
    "remotion",
    "render",
    "src/index.ts",
    kompozisyon,
    cikti,
    `--props=${JSON.stringify({ slug, platform })}`,
    "--codec=h264",
    "--crf=18",
  ],
  { stdio: "inherit" },
);
console.log(`✅ ${cikti}`);
}
