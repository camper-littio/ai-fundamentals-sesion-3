const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
(async () => {
  const [file, out] = process.argv.slice(2);
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/musica|\.ogg/.test(m.text())) errs.push(m.text()); });
  await p.goto('file://' + file, {waitUntil: 'networkidle0'});
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const go = id => p.evaluate(id => Reveal.slide([...document.querySelectorAll('.slides > section')].findIndex(s => s.id === id)), id);
  await go('no-hay-mejor'); await wait(1500);
  const popP = new Promise(r => b.once('targetcreated', t => r(t.page())));
  await p.keyboard.press('s');
  const sv = await popP; await sv.setViewport({width: 1512, height: 945});
  sv.on('pageerror', e => errs.push('SV ' + e.message));
  const panel = () => sv.evaluate(() => { const c = document.getElementById('camper'); if (!c) return 'sin panel'; return [...c.querySelectorAll('.st span,.nx b,.ans:not([hidden]) b')].map(e => e.textContent).filter(Boolean).join(' | ') + (c.querySelector('.ctl').hidden ? '' : ' | [Reiniciar/Omitir]'); });
  const st = id => p.evaluate(id => { const s = document.getElementById(id), m = s.querySelector('.mini'); return {slide: Reveal.getCurrentSlide().id, pend: !!s._pend, mini: m && getComputedStyle(m).opacity, piezas: s.querySelector('.hud .inv .n')?.textContent}; }, id);
  await wait(9000);
  console.log('panel', await panel());
  await sv.screenshot({path: out + '/sv1.png'});
  await sv.keyboard.press('ArrowRight'); await wait(9000);  // el jefe ataca y el golpe final sale solo
  console.log('tras → en speaker', JSON.stringify(await st('no-hay-mejor')), '\n  panel', await panel());
  await sv.keyboard.press('ArrowRight'); await wait(3500);
  console.log('2º →', JSON.stringify(await p.evaluate(() => Reveal.getCurrentSlide().id)), '\n  panel', await panel());
  await sv.screenshot({path: out + '/sv2.png'});
  for (const id of ['regla-o-skill', 'casos', 'jefe']) {
    await go(id); await wait(id === 'jefe' ? 6000 : 4500);
    const before = await panel(); console.log(id, 'panel', before);
    if (id === 'casos') await sv.screenshot({path: out + '/sv3.png'});
    const key = (before.match(/\| (\d) · /) || [])[1];
    if (key) { await sv.keyboard.press(key); await wait(id === 'jefe' ? 9500 : 4500); console.log(id, 'tras responder', key, '→', await panel()); }
  }
  // botón Omitir desde el speaker
  await go('casos'); await wait(4000);
  await sv.click('#camper [data-g="skip"]'); await wait(1200);
  console.log('omitir casos →', await panel());
  await go('inventario'); await wait(4000); console.log('inventario', await panel());
  console.log('foco speaker → teclas M:'); await sv.keyboard.press('m'); await wait(300); console.log('  ', await panel());
  await sv.keyboard.press('m');
  console.log(JSON.stringify({errs})); await b.close();
})();
