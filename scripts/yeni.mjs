// Kullanım: npm run yeni -- <slug>
// public/videolar/<slug>/ klasörünü örnek video.json ile açar.
import fs from "node:fs";
const slug = process.argv[2];
if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
  console.error("Kullanım: npm run yeni -- <slug>   (küçük harf, rakam, tire: ör. chatgpt-gizli-ozellik)");
  process.exit(1);
}
const hedef = `public/videolar/${slug}`;
if (fs.existsSync(hedef)) {
  console.error(`${hedef} zaten var.`);
  process.exit(1);
}
fs.mkdirSync(hedef, { recursive: true });
fs.copyFileSync("public/videolar/ornek/video.json", `${hedef}/video.json`);
console.log(`✅ ${hedef} hazır. Şimdi:\n 1) aroll.mp4 ve ekran kayıtlarını bu klasöre at\n 2) video.json'u Claude'un verdiğiyle değiştir\n 3) npm run altyazi -- ${slug}\n 4) npm run studio  (önizleme)  /  npm run hepsi -- ${slug}`);
