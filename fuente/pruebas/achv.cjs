const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
(async () => {
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.argv[2], {waitUntil: 'networkidle0'}); await p.evaluate(() => document.fonts.ready);
  for (const id of ['no-hay-mejor', 'tools-dar', 'menos-tools', 'regla-o-skill', 'pedir-controlar', 'hook-momentos', 'sub-ficha', 'workflow-o-loop', 'inventario']) {
    await p.evaluate(id => { const ss = [...document.querySelectorAll('.slides > section')], i = ss.findIndex(s => s.id === id), h = ss[i].querySelector(':scope > .hero'); window.__l = []; const t0 = performance.now(); new MutationObserver(() => window.__l.push([Math.round(performance.now() - t0), h.style.getPropertyValue('--r') + '/' + h.style.getPropertyValue('--c')])).observe(h, {attributes: true, attributeFilter: ['style']}); Reveal.slide(i); }, id);
    await new Promise(r => setTimeout(r, 14000));
    await p.evaluate(() => Reveal.getCurrentSlide().querySelector('[data-g="skip"]')?.click());
    for (let k = 0; k < 6; k++) { if (!await p.evaluate(() => { const s = Reveal.getCurrentSlide(); return !!(s._hint && s._hint()); })) break; await p.keyboard.press('ArrowRight'); await new Promise(r => setTimeout(r, 1500)); }
    await (async () => { for (let k = 0; k < 70; k++) { const r = await p.evaluate(() => { const s = Reveal.getCurrentSlide(); return s._pend ? (s._ready ? 'ya' : 'no') : 'nada'; }); if (r === 'nada') return; if (r === 'ya') { await p.keyboard.press('ArrowRight'); await new Promise(res => setTimeout(res, 7000)); return; } await new Promise(res => setTimeout(res, 200)); } })();
    const l = await p.evaluate(() => window.__l); const seqv = []; let last = '';
    for (const [, v] of l) { if (v !== last) seqv.push(v); last = v; }
    const a = seqv.findIndex(v => v.startsWith('5/')), achive = seqv.slice(a, a + 11).join(' ');
    await new Promise(r => setTimeout(r, 5000));  // el golpe final es automático: la pieza vuela después
    console.log(id, '| saluda:', seqv.some(v => v.startsWith('7/')), '| achive:', achive);
  }
  console.log(JSON.stringify({errs})); await b.close();
})();
