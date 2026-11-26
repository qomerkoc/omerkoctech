import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setEntryPoint("src/index.ts");
// İstersen kendi Chrome'unu kullan: TARAYICI=/yol/chrome npm run reels -- <slug>
if (process.env.TARAYICI) Config.setBrowserExecutable(process.env.TARAYICI);
