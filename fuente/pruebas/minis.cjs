const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
(async () => {
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.argv[2], {waitUntil: 'networkidle0'}); await p.evaluate(() => document.fonts.ready);
  const ids = await p.evaluate(() => [...document.querySelectorAll('section[data-mini]')].map(s => s.id));
  for (const id of ids) {
    await p.evaluate(id => { const ss = [...document.querySelectorAll('.slides > section')], i = ss.findIndex(s => s.id === id), h = ss[i].querySelector(':scope > .hero'); window.__a = []; new MutationObserver(() => window.__a.push(h.style.getPropertyValue('--r'))).observe(h, {attributes: true, attributeFilter: ['style']}); Reveal.slide(i); }, id);
    await new Promise(r => setTimeout(r, 4000));
    await p.evaluate(() => !!(Reveal.getCurrentSlide()._hint && Reveal.getCurrentSlide()._hint())) && (await p.keyboard.press('ArrowRight'), await new Promise(r => setTimeout(r, 9000)));
    await (async () => { for (let k = 0; k < 70; k++) { const r = await p.evaluate(() => { const s = Reveal.getCurrentSlide(); return s._pend ? (s._ready ? 'ya' : 'no') : 'nada'; }); if (r === 'nada') return; if (r === 'ya') { await p.keyboard.press('ArrowRight'); await new Promise(res => setTimeout(res, 7000)); return; } await new Promise(res => setTimeout(res, 200)); } })();
    if (id === 'sub-paralelo') await p.screenshot({path: process.argv[3] + '/mini-22.png'});
    console.log(id, JSON.stringify(await p.evaluate(id => { const s = document.getElementById(id), m = s.querySelector('.mini'); return {sub: m.querySelector('.mhp p').textContent, ronda: `${+s.dataset.round + 1}/${s.dataset.rounds}`, barras: s.querySelectorAll('.mini .hpbar i.gone').length, visible: getComputedStyle(m).opacity, achive: window.__a.includes('5'), guitarra: true}; }, id)));
  }
  console.log(JSON.stringify({errs})); await b.close();
})();
