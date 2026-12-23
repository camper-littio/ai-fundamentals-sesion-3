const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
(async () => {
  const [file, out] = process.argv.slice(2);
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'assert' || m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + file, {waitUntil: 'networkidle0'}); await p.evaluate(() => document.fonts.ready);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const go = id => p.evaluate(id => Reveal.slide([...document.querySelectorAll('.slides > section')].findIndex(s => s.id === id)), id);
  const inv = () => p.evaluate(() => { const s = document.getElementById('inventario'); return {slide: Reveal.getCurrentSlide().id, ritual: !!s._ritual, ritualVisible: getComputedStyle(s.querySelector('.ritual')).display, portal: getComputedStyle(s.querySelector('.portal')).opacity, pose: s.querySelector('.npc').style.getPropertyValue('--c'), bub: s.querySelector('.bub').getAttribute('data-h') || s.querySelector('.bub').innerText}; });
  // 1) sin entregar: Konrad dice qué falta
  await go('inventario'); await wait(5000); console.log('sin reliquias', JSON.stringify(await inv()));
  // 2) entrega completa en casos
  await go('casos'); await wait(4500);
  const right = await p.evaluate(() => [...document.querySelectorAll('#casos .caso')].map(c => c.dataset.o.split('|').indexOf(c.querySelector('.res .tagp').textContent)));
  for (const r of right) { await p.keyboard.press(String(r + 1)); await wait(2100); }
  console.log('casos', await p.evaluate(() => document.querySelector('#casos .hud .inv .n').textContent));
  // 3) inventario: ritual, se salta con la flecha, portal abierto
  await go('inventario'); await wait(6500); console.log('espera la flecha', JSON.stringify(await inv()));
  await p.keyboard.press('ArrowRight'); await wait(1500); console.log('ritual', JSON.stringify(await inv()));
  await p.screenshot({path: out + '/ritual.png'});
  await p.keyboard.press('ArrowRight'); await wait(1500); console.log('saltado', JSON.stringify(await inv()));
  await p.screenshot({path: out + '/portal-v5.png'});
  // 4) volver a casos: sin segunda entrega
  await go('casos'); await wait(2500); console.log('casos de nuevo', await p.evaluate(() => [document.querySelector('#casos .hud .inv .n').textContent, document.querySelectorAll('#casos .res:not([hidden])').length, document.querySelectorAll('#casos .opt').length]));
  // 5) volver al inventario: portal directo, sin ritual
  await go('inventario'); await wait(1500); console.log('de vuelta', JSON.stringify(await inv()));
  await p.keyboard.press('ArrowRight'); await wait(2400); console.log('→ por el portal:', await p.evaluate(() => Reveal.getCurrentSlide().id));
  console.log(JSON.stringify({errs})); await b.close();
})();
