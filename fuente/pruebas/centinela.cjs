const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
(async () => {
  const [file, out, upto] = process.argv.slice(2);
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if ((m.type() === 'error' || m.type() === 'assert') && !/musica|\.ogg/.test(m.text())) errs.push(m.text()); });
  await p.goto('file://' + file, {waitUntil: 'networkidle0'});
  const wait = ms => new Promise(r => setTimeout(r, ms));
  await p.evaluate(() => Reveal.slide([...document.querySelectorAll('.slides > section')].findIndex(s => s.id === 'jefe')));
  const ready = async () => { for (let k = 0; k < 200; k++) { const r = await p.evaluate(() => { const o = document.querySelector('#jefe .opts'); return o && getComputedStyle(o).opacity === '1' && o.children.length === 3 && !o.querySelector('[disabled]'); }); if (r) return; await wait(100); } throw new Error('sin pregunta'); };
  const correct = () => p.evaluate(() => { const q = document.querySelector('#jefe .qq').textContent, li = [...document.querySelectorAll('#jefe .qs li')].find(l => q.includes(l.textContent)); return [...document.querySelectorAll('#jefe .opt')].findIndex(o => o.textContent.includes(li.dataset.a)); });
  let shot = 0;
  const film = async (tag, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { await p.screenshot({path: `${out}/f-${tag}-${String(Date.now() - t0).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 70}); shot++; } };
  for (let q = 0; q < +upto; q++) {
    await ready();
    if (q === 2) { // una equivocada: la lluvia de rocas alcanza al personaje
      const c = await correct(), bad = [0, 1, 2].find(n => n !== c);
      await p.keyboard.press(String(bad + 1)); await film('mal', 5200);
    }
    const ok = await correct(); await p.keyboard.press(String(ok + 1));
    await film('q' + q, 7400);
    console.log('q' + q, 'heroe', await p.evaluate(() => document.querySelector('#jefe .hero').style.left), 'jefe', await p.evaluate(() => document.querySelector('#boss').style.left));
  }
  console.log('fotos', shot, JSON.stringify({errs})); await b.close();
})();
