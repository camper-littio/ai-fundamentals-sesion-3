const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
(async () => {
  const [file] = process.argv.slice(2);
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.evaluateOnNewDocument(() => {
    window.__au = new Set();
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { window.__au.add(this); return play.call(this); };
  });
  await p.goto('file://' + file, {waitUntil: 'networkidle0'});
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const now = () => p.evaluate(() => [...window.__au].filter(a => !a.paused).map(a => a.src.split('/').pop() + '@' + a.currentTime.toFixed(1) + ' v' + a.volume.toFixed(2)).join(', ') || '(silencio)');
  const go = id => p.evaluate(id => Reveal.slide([...document.querySelectorAll('.slides > section')].findIndex(s => s.id === id)), id);
  for (const id of ['bait', 'cover', 'preguntas-hoy', 't1', 'harness', 't2', 'tools-base', 't2b', 'workflow-agente', 'loop', 'mapa', 'jefe', 'llevarse', 'bait']) {
    await go(id); await wait(1600); console.log(id.padEnd(16), await now());
  }
  await go('jefe'); await wait(1200); console.log('jefe de nuevo   ', await now());
  await p.keyboard.press('m'); await wait(800); console.log('M (silencio)    ', await now(), '|', await p.evaluate(() => document.getElementById('mus').textContent));
  await p.keyboard.press('m'); await wait(1200); console.log('M (vuelve)      ', await now());
  // ritual: Five Magics salta a la parte vertiginosa
  await go('casos'); await wait(1500); await p.click('#casos [data-g="skip"]'); await wait(500);
  await go('inventario'); await wait(3000); console.log('inventario      ', await now());
  await p.keyboard.press('ArrowRight'); await wait(1500); console.log('ritual          ', await now());
  await p.keyboard.press('ArrowRight'); await wait(2000); console.log('portal          ', await now());
  console.log(JSON.stringify({errs})); await b.close();
})();
