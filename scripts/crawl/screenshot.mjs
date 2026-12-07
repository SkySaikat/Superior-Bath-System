// Full-page screenshots of the live site via Chrome DevTools Protocol (no npm deps, Node >= 22).
// Usage: node scripts/crawl/screenshot.mjs <outDir> <name>=<url>[@mobile] ...
// Scrolls the page first so lazy-loaded images render, then captures beyond the viewport.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
// The live server drops requests whose UA contains "(KHTML, like Gecko)".
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/130.0 Safari/537.36';
const [outDir, ...targets] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const port = Number(process.env.CDP_PORT) || 9300 + Math.floor(Math.random() * 600);
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'sbs-shot-'))}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function connect() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error('chrome did not start');
}

const ws = new WebSocket(await connect());
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
};
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;

await send('Page.enable');
await send('Network.enable');
await send('Network.setUserAgentOverride', { userAgent: UA });

for (const t of targets) {
  let [name, url] = [t.slice(0, t.indexOf('=')), t.slice(t.indexOf('=') + 1)];
  const mobile = url.endsWith('@mobile');
  if (mobile) url = url.slice(0, -7);
  const width = mobile ? 390 : (Number(process.env.WIDTH) || 1440), vh = mobile ? 844 : 900;
  await send('Emulation.setDeviceMetricsOverride', { width, height: vh, deviceScaleFactor: 1, mobile });
  await send('Page.navigate', { url });
  await sleep(6000);
  // scroll through the page to trigger lazy loading
  await evaluate(`(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=600){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,250));}window.scrollTo(0,0);await new Promise(r=>setTimeout(r,1500));})()`);
  const h = Math.min(await evaluate('document.documentElement.scrollHeight'), 16000);
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: h, scale: 1 } });
  writeFileSync(join(outDir, `${name}.png`), Buffer.from(shot.result.data, 'base64'));
  console.log(name, width, h);
}
ws.close();
chrome.kill();
