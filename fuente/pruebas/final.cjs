const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
(async () => {
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.argv[2], {waitUntil: 'networkidle0'}); await p.evaluate(() => document.fonts.ready);
  const r = await p.evaluate(() => { const ss = [...document.querySelectorAll('.slides > section')]; return {total: ss.length, sinPersonaje: ss.filter(s => !s.querySelector('.hero')).map(s => s.id)}; });
  console.log('slides', r.total, 'sin personaje:', JSON.stringify(r.sinPersonaje));
  for (const id of ['no-hay-mejor', 'tools-dar', 'menos-tools', 'regla-o-skill', 'pedir-controlar', 'hook-momentos', 'sub-ficha', 'workflow-o-loop', 'inventario', 'loop']) {
    const i = await p.evaluate(id => [...document.querySelectorAll('.slides > section')].findIndex(s => s.id === id), id);
    await p.evaluate(i => { const s = document.querySelectorAll('.slides > section')[i], h = s.querySelector('.hero'); window.__rows = new Set(); new MutationObserver(() => window.__rows.add(h.style.getPropertyValue('--r'))).observe(h, {attributes: true}); Reveal.slide(i); }, i);
    await new Promise(r => setTimeout(r, id === 'loop' ? 11000 : 14000));
    await p.evaluate(() => Reveal.getCurrentSlide().querySelector('[data-g="skip"]')?.click());
    for (let k = 0; k < 6; k++) { if (!await p.evaluate(() => { const s = Reveal.getCurrentSlide(); return !!(s._hint && s._hint()); })) break; await p.keyboard.press('ArrowRight'); await new Promise(r => setTimeout(r, 1500)); }
    await (async () => { for (let k = 0; k < 70; k++) { const r = await p.evaluate(() => { const s = Reveal.getCurrentSlide(); return s._pend ? (s._ready ? 'ya' : 'no') : 'nada'; }); if (r === 'nada') return; if (r === 'ya') { await p.keyboard.press('ArrowRight'); await new Promise(res => setTimeout(res, 7000)); return; } await new Promise(res => setTimeout(res, 200)); } })();
    await new Promise(r => setTimeout(r, 5000));  // el golpe final es automático: la pieza vuela después
    console.log(id, 'celebra:', await p.evaluate(() => window.__rows.has('5')), 'piezas:', await p.evaluate(id => document.querySelector('#' + id + ' .hud .inv .n').textContent, id));
  }
  console.log(JSON.stringify({errs})); await b.close();
})();
