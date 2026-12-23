const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
const fs = require('fs');
(async () => {
  const [file, out] = process.argv.slice(2);
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + file, {waitUntil: 'networkidle0'}); await p.evaluate(() => document.fonts.ready);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  await p.evaluate(() => Reveal.slide([...document.querySelectorAll('.slides > section')].findIndex(s => s.id === 'jefe')));
  const correct = () => p.evaluate(() => { const q = document.querySelector('#jefe .qq').textContent, li = [...document.querySelectorAll('#jefe .qs li')].find(l => q.includes(l.textContent)); return [...document.querySelectorAll('#jefe .opt')].findIndex(o => o.textContent.includes(li.dataset.a)); });
  const ready = async () => { for (let k = 0; k < 80; k++) { if (await p.evaluate(() => { const o = [...document.querySelectorAll('#jefe .opt')]; return o.length === 3 && o.every(x => !x.disabled) && getComputedStyle(document.querySelector('#jefe .opts')).opacity === '1'; })) { await wait(400); return; } await wait(150); } };
  for (let q = 0; q < 2; q++) { await ready(); await p.keyboard.press(String((await correct()) + 1)); }
  await ready();
  const cdp = await p.target().createCDPSession(); let t0 = 0;
  cdp.on('Page.screencastFrame', async f => { fs.writeFileSync(`${out}/rr-${String(Math.round(f.metadata.timestamp * 1000 - t0)).padStart(6, '0')}.jpg`, Buffer.from(f.data, 'base64')); await cdp.send('Page.screencastFrameAck', {sessionId: f.sessionId}).catch(() => {}); });
  t0 = Date.now(); await cdp.send('Page.startScreencast', {format: 'jpeg', quality: 80});
  await p.keyboard.press(String((await correct()) + 1));
  await wait(7500); await cdp.send('Page.stopScreencast');
  console.log(JSON.stringify({errs})); await b.close();
})();
