const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
(async () => {
  const [file, out] = process.argv.slice(2);
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/musica/.test(m.text())) errs.push(m.text()); });
  await p.goto('file://' + file, {waitUntil: 'networkidle0'});
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const st = id => p.evaluate(id => { const s = document.getElementById(id), m = s.querySelector('.mini'), a = s.querySelector('.aha'); return {slide: Reveal.getCurrentSlide().id, ready: !!s._ready, pend: !!s._pend, mini: m && getComputedStyle(m).opacity, aha: a && getComputedStyle(a).opacity, piezas: s.querySelector('.hud .inv .n').textContent, tip: !!s.querySelector('.fintip')}; }, id);
  for (const id of ['no-hay-mejor', 'sub-ficha']) {
    await p.evaluate(id => Reveal.slide([...document.querySelectorAll('.slides > section')].findIndex(s => s.id === id)), id);
    // el jefe entra y espera; una flecha: ataca, el personaje esquiva y el golpe final sale solo
    await wait(4000); console.log(id, 'espera', JSON.stringify(await st(id)));
    await p.keyboard.press('ArrowRight'); await wait(9000); console.log(id, 'tras una →', JSON.stringify(await st(id)));
    await p.keyboard.press('ArrowRight'); await wait(2200); console.log(id, '→ de nuevo:', await p.evaluate(() => Reveal.getCurrentSlide().id));
  }
  // los números de la barra de arriba siguen en una línea
  console.log('hud', await p.evaluate(() => { const l = document.querySelector('#casos .hud .lv'); return l.textContent + ' | alto ' + l.offsetHeight; }));
  console.log(JSON.stringify({errs})); await b.close();
})();
