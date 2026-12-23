const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
(async () => {
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.argv[2], {waitUntil: 'networkidle0'}); await p.evaluate(() => document.fonts.ready);
  const i = await p.evaluate(() => [...document.querySelectorAll('.slides > section')].findIndex(s => s.id === 'workflow-o-loop'));
  await p.evaluate(i => Reveal.slide(i), i);
  const st = () => p.evaluate(() => { const s = document.getElementById('workflow-o-loop'); return {slide: Reveal.getCurrentSlide().id, cur: [...s.querySelectorAll('tbody tr')].findIndex(r => r.classList.contains('cur')), shown: [...s.querySelectorAll('tbody .tagp')].filter(t => !t.hidden).map(t => t.textContent).join(','), bars: s.querySelectorAll('.mini .hpbar i.gone').length, hero: s.querySelector(':scope > .hero').style.getPropertyValue('--r')}; });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  await wait(4500); console.log('inicio', JSON.stringify(await st()));
  await p.keyboard.press('ArrowRight'); await wait(600); console.log('→ antes de terminar', JSON.stringify(await st()));
  const ans = await p.evaluate(() => [...document.querySelectorAll('#workflow-o-loop tbody tr')].map(r => +r.dataset.a));
  // un error en la primera fila
  await p.keyboard.press(String(2 - ans[0])); await wait(400); console.log('error (golpeado)', JSON.stringify(await st()));
  await wait(1400);
  for (let k = 0; k < ans.length; k++) {
    if (k % 2) await p.click(`#workflow-o-loop .rsb .opt[data-n="${ans[k]}"]`); else await p.keyboard.press(String(ans[k] + 1));
    await wait(2300); console.log('acierto', k + 1, JSON.stringify(await st()));
  }
  await p.screenshot({path: process.argv[3] + '/rs-done.png'});
  await p.keyboard.press('ArrowRight'); await wait(1200); console.log('→ al terminar', JSON.stringify(await st()));
  console.log(JSON.stringify({errs})); await b.close();
})();
