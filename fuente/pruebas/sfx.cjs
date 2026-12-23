const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
(async () => {
  const [file] = process.argv.slice(2);
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.evaluateOnNewDocument(() => { window.__au = new Set(); const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__au.add(this); return play.call(this); }; });
  await p.goto('file://' + file, {waitUntil: 'networkidle0'});
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const now = () => p.evaluate(() => [...window.__au].filter(a => !a.paused).map(a => a.src.split('/').pop() + '@' + a.currentTime.toFixed(1) + ' v' + a.volume.toFixed(2)).join(', ') || '(silencio)');
  await wait(2500); console.log('señuelo      ', await now());
  await p.keyboard.press('ArrowRight');
  for (const ms of [500, 1500, 2500, 3600, 4600, 6000]) { await wait(ms - (ms > 500 ? [500, 1500, 2500, 3600, 4600, 6000][[500, 1500, 2500, 3600, 4600, 6000].indexOf(ms) - 1] : 0)); console.log(('+' + ms + ' ms').padEnd(13), await p.evaluate(() => Reveal.getCurrentSlide().id), await now()); }
  console.log(JSON.stringify({errs})); await b.close();
})();
