import puppeteer from "file:///C:/Users/User/AppData/Local/Temp/puppeteer-test/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";
import fs from "node:fs";
import path from "node:path";

const url = process.argv[2] || "http://localhost:3000";
const label = process.argv[3] || "";
const vw = parseInt(process.argv[4] || "1440", 10);
const vh = parseInt(process.argv[5] || "900", 10);

const dir = "D:/web-cat/temporary screenshots";
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const existing = fs.readdirSync(dir).filter((f) => /^screenshot-\d+/.test(f));
const nextN = existing.reduce((max, f) => {
  const m = f.match(/^screenshot-(\d+)/);
  return m ? Math.max(max, parseInt(m[1], 10) + 1) : max;
}, 1);

const fileName = `screenshot-${nextN}${label ? "-" + label : ""}.png`;
const outPath = path.join(dir, fileName);

const browser = await puppeteer.launch({
  executablePath: "C:/Users/User/.cache/puppeteer/chrome/win64-148.0.7778.167/chrome-win64/chrome.exe",
  headless: true,
});
const page = await browser.newPage();
await page.setViewport({ width: vw, height: vh });
await page.goto(url, { waitUntil: "networkidle0" });

// scroll through the page so scroll-triggered reveals/animations fire before capture
// (force instant scroll — CSS scroll-behavior:smooth would otherwise fight the loop)
await page.evaluate(async () => {
  const prevBehavior = document.documentElement.style.scrollBehavior;
  document.documentElement.style.scrollBehavior = "auto";
  const distance = 300;
  const delay = 60;
  let total = 0;
  const scrollHeight = document.body.scrollHeight;
  while (total < scrollHeight) {
    window.scrollTo(0, total);
    total += distance;
    await new Promise((r) => setTimeout(r, delay));
  }
  window.scrollTo(0, scrollHeight);
  await new Promise((r) => setTimeout(r, 300));
  window.scrollTo(0, 0);
  document.documentElement.style.scrollBehavior = prevBehavior;
  await new Promise((r) => setTimeout(r, 200));
});

await page.screenshot({ path: outPath, fullPage: true });
await browser.close();

console.log(`Saved ${outPath}`);
