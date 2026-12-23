const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
const fs = require('fs');
const [file, out, ...ids] = process.argv.slice(2);
(async () => {
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const cdp = await p.target().createCDPSession();
  let tag = 'x', t0 = 0, n = 0;
  cdp.on('Page.screencastFrame', async f => {
    const t = Math.round(f.metadata.timestamp * 1000 - t0);
    fs.writeFileSync(`${out}/${tag}-${String(t).padStart(6, '0')}.jpg`, Buffer.from(f.data, 'base64')); n++;
    await cdp.send('Page.screencastFrameAck', {sessionId: f.sessionId}).catch(() => {});
  });
  await p.goto('file://' + file, {waitUntil: 'networkidle0'}); await p.evaluate(() => document.fonts.ready);
  for (const id of ids) {
    tag = id; t0 = Date.now();
    await cdp.send('Page.startScreencast', {format: 'jpeg', quality: 80, everyNthFrame: 1});
    await p.evaluate(id => Reveal.slide([...document.querySelectorAll('.slides > section')].findIndex(s => s.id === id)), id);
    await new Promise(r => setTimeout(r, +process.env.MS || 9000));
    await cdp.send('Page.stopScreencast');
  }
  console.log(JSON.stringify({errs, frames: n}));
  await b.close();
})();
