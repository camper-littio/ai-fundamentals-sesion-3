const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
(async () => {
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'assert' || m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + process.argv[2], {waitUntil: 'networkidle0'}); await p.evaluate(() => document.fonts.ready);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const go = id => p.evaluate(id => Reveal.slide([...document.querySelectorAll('.slides > section')].findIndex(s => s.id === id)), id);
  const st = id => p.evaluate(id => { const s = document.getElementById(id); return {slide: Reveal.getCurrentSlide().id, konrad: getComputedStyle(s.querySelector('.npc')).opacity, pose: s.querySelector('.npc').style.getPropertyValue('--c'), bub: s.querySelector('.bub').textContent, piezas: s.querySelector('.hud .inv .n').textContent, llenos: s.querySelectorAll('.hud .slot.got').length}; }, id);
  await go('mapa'); await wait(4500); console.log('mapa', JSON.stringify(await st('mapa')));
  await p.screenshot({path: process.argv[3] + '/k-mapa.png'});
  await go('casos'); await wait(4500); console.log('casos inicio', JSON.stringify(await st('casos')));
  const right = await p.evaluate(() => [...document.querySelectorAll('#casos .caso')].map(c => c.dataset.o.split('|').indexOf(c.querySelector('.res .tagp').textContent)));
  await p.keyboard.press(String(((right[0] + 1) % 3) + 1)); await wait(900);
  console.log('error: tachadas', await p.evaluate(() => document.querySelectorAll('#casos .opt.bad').length), 'piezas', (await st('casos')).piezas);
  await p.keyboard.press('ArrowRight'); await wait(400); console.log('→ bloqueada:', await p.evaluate(() => Reveal.getCurrentSlide().id));
  for (let k = 0; k < right.length; k++) {
    if (k % 2) await p.click(`#casos .mcb .opt[data-n="${right[k]}"]`); else await p.keyboard.press(String(right[k] + 1));
    await wait(2100); const x = await st('casos'); console.log('acierto', k + 1, x.piezas, 'pose', x.pose);
    if (k === 3) await p.screenshot({path: process.argv[3] + '/k-casos-mitad.png'});
  }
  console.log('casos fin', JSON.stringify(await st('casos')));
  await p.screenshot({path: process.argv[3] + '/k-casos.png'});
  await go('inventario'); await wait(6500);
  console.log('inventario', JSON.stringify(await st('inventario')), 'portal', await p.evaluate(() => [getComputedStyle(document.querySelector('#inventario .portal')).opacity, document.getElementById('inventario')._portal]));
  await p.screenshot({path: process.argv[3] + '/k-portal.png'});
  await p.keyboard.press('ArrowRight'); await wait(2400); console.log('→ por el portal:', await p.evaluate(() => Reveal.getCurrentSlide().id));
  console.log(JSON.stringify({errs})); await b.close();
})();
