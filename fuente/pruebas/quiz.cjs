const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
(async () => {
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.argv[2], {waitUntil: 'networkidle0'}); await p.evaluate(() => document.fonts.ready);
  const i = await p.evaluate(() => [...document.querySelectorAll('.slides > section')].findIndex(s => s.id === 'jefe'));
  await p.evaluate(i => Reveal.slide(i), i); await new Promise(r => setTimeout(r, 4500));
  const st = () => p.evaluate(() => ({gone: document.querySelectorAll('#jefe .hpbar i.gone').length, qn: document.querySelector('#jefe .qn').textContent, slide: Reveal.getCurrentSlide().id}));
  // la respuesta correcta es la opción cuyo texto coincide con la de la lista oculta para esa pregunta
  const correct = () => p.evaluate(() => { const q = document.querySelector('#jefe .qq').textContent, li = [...document.querySelectorAll('#jefe .qs li')].find(l => q.includes(l.textContent)); return [...document.querySelectorAll('#jefe .opt')].findIndex(o => o.textContent.includes(li.dataset.a)); });
  await p.keyboard.press('ArrowRight'); await new Promise(r => setTimeout(r, 600));
  console.log('→ sin responder:', JSON.stringify(await st()));
  const ok = await correct(), wrong = (ok + 1) % 3;
  await p.evaluate(() => { const h = document.querySelector('#jefe .hero'); window.__r = new Set(); new MutationObserver(() => window.__r.add(h.style.getPropertyValue('--r'))).observe(h, {attributes: true}); });
  await p.click(`#jefe .opt[data-n="${wrong}"]`); await new Promise(r => setTimeout(r, 2600));
  console.log('respuesta equivocada:', JSON.stringify(await st()), 'personaje dañado:', await p.evaluate(() => window.__r.has('8')));
  await p.screenshot({path: process.argv[3] + '/quiz-wrong.png'});
  await new Promise(r => setTimeout(r, 2600));  // la lluvia de rocas dura 4 s
  for (let k = 0; k < 9; k++) {
    const n = await correct();
    if (k % 2) await p.keyboard.press(String(n + 1)); else await p.click(`#jefe .opt[data-n="${n}"]`);
    await new Promise(r => setTimeout(r, 10500));  // golpe + ataque v2 de 4 s + la pregunta siguiente
    console.log('pregunta', k + 1, k % 2 ? '(tecla)' : '(clic)', JSON.stringify(await st()));
  }
  await new Promise(r => setTimeout(r, 1500));
  await p.screenshot({path: process.argv[3] + '/quiz-win.png'});
  await p.keyboard.press('ArrowRight'); await new Promise(r => setTimeout(r, 1700));
  console.log('después de vencer, →:', JSON.stringify(await st()), JSON.stringify({errs}));
  await b.close();
})();
