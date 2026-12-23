const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
const fs = require('fs');
(async () => {
  const [file, out] = process.argv.slice(2);
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + file, {waitUntil: 'networkidle0'}); await p.evaluate(() => document.fonts.ready);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const go = id => p.evaluate(id => Reveal.slide([...document.querySelectorAll('.slides > section')].findIndex(s => s.id === id)), id);
  await go('casos'); await wait(4500);
  const right = await p.evaluate(() => [...document.querySelectorAll('#casos .caso')].map(c => c.dataset.o.split('|').indexOf(c.querySelector('.res .tagp').textContent)));
  for (const r of right) { await p.keyboard.press(String(r + 1)); await wait(2100); }
  await go('inventario'); await wait(6000);
  const cdp = await p.target().createCDPSession(); let t0 = 0;
  cdp.on('Page.screencastFrame', async f => { fs.writeFileSync(`${out}/pt-${String(Math.round(f.metadata.timestamp * 1000 - t0)).padStart(6, '0')}.jpg`, Buffer.from(f.data, 'base64')); await cdp.send('Page.screencastFrameAck', {sessionId: f.sessionId}).catch(() => {}); });
  t0 = Date.now(); await cdp.send('Page.startScreencast', {format: 'jpeg', quality: 90});
  await p.keyboard.press('ArrowRight'); await wait(1200); await p.keyboard.press('ArrowRight');  // invoca el ritual y lo salta: el portal se abre
  await wait(5000);
  const probe = () => p.evaluate(() => { const po = document.querySelector('#inventario .portal'), cs = getComputedStyle(po); return [po.getAnimations().map(a => a.animationName || 'waapi').join(','), cs.backgroundPositionX, cs.backgroundPositionY].join(' | '); });
  const st = [];
  for (let k = 0; k < 6; k++) { st.push(await probe()); await wait(170); }
  await p.screenshot({path: out + '/portal-name.png'});
  await p.keyboard.press('ArrowRight'); await wait(2400);  // cruza el portal
  await cdp.send('Page.stopScreencast');
  console.log(JSON.stringify(st), await p.evaluate(() => Reveal.getCurrentSlide().id), JSON.stringify({errs}));
  await b.close();
})();
