// Exporta los íconos de las 8 piezas tal como los dibuja el deck: SVG de los pedestales de la portada, con los colores ya resueltos
const puppeteer = require('/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer');
(async () => {
  const [file, out] = process.argv.slice(2);
  const b = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1920, height: 1080});
  await p.goto('file://' + file, {waitUntil: 'networkidle0'});
  const icons = await p.evaluate(() => [...document.querySelectorAll('#cover .ped')].map(d => {
    const svg = d.querySelector('.rel svg').cloneNode(true), src = d.querySelector('.rel svg');
    [...src.querySelectorAll('rect')].forEach((r, i) => svg.querySelectorAll('rect')[i].setAttribute('fill', getComputedStyle(r).fill));
    svg.removeAttribute('class'); svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    return [d.querySelector('p').textContent, svg.outerHTML];
  }));
  const q = await b.newPage();
  for (const [i, [name, svg]] of icons.entries()) {
    const slug = String(i + 1).padStart(2, '0') + '-' + name.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
    for (const size of [16, 128, 512]) {
      await q.setViewport({width: size, height: size});
      await q.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg', `<svg width="${size}" height="${size}" style="display:block"`)}</body></html>`);
      await q.screenshot({path: `${out}/${slug}-${size}.png`, omitBackground: true});
    }
    require('fs').writeFileSync(`${out}/${slug}.svg`, svg);
  }
  console.log(icons.map(x => x[0]).join(', '));
  await b.close();
})();
