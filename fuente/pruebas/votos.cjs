// Votaciones por QR de punta a punta: la presentación con ?votos=${key}&vurl=<servidor local> y tres celulares (node votos/dev.mjs).
const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
(async () => {
  const [file, out, srv = 'http://localhost:3999'] = process.argv.slice(2), key = process.env.VOTOS_KEY || 'dev';
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if ((m.type() === 'error' || m.type() === 'assert') && !/musica|\.ogg/.test(m.text())) errs.push(m.text()); });
  await p.goto(`file://${file}?votos=${key}&vurl=${encodeURIComponent(srv)}`, {waitUntil: 'networkidle0'});
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const go = id => p.evaluate(id => Reveal.slide([...document.querySelectorAll('.slides > section')].findIndex(s => s.id === id)), id);
  const phones = [];
  for (let k = 0; k < 3; k++) { const c = await b.createBrowserContext(); const ph = await c.newPage(); await ph.setViewport({width: 390, height: 844}); await ph.goto(srv + '/'); phones.push(ph); }
  const phoneTxt = ph => ph.evaluate(() => document.querySelector('main').innerText.replace(/\n+/g, ' | '));
  const vote = async (ph, n) => { await ph.waitForFunction(() => document.querySelectorAll('.opts button:not([disabled])').length > 0, {timeout: 8000}); await ph.evaluate(n => document.querySelectorAll('.opts button')[n].click(), n); };
  const deck = sel => p.evaluate(sel => ({badges: [...document.querySelectorAll(sel)].map(b => b.dataset.v ?? '-').join(','), popup: !!document.querySelector('.present #vpop'), barra: document.querySelector('.present #vchip .vc')?.textContent ?? 'no está'}), sel);
  const rsRow = () => p.evaluate(() => { const rows = [...document.querySelectorAll('#regla-o-skill tbody tr')], i = rows.findIndex(r => r.classList.contains('cur')); return [i, i < 0 ? -1 : rows[i].lastElementChild.querySelector('.tagp').classList.contains('k') ? 0 : 1]; });

  // 1. regla-o-skill: aparece el QR; dos aciertan y uno falla; gana la mayoría
  await go('regla-o-skill'); await wait(4000);
  console.log('al entrar:', JSON.stringify(await deck('.rsb .opt')));
  await p.screenshot({path: out + '/votos-qr.png'});
  await wait(12500); console.log('a los 12 s:', JSON.stringify(await deck('.rsb .opt'))); await p.screenshot({path: out + '/votos-chip.png'});
  let [i, ok] = await rsRow();
  await phones[0].screenshot({path: out + '/votos-cel.png'});
  await vote(phones[0], ok); await vote(phones[1], ok); await vote(phones[2], 1 - ok); await wait(1600);
  console.log('fila', i, 'votos en pantalla:', JSON.stringify(await deck('.rsb .opt')));
  await p.screenshot({path: out + '/votos-deck.png'});
  await p.keyboard.press('ArrowRight'); await wait(3500);
  console.log('tras → (mayoría acierta): fila', (await rsRow())[0], '| cel:', await phoneTxt(phones[2]));
  // 2. la mayoría falla: la opción queda tachada y se vuelve a votar
  [i, ok] = await rsRow();
  for (const ph of phones) await vote(ph, 1 - ok);
  await wait(1600); await p.keyboard.press('ArrowRight'); await wait(6000);
  console.log('mayoría falla: fila', (await rsRow())[0], '| cel:', await phoneTxt(phones[0]));
  await phones[0].screenshot({path: out + '/votos-cel-revoto.png'});
  await vote(phones[0], 0); await wait(1600); await p.keyboard.press('ArrowRight'); await wait(3500);
  console.log('revoto con la que queda: fila', (await rsRow())[0]);
  // 3. empate: no elige; avisa
  [i, ok] = await rsRow();
  await vote(phones[0], 0); await vote(phones[1], 1); await wait(1600); await p.keyboard.press('ArrowRight'); await wait(1500);
  console.log('empate: fila', (await rsRow())[0], '| aviso:', (await deck('.rsb .opt')).barra);
  await p.screenshot({path: out + '/votos-rs.png'});
  // 4. el Centinela
  await go('jefe'); await wait(6500); await p.screenshot({path: out + '/votos-jefe-pop.png'});
  const cj = await p.evaluate(() => { const q = document.querySelector('#jefe .qq').textContent, li = [...document.querySelectorAll('#jefe .qs li')].find(l => q.includes(l.textContent)); return [...document.querySelectorAll('#jefe .opt')].findIndex(o => o.textContent.includes(li.dataset.a)); });
  console.log('jefe en el cel:', (await phoneTxt(phones[1])).slice(0, 120));
  await vote(phones[0], cj); await vote(phones[1], cj); await wait(1600);
  console.log('jefe votos:', JSON.stringify(await deck('#jefe .opt')));
  await phones[1].screenshot({path: out + '/votos-cel-jefe.png'});
  await p.screenshot({path: out + '/votos-jefe.png'});
  await p.keyboard.press('ArrowRight'); await wait(900);
  console.log('jefe, primera →: recoge el aviso:', JSON.stringify(await deck('#jefe .opt')));
  await p.keyboard.press('ArrowRight'); await wait(3000);
  console.log('jefe tras →: barras perdidas', await p.evaluate(() => document.querySelectorAll('#jefe .hpbar i.gone').length));
  // 5. ¿Qué pieza usarías?
  await go('casos'); await wait(4500);
  const cc = await p.evaluate(() => { const c = document.querySelector('#casos .caso.lit'); return c.dataset.o.split('|').indexOf(c.querySelector('.res .tagp').textContent); });
  await phones[2].waitForFunction(() => document.body.className === 'r-map', {timeout: 8000}).catch(() => {}); await phones[2].screenshot({path: out + '/votos-cel-casos.png'});
  await vote(phones[2], cc); await wait(1600); await p.screenshot({path: out + '/votos-casos.png'}); await p.keyboard.press('ArrowRight'); await wait(900); await p.keyboard.press('ArrowRight'); await wait(2500);
  console.log('casos tras →: resueltos', await p.evaluate(() => document.querySelectorAll('#casos .caso.ok').length));
  // 6. fuera de los juegos: los celulares esperan
  await go('llevarse'); await wait(2500);
  console.log('fuera del juego, cel:', await phoneTxt(phones[0]), '| aviso fuera del juego:', await p.evaluate(() => !!document.getElementById('vpop') || !!document.getElementById('vchip')));
  console.log(JSON.stringify({errs})); await b.close();
})();
