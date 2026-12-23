const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
(async () => {
  const [file] = process.argv.slice(2);
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'assert') errs.push(m.text()); });
  await p.goto('file://' + file, {waitUntil: 'networkidle0'});
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const ids = await p.evaluate(() => [...document.querySelectorAll('.slides > section')].map(s => s.id));
  console.log('total', ids.length, 'demo presente:', ids.includes('demo'), '| 37-38:', ids[36], ids[37]);
  await p.evaluate(() => Reveal.slide([...document.querySelectorAll('.slides > section')].findIndex(s => s.id === 'regla-o-skill')));
  const st = () => p.evaluate(() => { const s = document.getElementById('regla-o-skill'); return [s.querySelectorAll('tbody .tagp:not([hidden])').length, s.querySelectorAll('.rsb').length, s.querySelectorAll('.mini .hpbar i.gone').length].join(' | '); });
  await wait(4500); console.log('inicio (respuestas | botones | barras perdidas)', await st());
  await p.click('#regla-o-skill [data-g="skip"]'); await wait(600); console.log('omitir', await st());
  await p.click('#regla-o-skill [data-g="reset"]'); await wait(1200); console.log('reiniciar', await st());
  await p.keyboard.press('ArrowRight'); await wait(800); console.log('→ bloqueada:', await p.evaluate(() => Reveal.getCurrentSlide().id));
  console.log(JSON.stringify({errs})); await b.close();
})();
