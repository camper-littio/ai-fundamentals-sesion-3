const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
(async () => {
  const [file, out] = process.argv.slice(2);
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'assert') errs.push(m.text()); });
  await p.goto('file://' + file, {waitUntil: 'networkidle0'}); await p.evaluate(() => document.fonts.ready);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const go = id => p.evaluate(id => Reveal.slide([...document.querySelectorAll('.slides > section')].findIndex(s => s.id === id)), id);
  const st = () => p.evaluate(() => { const s = document.getElementById('casos'); return [Reveal.getCurrentSlide().id, s.querySelector('.hud .inv .n').textContent, s.querySelectorAll('.res:not([hidden])').length, s.querySelectorAll('.kdot').length, s.querySelectorAll('.mcb').length].join(' | '); });
  await go('casos'); await wait(4500); console.log('inicio', await st());
  await p.screenshot({path: out + '/ctl.png'});
  const right = await p.evaluate(() => [...document.querySelectorAll('#casos .caso')].map(c => c.dataset.o.split('|').indexOf(c.querySelector('.res .tagp').textContent)));
  for (const r of right.slice(0, 2)) { await p.keyboard.press(String(r + 1)); await wait(2100); }
  console.log('2 aciertos', await st());
  await p.click('#casos [data-g="skip"]'); await wait(800); console.log('omitir', await st());
  await p.keyboard.press('ArrowRight'); await wait(2200); console.log('→ avanza a', await p.evaluate(() => Reveal.getCurrentSlide().id));
  await go('casos'); await wait(1500); console.log('volver', await st());
  await p.click('#casos [data-g="reset"]'); await wait(2500); console.log('reiniciar', await st());
  await go('inventario'); await wait(3000); console.log('inventario tras reiniciar', await p.evaluate(() => document.querySelector('#inventario .bub').getAttribute('data-h') || document.querySelector('#inventario .bub').innerText.split('\n')[0]));
  console.log(JSON.stringify({errs})); await b.close();
})();
