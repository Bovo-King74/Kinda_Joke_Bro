import { chromium } from "playwright-core";
import fs from "node:fs";
const browser = await chromium.launch({
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ??
    (fs.existsSync(
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    )
      ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
      : undefined),
  headless: true,
});
const page = await browser.newPage();
await page.goto(process.env.KJB_URL ?? "http://127.0.0.1:5173");
const names = ["music", "sfx", "npc", "voice/leati"].flatMap((dir) =>
  fs
    .readdirSync(`public/assets/audio/${dir}`)
    .filter((n) => /\.(ogg|wav)$/.test(n))
    .map((n) => `${dir}/${n}`),
);
const report = await page.evaluate(async (names) => {
  const ctx = new AudioContext();
  const results = [];
  for (const name of names) {
    try {
      const response = await fetch("/assets/audio/" + name);
      const b = await ctx.decodeAudioData(await response.arrayBuffer());
      results.push({
        name,
        duration: b.duration,
        channels: b.numberOfChannels,
        sampleRate: b.sampleRate,
        ok: b.length > 0,
      });
    } catch (e) {
      results.push({ name, ok: false, error: String(e) });
    }
  }
  await ctx.close();
  return results;
}, names);
fs.writeFileSync(
  "docs/qa/reports/audio-browser.json",
  JSON.stringify(report, null, 2),
);
console.log(
  `${report.filter((r) => r.ok).length}/${report.length} audio decodificati in Chrome`,
);
await browser.close();
if (report.some((r) => !r.ok)) process.exitCode = 1;
