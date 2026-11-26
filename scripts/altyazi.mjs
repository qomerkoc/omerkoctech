// Kullanım: npm run altyazi -- <slug>
// A-roll'un sesini Whisper (whisper.cpp, Mac'te yerel) ile Türkçe kelime kelime transkript eder
// ve public/videolar/<slug>/altyazi.json dosyasını yazar.
// İlk çalıştırmada whisper.cpp ve model (~1.6 GB) indirilir, sonra hep hazırdır.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  downloadWhisperModel,
  installWhisperCpp,
  toCaptions,
  transcribe,
} from "@remotion/install-whisper-cpp";

const slug = process.argv[2];
if (!slug) {
  console.error("Kullanım: npm run altyazi -- <slug>   (ör. npm run altyazi -- chatgpt-gizli-ozellik)");
  process.exit(1);
}

const kok = path.join(process.cwd(), "public", "videolar", slug);
const veri = JSON.parse(fs.readFileSync(path.join(kok, "video.json"), "utf8"));
const aroll = path.join(kok, veri.aroll);
if (!fs.existsSync(aroll)) {
  console.error(`A-roll bulunamadı: ${aroll}`);
  process.exit(1);
}

const WHISPER_YOL = path.join(process.cwd(), ".whisper");
const SURUM = "1.5.5";
const MODEL = process.env.WHISPER_MODEL ?? "large-v3-turbo"; // daha hızlı için: WHISPER_MODEL=medium

await installWhisperCpp({ to: WHISPER_YOL, version: SURUM, printOutput: true });
await downloadWhisperModel({ folder: WHISPER_YOL, model: MODEL, printOutput: true });

const wav = path.join(kok, ".ses-16k.wav");
console.log("Ses çıkarılıyor...");
execFileSync("npx", ["remotion", "ffmpeg", "-y", "-i", aroll, "-ar", "16000", "-ac", "1", wav], { stdio: "inherit" });

console.log(`Transkript ediliyor (${MODEL})...`);
const cikti = await transcribe({
  inputPath: wav,
  whisperPath: WHISPER_YOL,
  whisperCppVersion: SURUM,
  model: MODEL,
  modelFolder: WHISPER_YOL,
  tokenLevelTimestamps: true,
  language: "tr",
  splitOnWord: true,
  printOutput: false,
});

const { captions } = toCaptions({ whisperCppOutput: cikti });
fs.writeFileSync(path.join(kok, "altyazi.json"), JSON.stringify(captions, null, 2));
fs.rmSync(wav, { force: true });
console.log(`✅ ${captions.length} kelime -> public/videolar/${slug}/altyazi.json`);
console.log("Yanlış yazılan kelime varsa altyazi.json içinde 'text' alanını elle düzeltebilirsin.");
