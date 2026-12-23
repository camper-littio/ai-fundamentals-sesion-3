const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
(async () => {
  const [file] = process.argv.slice(2);
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.evaluateOnNewDocument(() => { window.__au = new Set(); const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__au.add(this); return play.call(this); }; });
  await p.goto('file://' + file, {waitUntil: 'networkidle0'});
  await new Promise(r => setTimeout(r, 2500));
  await p.evaluate(() => { window.__log = []; const t0 = performance.now(); const pix = document.getElementById('pix'); const f = () => { const t = performance.now() - t0; window.__log.push([Math.round(t), Reveal.getCurrentSlide().id, getComputedStyle(pix).display, [...pix.children].filter(x => x.style.opacity === '1').length, [...window.__au].filter(a => !a.paused).map(a => a.src.split('/').pop() + '@' + a.currentTime.toFixed(1)).join(',')]); if (t < 5200) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await p.keyboard.press('ArrowRight');
  await new Promise(r => setTimeout(r, 5500));
  const log = await p.evaluate(() => window.__log);
  let last = '';
  for (const [t, id, d, n, au] of log) { const k = id + d + Math.round(n / 100) + au.split('@')[0]; if (k !== last || t % 500 < 17) console.log(String(t).padStart(5), id.padEnd(6), d.padEnd(5), String(n).padStart(3), au); last = k; }
  console.log(JSON.stringify({errs})); await b.close();
})();
