};
// Barras que crecen (las evidencias y la skill)
function grow(s) {
  if (!motion) return;
  s.querySelectorAll('.trk i').forEach((b, i) => run(b, [{scale: '0 1'}, {scale: '1 1'}], {duration: 1100, delay: 400 + i * 260, easing: 'cubic-bezier(.16,1,.3,1)'}));
  s.querySelectorAll('.trk b').forEach((b, i) => {
    const txt = b.dataset.t ??= b.textContent, m = txt.match(/\d+(,\d+)?/);
    if (!m) return;
    const v = parseFloat(m[0].replace(',', '.')), dec = m[1] ? 1 : 0;
    const at = x => txt.replace(m[0], x.toFixed(dec).replace('.', ','));
    b.textContent = at(0);
    // sigue a la barra: misma salida rápida y frenado al final
    for (let k = 1; k <= 12; k++) later(() => { b.textContent = at(v * (1 - (1 - k / 12) ** 3)); }, 400 + i * 260 + k * 90);
  });
}
Object.assign(play, {
  'mismo-modelo': grow, 'no-hay-mejor': grow, 'skill-que-es': grow,
  // 40 contra 13 herramientas: las monedas caen una a una
  'menos-tools'(s) {
    if (!motion) return;
    s.querySelectorAll('.sq i').forEach((q, i) => { q.style.opacity = 0; show1(q, 300 + i * 28); });
  },
  // un minuto del ejemplo = 250 ms
  // subagentes en paralelo, como una carrera contra el mismo reloj: 1 minuto = 300 ms
  'sub-paralelo'(s) {
    const gt = s.querySelector('#gt'), seqL = gt.querySelector(':scope > .lane'), parL = gt.querySelector('.lanes');
    const one = [...seqL.querySelectorAll('i')], par = [...parL.querySelectorAll('i:not(.r)')], r = parL.querySelector('.r');
    const [labS, labP] = gt.querySelectorAll(':scope > .big');
    gt.querySelectorAll('.ph,.axis,.done,.gain').forEach(e => e.remove());
    // las letras A, B y C en la letra de los contadores: en la pixelada la B parece un 8
    s.querySelectorAll('.lane i').forEach(i => { i.innerHTML = i.innerHTML.replace(/ ([ABC])$/, ' <span class="num">$1</span>'); });
    // escala de minutos bajo las barras
    const ax = document.createElement('div'); ax.className = 'axis';
    ax.innerHTML = [0, 5, 10, 15, 20].map(m => `<span style="left:${m * 5}%"><span class="num">${m}</span> min</span>`).join('');
    Object.assign(ax.style, {left: parL.offsetLeft + 'px', top: parL.offsetTop + parL.offsetHeight + 14 + 'px', width: parL.offsetWidth + 'px'});
    gt.append(ax);
    const setLab = (el, m) => { el.innerHTML = `<span class="num">${m}</span> min`; };
    const finish = () => {
      setLab(labS, 20); setLab(labP, 8);
      const d = document.createElement('p'); d.className = 'done'; d.textContent = '✓ Listo'; d.style.top = labP.offsetTop - 34 + 'px'; d.style.left = labP.offsetLeft + 'px'; gt.append(d);
      const g = document.createElement('p'); g.className = 'gain'; g.innerHTML = '<span class="num">12</span> min menos'; g.style.top = labP.offsetTop + labP.offsetHeight + 8 + 'px'; g.style.left = labP.offsetLeft + 'px'; gt.append(g);
      return [d, g];
    };
    if (!motion) { finish(); return; }
    const M = 300, t0 = 500;
    // la línea del reloj recorre las dos filas a la vez
    const ph = document.createElement('div'); ph.className = 'ph';
    const top = seqL.offsetTop - 12, bottom = parL.offsetTop + parL.offsetHeight + 8;
    Object.assign(ph.style, {left: seqL.offsetLeft + 'px', top: top + 'px', height: bottom - top + 'px'});
    ph.innerHTML = '<b><span class="num">0</span> min</b>';
    gt.append(ph);
    run(ph, [{translate: T(0)}, {translate: T(seqL.offsetWidth)}], {duration: 20 * M, delay: t0, easing: 'linear'});
    const grow = [{clipPath: 'inset(0 100% 0 0)'}, {clipPath: 'inset(0 0 0 0)'}];
    [...one, ...par, r].forEach(e => { e.style.clipPath = 'inset(0 100% 0 0)'; e.classList.remove('act'); });
    // uno tras otro: cada proveedor espera al anterior
    [[0, 6], [6, 6], [12, 6], [18, 2]].forEach(([m0, len], k) => {
      later(() => { one[k].classList.add('act'); run(one[k], grow, {duration: len * M, easing: 'linear'}); }, t0 + m0 * M);
      later(() => one[k].classList.remove('act'), t0 + (m0 + len) * M);
    });
    // en paralelo: los tres subagentes leen al mismo tiempo, y el cuadro se arma con sus tres resúmenes
    later(() => { par.forEach(p => { p.classList.add('act'); run(p, grow, {duration: 6 * M, easing: 'linear'}); }); }, t0);
    later(() => { par.forEach(p => p.classList.remove('act')); r.classList.add('act'); run(r, grow, {duration: 2 * M, easing: 'linear'}); }, t0 + 6 * M);
    later(() => r.classList.remove('act'), t0 + 8 * M);
    // los relojes de cada fila cuentan en vivo; el paralelo se detiene en 8
    for (let m = 0; m <= 20; m++) later(() => {
      ph.querySelector('b').innerHTML = `<span class="num">${m}</span> min`;
      setLab(labS, m); setLab(labP, Math.min(m, 8));
      if (m === 8) {
        const d = document.createElement('p'); d.className = 'done'; d.textContent = '✓ Listo'; d.style.top = labP.offsetTop - 34 + 'px'; d.style.left = labP.offsetLeft + 'px'; gt.append(d);
        run(d, [{scale: 0.3, opacity: 0}, {scale: 1.2, opacity: 1, offset: 0.6}, {scale: 1, opacity: 1}], {duration: 420, easing: 'ease-out'});
        run(labP, [{scale: 1}, {scale: 1.25}, {scale: 1}], {duration: 360});
        par.concat(r).forEach(p => run(p, [{filter: 'brightness(1)'}, {filter: 'brightness(1.6)'}, {filter: 'brightness(1)'}], {duration: 500}));
      }
      if (m === 20) {
        run(labS, [{scale: 1}, {scale: 1.25}, {scale: 1}], {duration: 360});
        later(() => {
          const g = document.createElement('p'); g.className = 'gain'; g.innerHTML = '<span class="num">12</span> min menos'; g.style.top = labP.offsetTop + labP.offsetHeight + 8 + 'px'; g.style.left = labP.offsetLeft + 'px'; gt.append(g);
          run(g, [{opacity: 0, translate: T(0, 10)}, {opacity: 1, translate: T(0)}], {duration: 360, easing: 'ease-out'});
          ph.style.opacity = 0;
        }, 300);
      }
    }, t0 + m * M);
  },

  // despedida: entra caminando y saluda
  preguntas(s) {
    const h = s.querySelector(':scope > .hero'), f = s.querySelector(':scope > .floor');
    reset(h, 'down');
    place(h, 1620, f.offsetTop + 6);
    if (!motion) return;
    const w = walk(h, 520, 0);
    const t = seq(h, ACT.saludar, [0, 1, 2, 3, 4, 5, 6, 3, 4, 5, 6, 7], 110, w + 200);
    later(() => look(h, 'down'), t);
  }
});

// Pasillo de cada sala: llega desde la puerta anterior, mira la puerta, se abre y cuenta la pregunta
function hallway(s) {
  const n = +s.dataset.sala, hall = s.querySelector('.hall'), h = hall.querySelector('.hero'), drs = [...hall.querySelectorAll('.dr')];
  const dr = drs[n - 1], door = dr.querySelector('.door'), flr = hall.querySelector('.floor');
  const d = s.querySelector('.talk'), hn = s.querySelector('.hint'), nx = s.querySelector('.nx');
  const mid = e => e.offsetLeft + e.offsetWidth / 2, cx = mid(dr);
  reset(h, 'up');
  place(h, cx, flr.offsetTop + 6);
  door.classList.remove('f1', 'f2');
  [d, hn, nx].forEach(e => { e.style.opacity = motion ? 0 : 1; });
  if (!motion) { door.classList.add('f2'); return; }
  const w0 = walk(h, n > 1 ? mid(drs[n - 2]) - cx : -(cx + 120), 0);
  let w = w0;
  // en la primera sala saluda al público antes de entrar
  if (n === 1) { later(() => look(h, 'down'), w0); w = seq(h, ACT.saludar, [0, 1, 2, 3, 4, 5, 6, 7], 100, w0 + 150); }
  later(() => look(h, 'up'), w);
  later(() => door.classList.add('f1'), w + 300);
  later(() => { door.classList.remove('f1'); door.classList.add('f2'); sparkle(hall, {left: cx - 60 + 'px', top: '120px', width: '120px', height: '120px'}); }, w + 420);
  show1(d, w + 800);
  const end = type(s.querySelector('.q'), null, w + 1200, 30);
  show1(nx, end + 100);
  show1(hn, end + 500);
}

// La pieza sale del Aha, sube con un brillo y vuela a su hueco del inventario
const fly = (s, x0, y0, slot, k, done) => {
  const it = document.createElement('div');
  it.className = 'item fly';
  it.innerHTML = px(PIECES[k][0]);
  s.append(it);
  Object.assign(it.style, {left: x0 + 'px', top: y0 + 'px', opacity: 1});
  run(it, [{translate: T(0, 30)}, {translate: T(0)}], {duration: 300, easing: 'ease-out'});
  sparkle(s, {left: x0 - 28 + 'px', top: y0 - 28 + 'px', width: '120px', height: '120px'});
  later(() => {
    const dx = slot.offsetLeft + slot.offsetParent.offsetLeft + 22 - (x0 + 32), dy = slot.offsetTop + slot.offsetParent.offsetTop + 22 - (y0 + 32);
    run(it, [{translate: T(0)}, {translate: T(dx, dy)}], {duration: 700, easing: 'ease-in-out'});
    run(it, [{scale: 1}, {scale: 0.5}], {duration: 700, easing: 'ease-in-out'});
    later(() => { it.remove(); done(); run(slot, [{scale: 1.6}, {scale: 1}], {duration: 320, easing: 'ease-out'}); }, 700);
  }, 900);
};

// Pantallas de contenido: lo marcado .in aparece en orden; el Aha llega al final y, si el tema da piezas, las entrega
function content(s) {
  const els = [...s.querySelectorAll('.in')], aha = s.querySelector('.aha'), h = s.id === 'tacos' ? null : s.querySelector(':scope > .hero');  // en los tacos lo mueve play.tacos
  // el personaje entra a su lugar y se queda ahí: en las salas con subjefe, al borde de la franja de pelea
  let tEnd = 0;
  if (h) {
    const duel = s.dataset.mini != null || s.dataset.npc != null;
    reset(h, 'right'); place(h, duel ? HX : 56, FOOT);
    if (motion) {
      const arrive = walk(h, duel ? -260 : -170, 0, false);
      tEnd = !duel && !aha ? seq(h, ACT.saludar, [1, 2, 3, 4, 5, 6, 7], 90, arrive) : arrive;
      later(() => look(h, 'right'), tEnd);
      tEnd = s.dataset.steps ? Math.max(arrive + 200, tEnd) : round(s, h, Math.max(arrive + 200, 700 + els.length * 90, tEnd));
      // pantalla paso a paso: el jefe entra de una vez y espera a un lado; pelea después del último paso
      if (s.dataset.steps) { const m = s.querySelector(':scope > .mini'); s._pend = false; if (m) { [m, m.firstChild].forEach(e => { e.getAnimations().forEach(stop); e.style.opacity = 1; e.style.filter = ''; }); mpose(m, 0); m.style.display = ''; run(m, [{translate: T(440)}, {translate: T(0)}], {duration: 700, delay: arrive, easing: 'steps(8, end)'}); } }
      konrad(s, arrive);
    } else { round(s, h, 0); konrad(s, 0); }
  }
  // el título cae letra por letra con un pequeño rebote
  const title = s.querySelector('.title');
  if (motion && title) {
    title.innerHTML = title.dataset.h ??= title.innerHTML;
    A.splitText(title, {chars: true}).chars.forEach((c, i) => run(c, [{opacity: 0, translate: T(0, -28)}, {opacity: 1, translate: T(0)}], {duration: 320, delay: i * 14, easing: 'cubic-bezier(.2,1.5,.4,1)'}));
  }
  // tarjetas caen con un rebote; filas de tabla entran de lado; las tarjetas encendidas destellan
  if (motion) els.forEach((e, i) => {
    const d = 150 + i * 90;
    if (e.matches('.card,.caso,.ev')) {
      run(e, [{opacity: 0, translate: T(0, -30), scale: 0.94, filter: 'blur(8px)'}, {opacity: 1, translate: T(0, 5), scale: 1.01, filter: 'blur(1px)', offset: 0.7}, {opacity: 1, translate: T(0), scale: 1, filter: 'blur(0px)'}], {duration: 560, delay: d, easing: 'ease-out'});
      if (e.matches('.lit,.d')) { run(e, [{filter: 'brightness(1.7)'}, {filter: 'brightness(1)'}], {duration: 600, delay: d + 420}); run(s, [{translate: T(0)}, {translate: T(4, -2)}, {translate: T(-4, 2)}, {translate: T(0)}], {duration: 180, delay: d + 390}); }
      // al aterrizar: polvo en las esquinas de abajo y las etiquetas saltan
      later(() => { const r = e.offsetTop + e.offsetHeight; fx(s, ['polvo1', 'polvo2', 'polvo3'], {left: e.offsetLeft - 20 + 'px', top: r - 30 + 'px', width: '54px', height: '30px'}); fx(s, ['polvo1', 'polvo2', 'polvo3'], {left: e.offsetLeft + e.offsetWidth - 34 + 'px', top: r - 30 + 'px', width: '54px', height: '30px', transform: 'scaleX(-1)'}); }, d + 390);
      e.querySelectorAll('.pill,.tagp,.badge').forEach(t => run(t, [{scale: 0.4}, {scale: 1.18, offset: 0.6}, {scale: 1}], {duration: 360, delay: d + 460, easing: 'ease-out'}));
    } else if (e.matches('tr')) { run(e, [{opacity: 0, translate: T(-46), filter: 'blur(6px)'}, {opacity: 1, translate: T(0), filter: 'blur(0px)'}], {duration: 420, delay: d, easing: 'cubic-bezier(.16,1,.3,1)'}); e.querySelectorAll('.tagp').forEach(t => run(t, [{scale: 0.4}, {scale: 1.18, offset: 0.6}, {scale: 1}], {duration: 360, delay: d + 300, easing: 'ease-out'})); }
    else run(e, [{opacity: 0, translate: T(0, 14), filter: 'blur(6px)'}, {opacity: 1, translate: T(0), filter: 'blur(0px)'}], {duration: 480, delay: d, easing: 'cubic-bezier(.16,1,.3,1)'});
  });
  // piezas: salen del subjefe derrotado y vuelan al inventario; luego el personaje celebra (achive) y llega el Aha
  const gana = (s.dataset.gana || '').split(',').filter(Boolean).map(Number);
  if (!aha && !gana.length) return;
  const hud = s.querySelector('.hud'), slots = hud.querySelectorAll('.slot'), n = hud.querySelector('.inv .n'), lv = hud.querySelector('.lv');
  const base = +s.dataset.have;
  slots.forEach((sl, i) => sl.classList.toggle('got', i < base));
  n.textContent = base + '/8';
  lv.textContent = lv.dataset.t ??= lv.textContent; lv.classList.remove('flash');
  if (!motion) { gana.forEach(k => slots[k].classList.add('got')); n.textContent = (base + gana.length) + '/8'; return; }
  if (aha) aha.style.opacity = 0;
  const after = (tb, deferred) => {
  let t = tb;
  if (gana.length) {
    const t1 = s._kill ?? tb;
    gana.forEach((k, j) => later(() => fly(s, MX + 88, FOOT - 190, slots[k], k, () => {
      slots[k].classList.add('got'); n.textContent = (base + j + 1) + '/8';
      lv.textContent = `¡Obtuviste ${REWARD[k]}!`; lv.classList.add('flash');
    }), t1 + j * 600));
    t = Math.max(t, t1 + (gana.length - 1) * 600 + 1650);
    later(() => { lv.textContent = lv.dataset.t; lv.classList.remove('flash'); }, t + 2800);
  }
  // al cerrar cada sala, el personaje celebra
  if (h) later(() => look(h, 'down'), seq(h, ACT.achive, [0, 1, 2, 3, 4, 5, 4, 5, 6, 7], 100, t + 120));
  if (!aha) return;
  const t0 = deferred ? t + 200 : Math.max(900 + els.length * 90, t + 200);
  aha.classList.remove('shine');
  later(() => { aha.style.opacity = 1; aha.classList.add('shine'); sparkle(aha, {left: '6px', top: '-26px', width: '90px', height: '90px'}); }, t0);
  type(aha.querySelector('p'), null, t0 + 200, 14);
  };
  // en la última pantalla de la sala, todo esto espera el golpe final (la flecha); en un minijuego, a que se resuelva;
  // en una pantalla paso a paso, la pelea empieza después del último paso
  if (s.dataset.steps && motion && h) { s._afterSteps = () => { const t = round(s, h, 200); if (s._pend) s._after = tb => after(tb, true); else after(t, false); }; return; }
  if (s._pend || (s.dataset.game && gana.length)) s._after = tb => after(tb, true);
  else after(tEnd, false);
}

// Salida por la puerta de la sala: se aleja sin despegar los pies y se desvanece
const exitDoor = h => {
  pose(h, ROW.up, 0); h.firstChild.classList.add('walk');
  run(h, [{translate: T(h._x || 0)}, {translate: T(h._x || 0, -kOf(h) * 2)}], {duration: 600});
  run(h, [{scale: 1}, {scale: 0.86}], {duration: 600});
  run(h, [{opacity: 1}, {opacity: 0}], {duration: 200, delay: 420});
};

// Transición: franjas que se cierran desde los lados y se abren hacia el otro lado
const side = i => (i % 2 ? 1 : -1);
function coverIn() {
  if (!motion) return;
  bands.forEach((b, i) => run(b, [{translate: `${side(i) * 101}% 0`}, {translate: '0% 0'}], {duration: 300, delay: i * 16, easing: 'ease-in-out'}));
}
function coverOut() {
  if (!motion) return;
  bands.forEach((b, i) => run(b, [{translate: '0% 0'}, {translate: `${-side(i) * 101}% 0`}], {duration: 360, delay: 60 + i * 16, easing: 'ease-in-out'}));
}
// ---------- Jefe: el Centinela cae cuando respondes las preguntas del inicio ----------
const bpose = (b, r, c) => { b.style.setProperty('--r', r); b.style.setProperty('--c', c); };
const bseq = (b, row, cols, ms = 110, start = 0) => { cols.forEach((c, i) => later(() => bpose(b, row, c), start + i * ms)); return start + cols.length * ms; };
const rock = (arena, x, y, c) => { const r = document.createElement('i'); r.className = 'rock'; Object.assign(r.style, {left: x + 'px', top: y + 'px'}); r.style.setProperty('--c', c); arena.append(r); return r; };
const arc = (el, hgt, ms, delay = 0) => run(el, [{translate: T(0), easing: 'cubic-bezier(.2,.8,.4,1)'}, {translate: T(0, -hgt), easing: 'cubic-bezier(.6,0,.8,.2)'}, {translate: T(0)}], {duration: ms, delay});
// ---------- Ataques v2 del Centinela (pack v8, Centinela/Ataques-v2): 96 cuadros a 24 fps en dos lienzos, cuerpo y efectos ----------
// C2 lo genera arte/centinela2.py desde las hojas de 4096x3456: [sx, sy, w, h, dx, dy] de cada cuadro en centinela2.png; null = vacío
const C2 = {"ground_slam":{"c":[[1745,2096,165,157,308,98],[1745,2096,165,157,308,98],[1745,2096,165,157,309,98],[1745,2096,165,157,309,98],[1745,2096,165,157,309,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[327,2294,148,155,323,98],[327,2294,148,155,323,98],[327,2294,148,155,323,98],[327,2294,148,155,324,98],[327,2294,148,155,325,98],[327,2294,148,155,326,98],[327,2294,148,155,328,98],[327,2294,148,155,329,98],[1102,2096,160,160,318,96],[1102,2096,160,160,320,96],[1102,2096,160,160,321,96],[1102,2096,160,160,322,96],[1102,2096,160,160,323,96],[1102,2096,160,160,323,96],[1102,2096,160,160,323,96],[1102,2096,160,160,323,96],[1102,2096,160,160,323,96],[1102,2096,160,160,323,96],[1102,2096,160,160,323,96],[1102,2096,160,160,323,96],[1102,2096,160,160,323,96],[1102,2096,160,160,323,96],[1102,2096,160,160,323,96],[1102,2096,160,160,323,96],[1102,2096,160,160,319,96],[1102,2096,160,160,311,96],[637,2294,160,153,303,100],[637,2294,160,153,299,100],[637,2294,160,153,299,100],[637,2294,160,153,299,100],[637,2294,160,153,299,100],[637,2294,160,153,299,100],[637,2294,160,153,299,100],[637,2294,160,153,299,100],[637,2294,160,153,299,100],[637,2294,160,153,299,100],[637,2294,160,153,299,100],[637,2294,160,153,299,100],[637,2294,160,153,299,100],[637,2294,160,153,299,100],[327,2294,148,155,311,98],[327,2294,148,155,311,98],[327,2294,148,155,312,98],[327,2294,148,155,313,98],[327,2294,148,155,314,98],[327,2294,148,155,315,98],[327,2294,148,155,316,98],[327,2294,148,155,318,98],[327,2294,148,155,319,98],[327,2294,148,155,320,98],[327,2294,148,155,321,98],[1263,2096,154,160,310,93],[1263,2096,154,160,311,93],[1263,2096,154,160,311,93],[1263,2096,154,160,311,93],[1263,2096,154,160,311,93],[1263,2096,154,160,311,93],[1263,2096,154,160,311,93],[1263,2096,154,160,311,93],[1263,2096,154,160,311,93],[1263,2096,154,160,311,93],[1263,2096,154,160,311,93],[1263,2096,154,160,311,93],[1263,2096,154,160,311,93],[1263,2096,154,160,311,93],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1745,2096,165,157,309,98],[1745,2096,165,157,309,98],[1745,2096,165,157,309,98],[1745,2096,165,157,308,98],[1745,2096,165,157,308,98],[1745,2096,165,157,308,98],[1745,2096,165,157,307,98],[1745,2096,165,157,307,98],[1745,2096,165,157,307,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,307,98]],"e":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,[1216,5026,93,92,317,90],[1208,5120,105,87,299,96],[1189,4634,93,99,306,77],[1030,4105,81,107,312,62],[1205,4833,108,95,317,67],[1661,5120,97,85,323,72],[1251,3314,93,113,329,77],[1368,4427,88,101,327,83],[851,4735,84,96,323,87],[1626,5026,101,91,303,84],[1283,4634,98,99,308,70],[1327,3994,96,109,313,62],[600,4215,110,105,314,68],[822,4427,109,102,312,74],[436,2842,114,119,309,71],[1267,3081,112,115,307,69],[978,2842,118,118,300,66],[1572,2715,122,122,290,64],[1564,2294,156,134,262,154],[1695,2715,132,122,274,166],[901,4105,128,108,276,178],[1506,5120,154,86,263,190],[1141,5211,180,76,250,200],[322,5211,206,83,237,193],[786,5120,232,89,224,187],[1314,4833,258,95,211,181],[854,4532,284,100,198,176],[711,4215,310,105,185,171],[1424,3994,336,109,172,167],[431,3543,353,112,159,164],[839,3198,314,114,146,162],[1380,3081,334,115,133,161],[397,2963,355,116,120,160],[1530,2842,376,117,107,159],[0,2963,396,117,94,159],[753,2963,407,116,81,160],[1154,3198,428,114,68,162],[785,3543,450,112,55,164],[0,4105,470,109,42,167],[1530,4105,483,106,29,170],[1457,4427,459,101,16,175],[936,4735,478,96,3,180],[0,5120,487,90,0,186],[529,5211,493,83,0,193],[1322,5211,499,76,0,200],[333,5296,342,72,0,202],[935,5373,342,58,0,209],[1177,5491,342,22,0,226],[0,5532,342,8,0,240],[343,5532,342,8,0,240],[686,5532,342,8,0,240],null,null,null,null,null,null,[792,5296,60,60,356,146],[853,5296,60,60,356,146],[914,5296,60,60,356,146],[975,5296,60,60,356,146],[1036,5296,60,60,356,146],[1097,5296,60,60,356,146],[1158,5296,59,60,356,146],[1218,5296,60,60,355,146],[1279,5296,60,60,355,146],[1340,5296,60,60,355,146],[1401,5296,60,60,354,146],[1462,5296,60,60,354,146],[1523,5296,59,60,354,146],[1583,5296,60,60,353,146],[1644,5296,60,60,353,146],[1705,5296,59,60,353,146],[1765,5296,60,60,352,146],[1826,5296,60,60,352,146],[1887,5296,60,60,352,146],[1948,5296,60,60,352,146],[0,5373,60,60,352,146],[61,5373,60,60,352,146],[122,5373,60,60,352,146],[183,5373,60,60,353,146]]},"core_blast":{"c":[[1745,2096,165,157,308,98],[1745,2096,165,157,308,98],[1745,2096,165,157,309,98],[1745,2096,165,157,309,98],[1745,2096,165,157,309,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1579,2096,165,159,308,96],[1579,2096,165,159,308,96],[1579,2096,165,159,308,96],[1579,2096,165,159,308,96],[1579,2096,165,159,308,96],[1579,2096,165,159,308,96],[1579,2096,165,159,308,96],[1579,2096,165,159,308,96],[1579,2096,165,159,308,96],[1579,2096,165,159,308,96],[1418,2096,160,160,310,93],[1418,2096,160,160,311,93],[1418,2096,160,160,312,93],[1418,2096,160,160,310,93],[1418,2096,160,160,310,93],[1418,2096,160,160,312,93],[1418,2096,160,160,310,93],[1418,2096,160,160,310,93],[1418,2096,160,160,312,93],[1418,2096,160,160,311,93],[1418,2096,160,160,310,93],[1418,2096,160,160,312,93],[1418,2096,160,160,311,93],[1418,2096,160,160,310,93],[1418,2096,160,160,312,93],[1418,2096,160,160,312,93],[1418,2096,160,160,310,93],[1418,2096,160,160,312,93],[1418,2096,160,160,312,93],[1418,2096,160,160,310,93],[476,2294,160,155,314,93],[476,2294,160,155,321,93],[476,2294,160,155,324,93],[476,2294,160,155,324,93],[476,2294,160,155,324,93],[476,2294,160,155,324,93],[476,2294,160,155,324,93],[476,2294,160,155,324,93],[476,2294,160,155,324,93],[476,2294,160,155,324,93],[476,2294,160,155,324,93],[476,2294,160,155,324,93],[476,2294,160,155,324,93],[476,2294,160,155,324,93],[476,2294,160,155,324,93],[476,2294,160,155,323,93],[476,2294,160,155,323,93],[166,2294,160,156,322,93],[166,2294,160,156,321,93],[166,2294,160,156,319,93],[166,2294,160,156,318,93],[166,2294,160,156,317,93],[166,2294,160,156,316,93],[166,2294,160,156,314,93],[166,2294,160,156,313,93],[166,2294,160,156,312,93],[166,2294,160,156,312,93],[798,2294,153,153,311,93],[798,2294,153,153,311,93],[798,2294,153,153,311,93],[798,2294,153,153,311,93],[798,2294,153,153,311,93],[798,2294,153,153,311,93],[798,2294,153,153,311,93],[798,2294,153,153,311,93],[798,2294,153,153,311,93],[798,2294,153,153,311,93],[798,2294,153,153,311,93],[798,2294,153,153,311,93],[798,2294,153,153,311,93],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1745,2096,165,157,309,98],[1745,2096,165,157,309,98],[1745,2096,165,157,309,98],[1745,2096,165,157,308,98],[1745,2096,165,157,308,98],[1745,2096,165,157,308,98],[1745,2096,165,157,307,98],[1745,2096,165,157,307,98],[1745,2096,165,157,307,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,307,98]],"e":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,[1022,4215,422,104,0,122],[399,4427,422,103,0,123],[1445,4215,421,104,0,115],[0,4532,418,101,0,117],[1112,4105,417,107,0,110],[419,4532,434,101,0,115],[0,4735,428,97,0,121],[0,4322,423,104,0,127],[429,4735,421,97,0,134],[1573,4833,415,95,0,132],[0,5026,412,93,0,130],[0,4215,416,106,0,112],[1139,4532,417,100,0,116],[932,4427,435,102,0,117],[1557,4532,434,100,0,121],[471,4105,429,109,0,119],[551,2842,426,119,0,116],[1161,2963,430,116,0,114],[1097,2842,432,118,0,112],[603,2715,432,123,0,109],[424,4322,422,104,5,119],[0,2842,435,120,7,111],[0,2452,451,132,0,105],[155,2585,449,128,0,107],[1236,3543,441,112,0,115],[0,4634,435,100,0,121],[847,4322,437,104,0,119],[1592,2963,443,116,0,113],[605,2585,449,128,0,107],[452,2452,451,132,0,105],[0,3081,443,116,0,113],[1285,4322,437,104,0,119],[436,4634,435,100,0,121],[0,3657,441,112,0,115],[1055,2585,449,128,0,107],[904,2452,450,132,0,105],[156,2715,446,124,0,109],[1029,5532,10,7,368,171],[1040,5532,10,7,368,168],[1896,5491,16,9,365,165],[1872,5491,23,12,362,163],[1762,5491,29,15,359,162],[1561,5491,34,18,357,161],[1520,5491,40,21,354,161],[1129,5491,47,25,351,161],[1075,5491,53,28,348,162],[856,5491,59,31,345,164],[385,5491,65,35,342,166],[312,5491,72,38,339,170],[1649,5434,78,42,336,174],[1564,5434,84,46,333,178],[1107,5434,90,49,330,184],[1198,5434,96,49,328,190],null,null,null,null,null,null,null,[1097,5296,60,60,356,146],[1158,5296,59,60,356,146],[1218,5296,60,60,355,146],[1279,5296,60,60,355,146],[1340,5296,60,60,355,146],[1401,5296,60,60,354,146],[1462,5296,60,60,354,146],[1523,5296,59,60,354,146],[1583,5296,60,60,353,146],[1644,5296,60,60,353,146],[1705,5296,59,60,353,146],[1765,5296,60,60,352,146],[1826,5296,60,60,352,146],[1887,5296,60,60,352,146],[1948,5296,60,60,352,146],[0,5373,60,60,352,146],[61,5373,60,60,352,146],[122,5373,60,60,352,146],[183,5373,60,60,353,146]]},"shoulder_charge":{"c":[[1745,2096,165,157,308,98],[1745,2096,165,157,308,98],[1745,2096,165,157,309,98],[1745,2096,165,157,309,98],[1745,2096,165,157,309,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1036,2715,133,123,328,116],[1036,2715,133,123,328,116],[1170,2715,133,123,329,116],[1036,2715,133,123,330,116],[1036,2715,133,123,331,116],[1170,2715,133,123,333,116],[1036,2715,133,123,335,116],[1304,2715,133,123,337,116],[1036,2715,133,123,339,116],[1170,2715,133,123,340,116],[1036,2715,133,123,342,116],[1170,2715,133,123,344,116],[1036,2715,133,123,346,116],[1170,2715,133,123,347,116],[1170,2715,133,123,348,116],[1036,2715,133,123,349,116],[1036,2715,133,123,349,116],[1036,2715,133,123,349,116],[1036,2715,133,123,349,116],[1036,2715,133,123,349,116],[1470,2452,154,129,332,110],[1625,2452,154,129,326,110],[1625,2452,154,129,316,110],[1470,2452,154,129,303,110],[1625,2452,154,129,288,110],[1780,2452,154,129,270,110],[1625,2452,154,129,250,110],[1470,2452,154,129,229,110],[1780,2452,154,129,207,110],[1625,2452,154,129,184,110],[1780,2452,154,129,161,110],[1470,2452,154,129,138,110],[1470,2452,154,129,116,110],[1625,2452,154,129,95,110],[0,2585,154,129,75,110],[1780,2452,154,129,57,110],[1505,2585,155,126,44,113],[1661,2585,155,126,31,113],[1817,2585,155,126,21,113],[0,2715,155,126,15,113],[1661,2585,155,126,13,113],[1661,2585,155,126,13,113],[1661,2585,155,126,13,113],[1661,2585,155,126,13,113],[1661,2585,155,126,13,113],[1661,2585,155,126,13,113],[1661,2585,155,126,13,113],[1661,2585,155,126,13,113],[1661,2585,155,126,13,113],[1036,2715,133,123,26,116],[1036,2715,133,123,26,116],[1036,2715,133,123,26,116],[1036,2715,133,123,26,116],[1438,2715,133,123,19,116],[1438,2715,133,123,19,116],[1438,2715,133,123,19,116],[0,2294,165,157,7,98],[0,2294,165,157,7,98],[0,2294,165,157,7,98],[0,2294,165,157,8,98],[0,2294,165,157,8,98],[0,2294,165,157,8,98],[0,2294,165,157,9,98],[0,2294,165,157,9,98],[0,2294,165,157,9,98],[0,2294,165,157,9,98],[0,2294,165,157,9,98],[0,2294,165,157,9,98],[0,2294,165,157,9,98],[0,2294,165,157,9,98],[0,2294,165,157,8,98],[0,2294,165,157,8,98],[0,2294,165,157,8,98],[0,2294,165,157,7,98],[0,2294,165,157,7,98],[0,2294,165,157,7,98],[0,2294,165,157,6,98],[0,2294,165,157,6,98],[0,2294,165,157,6,98],[0,2294,165,157,5,98],[0,2294,165,157,5,98],[0,2294,165,157,5,98],[0,2294,165,157,5,98],[0,2294,165,157,5,98],[0,2294,165,157,5,98],[0,2294,165,157,5,98],[0,2294,165,157,6,98]],"e":[null,null,null,null,null,null,null,null,null,[444,3081,422,116,17,129],[0,3198,430,115,14,129],[1583,3198,438,114,12,129],[0,3314,411,114,44,129],[1345,3314,420,113,42,129],[0,3429,427,113,41,129],[428,3429,435,113,40,129],[864,3429,442,113,39,129],[1307,3429,450,113,38,129],[442,3657,459,112,36,129],[902,3657,466,112,35,129],[1369,3657,474,112,34,129],[0,3770,479,112,33,129],[480,3770,481,112,31,129],[962,3770,449,112,63,129],[867,3081,399,116,61,129],[431,3198,407,115,58,129],[412,3314,415,114,55,129],[828,3314,422,114,52,129],[0,3543,430,113,49,129],[1412,3770,175,110,337,132],[1588,3770,181,110,331,132],[1770,3770,191,110,321,132],[0,3883,204,110,308,132],[205,3883,219,110,293,132],[425,3883,237,110,275,132],[663,3883,239,110,255,132],[903,3883,270,110,234,132],[1174,3883,261,110,212,132],[1436,3883,267,110,189,132],[1704,3883,252,110,166,132],[0,3994,261,110,143,132],[262,3994,262,110,121,132],[525,3994,260,110,100,132],[786,3994,262,110,80,132],[1049,3994,277,110,62,132],[1258,2294,305,145,4,132],[1023,5211,117,80,12,189],[676,5296,115,64,20,197],[1295,5434,114,48,28,205],[187,5491,124,39,25,206],[1728,5434,139,42,17,200],[1410,5434,153,47,9,195],[591,5434,167,52,2,190],[414,5434,176,53,0,189],[231,5434,182,55,0,186],[1475,5373,189,57,0,184],[1278,5373,196,58,0,183],[305,5373,203,59,0,182],[509,5373,208,59,1,182],[718,5373,216,59,0,182],[1665,5373,222,57,1,183],[0,5434,230,56,0,184],[759,5434,169,51,16,187],[929,5434,177,50,16,190],[0,5491,186,40,14,194],[658,5491,197,32,11,198],[451,5491,206,35,9,203],[916,5491,158,30,65,210],[1596,5491,165,17,65,216],[1792,5491,79,14,66,224],null,null,[792,5296,60,60,68,146],[853,5296,60,60,68,146],[914,5296,60,60,68,146],[975,5296,60,60,68,146],[1036,5296,60,60,68,146],[1097,5296,60,60,68,146],[1158,5296,59,60,68,146],[1218,5296,60,60,67,146],[1279,5296,60,60,67,146],[1340,5296,60,60,67,146],[1401,5296,60,60,66,146],[1462,5296,60,60,66,146],[1523,5296,59,60,66,146],[1583,5296,60,60,65,146],[1644,5296,60,60,65,146],[1705,5296,59,60,65,146],[1765,5296,60,60,64,146],[244,5373,60,60,64,146],[1887,5296,60,60,64,146],[1948,5296,60,60,64,146],[0,5373,60,60,64,146],[61,5373,60,60,64,146],[122,5373,60,60,64,146],[183,5373,60,60,65,146]]},"rock_rain":{"c":[[1745,2096,165,157,308,98],[1745,2096,165,157,308,98],[1745,2096,165,157,309,98],[1745,2096,165,157,309,98],[1745,2096,165,157,309,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[952,2294,152,146,315,92],[1105,2294,152,146,316,92],[1105,2294,152,146,314,92],[952,2294,152,146,315,92],[1105,2294,152,146,316,92],[1105,2294,152,146,314,92],[952,2294,152,146,315,92],[1105,2294,152,146,316,92],[1105,2294,152,146,314,92],[1105,2294,152,146,314,92],[1105,2294,152,146,316,92],[952,2294,152,146,315,92],[1105,2294,152,146,314,92],[1105,2294,152,146,316,92],[952,2294,152,146,315,92],[1105,2294,152,146,314,92],[1105,2294,152,146,316,92],[1721,2294,166,134,306,114],[1721,2294,166,134,306,114],[1721,2294,166,134,306,114],[1721,2294,166,134,306,114],[1721,2294,166,134,306,114],[1721,2294,166,134,306,114],[1721,2294,166,134,306,114],[1721,2294,166,134,306,114],[1721,2294,166,134,306,114],[1721,2294,166,134,306,114],[1721,2294,166,134,306,114],[1721,2294,166,134,306,114],[1721,2294,166,134,306,114],[1721,2294,166,134,306,114],[1721,2294,166,134,306,114],[1721,2294,166,134,306,114],[1721,2294,166,134,306,114],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1355,2452,114,130,334,108],[1745,2096,165,157,309,98],[1745,2096,165,157,309,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1745,2096,165,157,310,98],[1745,2096,165,157,309,98],[1745,2096,165,157,309,98],[1745,2096,165,157,309,98],[1745,2096,165,157,308,98],[1745,2096,165,157,308,98],[1745,2096,165,157,308,98],[1745,2096,165,157,307,98],[1745,2096,165,157,307,98],[1745,2096,165,157,307,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,306,98],[1745,2096,165,157,307,98]],"e":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,[1314,5120,191,87,290,93],[1019,5120,188,89,288,86],[417,4215,182,106,286,63],[1415,4735,191,96,293,67],[0,1668,478,218,22,64],[1401,1668,475,211,22,71],[480,1887,471,204,22,78],[1408,1887,468,197,22,85],[335,2096,461,196,22,86],[952,1887,455,199,22,83],[1195,1415,458,221,22,61],[479,1668,459,217,22,65],[939,1668,461,212,22,70],[0,1887,479,208,22,74],[0,0,472,282,22,0],[473,0,468,282,22,0],[942,0,472,282,22,0],[1415,0,172,282,22,0],[1588,0,173,282,21,0],[1762,0,173,282,21,0],[0,283,173,282,21,0],[174,283,173,282,21,0],[357,1132,173,280,21,2],[1246,1132,173,253,21,29],[1021,1415,173,225,21,57],[348,283,173,282,21,0],[522,283,337,282,21,0],[860,283,341,282,16,0],[1202,283,333,282,23,0],[1536,283,333,282,23,0],[0,566,338,282,18,0],[339,566,345,282,11,0],[685,566,352,282,4,0],[531,1132,356,279,0,3],[1420,1132,356,253,0,29],[331,1415,356,228,0,54],[1038,566,356,282,0,0],[1395,566,356,282,0,0],[0,849,356,282,0,0],[357,849,356,282,0,0],[714,849,354,282,3,0],[1069,849,357,282,0,0],[1427,849,357,282,0,0],[0,1132,356,282,1,0],[888,1132,357,279,0,3],[0,1415,330,252,27,30],[688,1415,332,228,25,54],[0,2096,334,197,23,85],[797,2096,304,164,53,118],[872,4634,316,100,46,182],[1310,5026,315,92,39,182],[0,5211,321,84,32,182],[0,5296,332,76,25,182],[0,4427,398,104,18,146],[1607,4735,405,96,11,146],[0,4833,393,96,23,146],[394,4833,401,96,15,146],[796,4833,408,96,8,146],[0,4930,416,95,0,146],[417,4930,200,95,215,146],[618,4930,207,95,208,146],[826,4930,217,95,201,146],[1044,4930,230,95,194,146],[1382,4634,244,98,187,146],[1275,4930,258,94,180,146],[1534,4930,272,94,173,146],[413,5026,252,93,185,146],[666,5026,267,93,177,146],[934,5026,281,93,170,146],[488,5120,297,90,162,146],[1826,5296,60,60,352,146],[1887,5296,60,60,352,146],[1948,5296,60,60,352,146],[0,5373,60,60,352,146],[61,5373,60,60,352,146],[122,5373,60,60,352,146],[183,5373,60,60,353,146]]}};
const C2S = 3.75;  // la escena de 512x288 es 16:9: a 3,75 ocupa la pantalla entera y los ataques van de borde a borde
const F24 = n => n * 1000 / 24;
const c2img = new Image(); c2img.src = 'img/centinela2.png';
// posiciones en la arena: el ancla del cuerpo (x 391 del cuadro) en el lugar del jefe; el personaje sobre la primera marca de la lluvia (x 66)
const AX = 112;  // la arena empieza a 112 px del borde izquierdo de la pantalla
const BR = 391 * C2S - AX, DX = 303 * C2S, MK = 325 * C2S, BK = 130 * C2S / 104;  // BK: escala de boss.png (104 px de alto) para que mida lo mismo
const bossX = () => fight.side > 0 ? BR : BR - DX, heroX = () => bossX() - fight.side * MK;
function c2play(arena, name, side, ax, foot, t0) {
  if (!arena.querySelector('.catk')) arena.insertAdjacentHTML('beforeend', '<div class="catk cb"><canvas width="512" height="288"></canvas></div><div class="catk ce"><canvas width="512" height="288"></canvas></div>');
  const [cb, ce] = arena.querySelectorAll('.catk'), d = C2[name], top = foot - 238 * C2S;
  // reflejado (jefe a la izquierda) gira alrededor del centro: el ancla queda a 121 px del borde izquierdo
  later(() => [cb, ce].forEach(l => Object.assign(l.style, {left: ax - (side > 0 ? 391 : 121) * C2S + 'px', top: top + 'px', scale: side > 0 ? '' : '-1 1', display: 'block'})), t0);
  const draw = n => [[cb, d.c[n]], [ce, d.e[n]]].forEach(([l, f]) => { const g = l.firstChild.getContext('2d'); g.clearRect(0, 0, 512, 288); if (f) g.drawImage(c2img, f[0], f[1], f[2], f[3], f[4], f[5], f[2], f[3]); });
  for (let n = 0; n < 96; n++) later(() => draw(n), t0 + F24(n));
  return t0 + F24(96);
}
const c2hide = arena => arena.querySelectorAll('.catk').forEach(l => { l.style.display = 'none'; });
// poses de acción dibujadas mirando a la derecha: con el jefe a la izquierda se reflejan; en reposo mira al jefe
const act = h => h.classList.toggle('flip', fight.side < 0);
const idle = h => { h.classList.remove('flip'); look(h, fight.side > 0 ? 'right' : 'left'); };
let fight = null;
play.jefe = s => {
  const arena = s.querySelector('.arena'), h = arena.querySelector('.hero'), b = $('boss'), flr = arena.querySelector('.floor');
  const qs = [...s.querySelectorAll('.qs li')].map(li => [li.textContent, li.dataset.a]);
  const foot = flr.offsetTop + 6;
  arena.querySelectorAll('.rock').forEach(r => r.remove());
  reset(h, 'right'); h.classList.remove('flip'); place(h, BR - MK, foot); c2hide(arena);
  b.getAnimations().forEach(stop);
  b.style.setProperty('--k', BK);
  Object.assign(b.style, {left: BR - 57.5 * BK + 'px', top: foot - 119 * BK + 'px', translate: '0px 0px', scale: '', opacity: 1, filter: ''});
  bpose(b, 0, 0);
  s.querySelectorAll('.hpbar i').forEach(i => i.classList.remove('gone'));
  s.querySelector('.qn').textContent = 'El Centinela despierta';
  s.querySelector('.qq').textContent = ''; s.querySelector('.qans').textContent = '';
  const lv = s.querySelector('.hud .lv'); lv.textContent = lv.dataset.t ??= lv.textContent; lv.classList.remove('flash');
  fight = {s, arena, h, b, qs, foot, i: 0, busy: true, done: false, side: 1};
  if (!motion) { ask(0); return; }
  // entra marchando desde la derecha y se cruza de brazos
  run(b, [{translate: T(640)}, {translate: T(0)}], {duration: 1440, easing: 'steps(32, end)'});
  bseq(b, 1, [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3], 90);
  later(() => { bpose(b, 0, 1); sparkle(arena, {left: BR - 40 + 'px', top: foot - 520 + 'px', width: '150px', height: '150px'}); }, 1460);
  later(() => ask(0), 1700);
};
// cada pregunta trae tres respuestas: la correcta y dos de otras preguntas; la correcta cambia de lugar
function ask(i) {
  const {s, qs} = fight, opts = s.querySelector('.opts');
  fight.i = i; fight.busy = true; fight.ok = i % 3;
  s.querySelector('.qn').innerHTML = `El Centinela pregunta · <span class="num">${i + 1}</span> de <span class="num">${qs.length}</span> · elige con <span class="num">1</span>, <span class="num">2</span> o <span class="num">3</span>`;
  s.querySelector('.qans').textContent = '';
  const pool = [qs[(i + 2) % qs.length][1], qs[(i + 5) % qs.length][1]];
  opts.textContent = '';
  [0, 1, 2].forEach(n => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'opt'; b.dataset.n = n;
    b.textContent = `${n + 1}. ${n === fight.ok ? qs[i][1] : pool.shift()}`;
    b.addEventListener('click', () => choose(n));
    opts.append(b);
  });
  opts.style.opacity = 0;
  const end = type(s.querySelector('.qq'), qs[i][0], 0, 18);
  later(() => { opts.style.opacity = 1; fight.busy = false; }, end + 100);
}
// responder: la correcta golpea al Centinela; una equivocada te cuesta un golpe y puedes volver a intentar
function choose(n) {
  if (!fight || fight.busy || fight.done) return;
  const bs = fight.s.querySelectorAll('.opt'), b = bs[n];
  if (!b || b.disabled) return;
  voted(n);
  if (n === fight.ok) { b.classList.add('ok'); bs.forEach(x => { x.disabled = true; }); strike(); return; }
  b.classList.add('bad'); b.disabled = true;
  if (!motion) return;
  fight.busy = true;
  counter(2, 150, () => { fight.busy = false; }, true);
}
// responder: la respuesta aparece, el personaje corre, salta y golpea el núcleo; el Centinela pierde una barra
function strike() {
  const f = fight, i = f.i, {h, b, arena, foot, s} = f, bars = s.querySelectorAll('.hpbar i'), L = f.qs.length - 1;
  f.busy = true;
  later(() => { s.querySelector('.opts').textContent = ''; }, 700);
  const said = type(s.querySelector('.qans'), f.qs[i][1], 700, 14);
  if (!motion) { bars[L - i].classList.add('gone'); if (i < L) later(() => ask(i + 1), 600); else win(0); return; }
  // saca la guitarra, rasguea y lanza un rayo al núcleo del Centinela
  const sd = f.side, hk = kOf(h), hc = parseFloat(h.style.left) + 29 * hk, bx = bossX(), hand = 55 * hk - 80;
  h.firstChild.classList.add('gtr'); act(h);
  const t = seq(h, 0, [1, 2, 3, 4, 5, 6, 5, 6, 5, 6, 5, 6, 7], 110, 300);
  // mientras rasguea salen notas de la guitarra
  [0, 1, 2, 3, 4].forEach(k => later(() => {
    const nt = document.createElement('div'); nt.className = 'nfx'; nt.innerHTML = px('nota'); arena.append(nt);
    const nx = sd > 0 ? hc + 8.5 * hk + k * 22 : hc - 8.5 * hk - 42 - k * 22, ny = foot - 50 * hk;
    run(nt, [{translate: T(nx, ny), opacity: 1}, {translate: T(nx + sd * (30 - k * 14), ny - 170), opacity: 0}], {duration: 1000, easing: 'ease-out'});
    later(() => nt.remove(), 1000);
  }, 860 + k * 180));
  later(() => {
    const e = document.createElement('div'); e.className = 'bolt'; arena.append(e);
    const x0 = sd > 0 ? hc + hand : hc - hand - 192, y0 = foot - 46 * hk - 56, x1 = bx - 96 - sd * 24, y1 = foot - 350;
    [0.3, 0.6].forEach(f => later(() => sparkle(arena, {left: x0 + (x1 - x0) * f + 40 + 'px', top: y0 + 'px', width: '110px', height: '110px'}), 460 * f));
    [0, 1, 2, 3, 4, 5].forEach(k => later(() => { e.innerHTML = px(k % 2 ? 'rayo2' : 'rayo'); }, k * 80));
    run(e, [{translate: T(x0, y0)}, {translate: T(x1, y1)}], {duration: 460, easing: 'ease-in'});
    later(() => { e.remove(); bseq(b, 0, [2, 3, 2, 3], 90); sparkle(arena, {left: bx - 160 + 'px', top: foot - 470 + 'px', width: '320px', height: '320px'}); run(b, [{translate: T(0)}, {translate: T(sd * 72)}, {translate: T(0)}], {duration: 420, easing: 'ease-out'}); run(arena, [{translate: T(0)}, {translate: T(6, -4)}, {translate: T(-6, 4)}, {translate: T(4, -2)}, {translate: T(0)}], {duration: 260}); bars[L - i].classList.add('gone'); run(bars[L - i], [{scale: 1.5}, {scale: 1}], {duration: 260}); }, 460);
  }, 300 + 11 * 110);
  later(() => { h.firstChild.classList.remove('gtr'); idle(h); bpose(b, 0, 1); if (i < L) counter(i, Math.max(0, said - t) + 650); else win(700); }, t + 200);
}
// el Centinela contraataca con uno de sus cuatro ataques (pack v8) y el personaje responde como en la referencia;
// hit: respuesta equivocada, la lluvia de rocas lo alcanza. La embestida los cruza: el personaje salta por encima y cambian de lado
const C2ORDER = ['ground_slam', 'core_blast', 'rock_rain', 'shoulder_charge'];
function counter(i, wait, then = () => ask(i + 1), hit = false) {
  const {h, b, arena, foot} = fight, sd = fight.side, name = hit ? 'rock_rain' : C2ORDER[i % 4];
  later(() => { b.style.opacity = 0; }, wait);  // el lienzo toma su lugar: el cuadro 0 es la misma guardia
  let end = c2play(arena, name, sd, bossX(), foot, wait);
  if (name === 'ground_slam') {  // el puño toca el suelo en el cuadro 33 y la onda llega al personaje hacia el 54: salta
    const tj = wait + F24(54) - 320;
    later(() => act(h), tj); seq(h, ACT.salto, [1, 2, 3, 4, 5, 6, 7], 80, tj); arc(h.firstChild, 160, 480, tj + 60);
    later(() => idle(h), tj + 600);
  }
  if (name === 'core_blast') {  // el rayo va del cuadro 37 al 53 a media altura: rueda por debajo
    const tr = wait + F24(33), rl = [1, 2, 3, 4, 4, 4, 5, 5, 5, 5, 6, 7];  // agachado (3 a 5) del cuadro 37 al 56
    later(() => act(h), tr); seq(h, ACT.esquiva, rl, 90, tr);
    later(() => idle(h), tr + rl.length * 90);
  }
  if (name === 'rock_rain' && hit) { const tc = wait + F24(46); later(() => act(h), tc); seq(h, ACT.dano, [1, 2, 3, 2, 1, 0], 120, tc); later(() => idle(h), tc + 720); }
  else if (name === 'rock_rain') {  // marcas desde el cuadro 23: sale de la primera y espera entre la segunda y la tercera (impactos en 46, 57 y 68)
    const go = sd * (MK - 160 * C2S), back = wait + F24(69), dur = 950;
    const dash = (a, z) => { const dir = z > a ? 'right' : 'left'; pose(h, ROW[dir], 0); h.firstChild.classList.add('walk'); run(h, [{translate: T(a)}, {translate: T(z)}], {duration: dur, easing: 'linear'}); later(() => { h.firstChild.classList.remove('walk'); look(h, dir); }, dur); };
    later(() => dash(0, go), wait + F24(24));
    later(() => dash(go, 0), back);
    end = Math.max(end, back + dur + 60);
  }
  if (name === 'shoulder_charge') {  // embiste del cuadro 29 al 44: salta por encima y cae del otro lado
    const tj = wait + F24(37), to = (sd > 0 ? BR - DX : BR) + sd * MK - heroX();  // dónde queda tras cambiar de lado
    later(() => act(h), tj); seq(h, ACT.salto, [1, 2, 3, 4, 5, 6, 7], 90, tj);
    run(h, [{translate: T(0)}, {translate: T(to)}], {duration: 760, delay: tj, easing: 'linear'}); arc(h.firstChild, 400, 760, tj);
    later(() => { fight.side = -sd; place(h, heroX(), foot); h.style.translate = '0px 0px'; idle(h); }, tj + 840);
  }
  later(() => {
    Object.assign(b.style, {left: bossX() - 57.5 * BK + 'px', scale: fight.side > 0 ? '' : '-1 1', opacity: 1});
    bpose(b, 0, 1); c2hide(arena); idle(h); then();
  }, end);
}
// última respuesta: el Centinela se agrieta, cae de rodillas y el personaje celebra
function win(wait) {
  const {h, b, arena, foot, s} = fight;
  const kneel = {translate: '0px 72px', filter: 'brightness(.7) saturate(.6)'};
  if (!motion) { bpose(b, 0, 3); Object.assign(b.style, kneel); s.querySelector('.qn').textContent = '¡Venciste al Centinela!'; fight.done = true; return; }
  bseq(b, 0, [2, 3, 2, 3, 2, 3], 100, wait);
  [0, 1, 2, 3, 4].forEach(j => later(() => { const r = rock(arena, bossX() - 250 + j * 95, foot - 400 + (j % 2) * 150, 2); later(() => r.remove(), 300); }, wait + j * 150));
  // cae de rodillas y se queda ahí, apagado
  later(() => { bpose(b, 0, 3); run(b, [{translate: T(0), filter: 'brightness(1)'}, {translate: T(0, 72), filter: 'brightness(.7) saturate(.6)'}], {duration: 520, easing: 'cubic-bezier(.5,0,1,.6)'}); }, wait + 750);
  later(() => { run(arena, [{translate: T(0)}, {translate: T(8, -4)}, {translate: T(-8, 4)}, {translate: T(0)}], {duration: 260}); fx(arena, ['polvo1', 'polvo2', 'polvo3'], {left: bossX() - 210 + 'px', top: foot - 40 + 'px', width: '120px', height: '60px'}); fx(arena, ['polvo1', 'polvo2', 'polvo3'], {left: bossX() + 70 + 'px', top: foot - 40 + 'px', width: '120px', height: '60px', transform: 'scaleX(-1)'}); }, wait + 1270);
  const t = seq(h, ACT.celebrar, [0, 1, 2, 3, 4, 5, 4, 5, 4, 5, 6, 7], 110, wait + 1500);
  later(() => {
    s.querySelector('.qn').textContent = '¡Venciste al Centinela!';
    const lv = s.querySelector('.hud .lv'); lv.textContent = '¡Venciste al Centinela!'; lv.classList.add('flash');
    sparkle(arena, {left: heroX() - 60 + 'px', top: foot - 90 * kOf(h) + 'px', width: '120px', height: '120px'});
  }, wait + 1500);
  later(() => { look(h, 'down'); fight.done = true; fight.busy = false; }, t);
}
// ---------- Subjefes: un combate por sala, repartido en las pantallas de esa sala ----------
const MINI = [['Brasa', '#ff6b2c'], ['Voltaria', '#5fe8ff'], ['Oculus', '#e05cff'], ['Cerrojero', '#ffd166'], ['Anzuelo', '#5cffa0'], ['Vespa', '#ff4a4a'], ['Péndulo', '#ff4a4a'], ['Nexum', '#c070ff']];
{
  let r = 0; const rooms = {};
  slides.forEach(s => {
    if (s.classList.contains('hallway')) r = +s.dataset.sala;
    else if (s.id === 'jefe') r = 0;
    else if (r === LEVELS.length && s.classList.contains('in')) { s.dataset.npc = ''; s.insertAdjacentHTML('beforeend', '<div class="npc" aria-hidden="true"><i></i><p class="kname">Konrad</p></div><p class="box bub"></p>' + (s.id === 'inventario' ? '<div class="portal" aria-hidden="true"></div><div class="ritual" aria-hidden="true"><img alt=""></div>' : '')); }
    else if (r && s.classList.contains('in') && !['viaje', 'loop', 'preguntas'].includes(s.id)) (rooms[r] ??= []).push(s);
  });
  // el jefe de cada sala pelea solo en su última pantalla (Andrés); en las anteriores solo entra el personaje
  Object.entries(rooms).forEach(([r, list]) => {
    const s = list[list.length - 1];
    // filas de minis.png: 0-6 Brasa … Péndulo (3 poses); 7 Nexum, el Arquitecto (El harness, 4 poses: guardia, carga, ataque, vulnerable)
    const row = [7, 0, 1, 2, 3, 4, 5, 6][r - 1];
    s.dataset.mini = row; s.dataset.round = 0; s.dataset.rounds = 1;
    s.insertAdjacentHTML('beforeend', `<div class="mini" aria-hidden="true" style="--b:${row}"><i></i><div class="mhp"><p>${MINI[row][0]}</p><div class="hpbar"><i></i></div></div></div>`);
  });
}
// Efectos de los ataques (pixel-art en texto, como los demás dibujos)
Object.assign(ART, {
  onda1: ['.....y.......', '....yay...y..', '..y.yaay.yay.', '.yayaeaayaeay', 'yaeaeeeaeaeea', 'aeeeeeeeeeeee'],
  onda2: ['..y......y...', '.yay....yay..', '.yaay..yaay.y', 'yaeaayyaeaaya', 'aeeeaaaeeeaea', 'eeeeeeeeeeeee'],
  arco1: ['4.......4.......', '34.....343.....4', '.34...3..34...3.', '..34.3....34.3..', '...343.....343..', '....3.......3...'],
  runa1: ['....6....', '...656...', '..5.6.5..', '.5..6..5.', '666666666', '.5..6..5.', '..5.6.5..', '...656...', '....6....'],
  runa2: ['6...5...6', '.6..5..6.', '..6.5.6..', '...656...', '555565555', '...656...', '..6.5.6..', '.6..5..6.', '6...5...6'],
  garfio: ['..uu....', '..ut....', '..ut....', '..ut....', '..ut...u', 'u.ut..ut', 'ut.ut.ut', '.ut.uut.', '..uttt..'],
  dron1: ['.cc..cc.', '..c..c..', '.kyykyy.', 'kyykyykk', '.kyykyy.', '...k....'],
  dron2: ['........', '........', '.kyykyy.', 'kyykyykk', '.kyykyy.', '.cc..cc.'],
  barrido: ['m...........', 'sm..........', '.ss.........', '.rss........', '..rsss......', '...rrsss....', '.....rrssss.', '........rrrs'],
  alerta: ['kkkk', 'kyak', 'kyak', 'kyak', 'kyak', 'kkkk', 'kyak', 'kkkk'],
  hilo1: ['6..............6', '56............65', '.556........655.', '...5566..6655...', '.....556655.....', '.......55.......'],
  hilo2: ['.6............6.', '.56..........65.', '..556......655..', '....55666655....', '......5555......', '................'],
});
ART.arco2 = [...ART.arco1].reverse();
// corta un movimiento hecho con run(); no toca las animaciones de CSS (el bucle del portal, la respiración del subjefe), que no vuelven a arrancar si se cancelan
const stop = a => { if (!(a instanceof CSSAnimation)) a.cancel(); };
// lo que suelta cada subjefe (la pieza es también el concepto de su sala)
const REWARD = ['el Fragmento del Harness', 'el Martillo del Forjador', 'el Conector Arcano', 'la Página del Grimorio', 'el Sello de Acceso', 'el Eslabón Espectral', 'la Corona de la Colmena', 'el Engranaje del Ciclo'];
// medidas fijas de la franja de pelea (la pantalla mide 1920x1080): centro del personaje, borde izquierdo del subjefe y piso
const HX = 200, MX = 1530, FOOT = 1052;
const mpose = (m, c) => { m.style.setProperty('--c', c); m.classList.toggle('idle', c === 0); };
const shake = s => run(s, [{translate: T(0)}, {translate: T(6, -3)}, {translate: T(-6, 3)}, {translate: T(3, -1)}, {translate: T(0)}], {duration: 220});
// un proyectil: aparece en t, cambia de cuadro cada 70 ms y recorre la trayectoria (puntos [x, y] o [x, y, offset]); devuelve cuándo llega
const shot = (s, cls, frames, path, ms, t, ease = 'linear') => {
  const e = document.createElement('div'); e.className = 'mfx ' + cls; e.style.opacity = 0; s.append(e);
  later(() => {
    e.style.opacity = 1;
    for (let k = 0; k * 70 < ms; k++) later(() => { e.innerHTML = px(frames[k % frames.length]); }, k * 70);
    run(e, path.map(([x, y, o]) => ({translate: T(x, y), ...(o != null && {offset: o})})), {duration: ms, easing: ease});
    later(() => e.remove(), ms);
  }, t);
  return t + ms;
};
// cuándo el centro de algo que viaja en línea recta pasa por el centro del personaje
const passAt = (x0, x1, w, ms, t) => t + ms * (x0 + w / 2 - HX) / (x0 - x1);
// salto: agachado, arriba, recogido y aterriza; el cuerpo está en lo alto 320 ms después de empezar
const jump = (h, t) => { seq(h, ACT.salto, [1, 2, 3, 4, 5, 6, 7, 0], 80, t); later(() => arc(h.firstChild, 80, 400), t + 120); later(() => look(h, 'right'), t + 660); };
// rodada: está en el suelo entre 160 y 400 ms después de empezar
const roll = (h, t) => { seq(h, ACT.esquiva, [1, 2, 3, 4, 5, 6, 7, 0], 80, t); later(() => run(h.firstChild, [{translate: T(0)}, {translate: T(-60), offset: 0.5}, {translate: T(0)}], {duration: 600, easing: 'ease-in-out'}), t + 80); later(() => look(h, 'right'), t + 660); };  // esquiva hacia atrás
// Ataque de cada subjefe, como lo propone el LEEME de los sprites; cada uno devuelve cuándo queda vulnerable
const ATK = [
  // Brasa: el martillazo levanta una onda de fuego por el piso y el personaje la salta
  (s, h, m, t) => { later(() => { mpose(m, 1); shake(s); }, t); const x0 = MX - 20, x1 = -140; shot(s, 'wave', ['onda1', 'onda2'], [[x0, FOOT - 48], [x1, FOOT - 48]], 1150, t + 80); jump(h, passAt(x0, x1, 104, 1150, t + 80) - 320); later(() => mpose(m, 0), t + 500); return t + 1400; },
  // Voltaria: el arco eléctrico cruza a la altura de la cabeza y el personaje rueda por debajo
  (s, h, m, t) => { later(() => mpose(m, 1), t); const x0 = MX - 40, x1 = -200; shot(s, 'arc', ['arco1', 'arco2'], [[x0, FOOT - 162], [x1, FOOT - 162]], 850, t + 120); roll(h, passAt(x0, x1, 128, 850, t + 120) - 280); return t + 1200; },
  // Oculus: la runa violeta rueda por el piso y el personaje la salta
  (s, h, m, t) => { later(() => mpose(m, 1), t); const x0 = MX - 10, x1 = -120; shot(s, 'rune', ['runa1', 'runa2'], [[x0, FOOT - 66], [x1, FOOT - 66]], 1300, t + 150); jump(h, passAt(x0, x1, 63, 1300, t + 150) - 320); later(() => mpose(m, 0), t + 700); return t + 1650; },
  // Cerrojero: estocada a toda carrera; el personaje retrocede y vuelve cuando el caballero regresa
  (s, h, m, t) => {
    later(() => { mpose(m, 1); run(m, [{translate: T(0), easing: 'cubic-bezier(.5,0,1,.6)'}, {translate: T(-1150), offset: 0.3}, {translate: T(-1150), offset: 0.55, easing: 'ease-in-out'}, {translate: T(0)}], {duration: 1500}); }, t);
    later(() => { pose(h, ACT.esquiva, 2); run(h, [{translate: T(0)}, {translate: T(-100)}], {duration: 200, easing: 'ease-out'}); }, t + 240);
    later(() => { mpose(m, 0); walk(h, -100, 0, false); }, t + 860);
    return t + 1600;
  },
  // Anzuelo: lanza el garfio con la cadena; el personaje rueda y el espectro queda expuesto mientras la recoge
  (s, h, m, t) => {
    const y = FOOT - 136, xa = MX + 10, xb = HX + 30, c = document.createElement('div');
    c.className = 'mfx chain'; Object.assign(c.style, {left: xb + 24 + 'px', top: y + 22 + 'px', width: xa - xb + 'px', opacity: 0}); s.append(c);
    later(() => { mpose(m, 1); c.style.opacity = 1; run(c, [{clipPath: 'inset(0 0 0 100%)'}, {clipPath: 'inset(0 0 0 0)'}], {duration: 450}); }, t);
    shot(s, 'hook', ['garfio'], [[xa, y, 0], [xb, y, 450 / 1900], [xb, y, 600 / 1900], [xa, y, 1]], 1900, t);
    later(() => run(c, [{clipPath: 'inset(0 0 0 0)'}, {clipPath: 'inset(0 0 0 100%)'}], {duration: 1300}), t + 600);
    later(() => c.remove(), t + 1900);
    roll(h, t + 190);  // está en el suelo cuando el garfio llega (t + 450)
    return t + 650;
  },
  // Vespa: manda dos drones; el personaje los derriba con la guitarra y la reina aterriza
  (s, h, m, t) => {
    later(() => { mpose(m, 1); h.firstChild.classList.add('gtr'); }, t);
    seq(h, 0, [1, 2, 3, 4, 5, 6, 5, 6, 5, 6, 5, 6, 7], 90, t + 100);
    [[820, 930, t + 50, t + 850, t + 550], [700, 972, t + 300, t + 1210, t + 910]].forEach(([px_, py, d0, meet, fire]) => {
      const x0 = MX + 20, y0 = FOOT - 170, w = (a, dy) => [x0 + (px_ - x0) * a, y0 + (py - y0) * a + dy];
      shot(s, 'drone', ['dron1', 'dron2'], [[x0, y0], w(0.25, -40), w(0.5, 30), w(0.75, -30), [px_, py]], meet - d0, d0);
      shot(s, 'bolt sm', ['rayo', 'rayo2'], [[300, 944], [px_ - 30, py]], meet - fire, fire, 'ease-in');
      later(() => sparkle(s, {left: px_ - 50 + 'px', top: py - 50 + 'px', width: '130px', height: '130px'}), meet);
    });
    later(() => { h.firstChild.classList.remove('gtr'); look(h, 'right'); }, t + 1350);
    later(() => run(m, [{translate: T(0, -40)}, {translate: T(0)}], {duration: 300, easing: 'ease-in'}), t + 1400);
    return t + 1400;
  },
  // Péndulo: avanza girando y regresa; cada tramo deja un barrido por el piso que el personaje salta; la esfera queda agrietada al terminar el ciclo
  (s, h, m, t) => {
    later(() => { mpose(m, 1); run(m, [{translate: T(0)}, {translate: T(-600), offset: 0.45}, {translate: T(-600), offset: 0.55}, {translate: T(0)}], {duration: 2000, easing: 'ease-in-out'}); }, t);
    [[t + 350, MX - 300], [t + 1250, MX - 420]].forEach(([d, x0]) => { const x1 = -140; shot(s, 'sweep', ['barrido'], [[x0, FOOT - 64], [x1, FOOT - 64]], 700, d); jump(h, passAt(x0, x1, 96, 700, d) - 320); });
    later(() => mpose(m, 0), t + 2000);
    return t + 2200;
  }
];
// Nexum: eleva los guantes y tensa los hilos (carga), suelta la descarga que barre la parte baja (el personaje salta) y los nodos caen (vulnerable)
ATK[7] = (s, h, m, t) => {
  later(() => mpose(m, 1), t);
  later(() => { mpose(m, 2); shake(s); }, t + 600);
  const x0 = MX - 60, x1 = -160;
  shot(s, 'thread', ['hilo1', 'hilo2'], [[x0, FOOT - 44], [x1, FOOT - 44]], 1000, t + 650);
  jump(h, passAt(x0, x1, 128, 1000, t + 650) - 320);
  return t + 1800;
};
// pose vulnerable de cada subjefe (Nexum tiene una pose más)
const VULN = {7: 3};
// el golpe: rasguea, el rayo cruza la franja y le quita una barra al subjefe
const strum = (s, h, m, t, bar) => {
  later(() => h.firstChild.classList.add('gtr'), t);
  seq(h, 0, [1, 2, 3, 4, 5, 6, 5, 6, 7], 90, t);
  const hit = shot(s, 'bolt sm', ['rayo', 'rayo2'], [[300, 944], [MX + 60, 944]], 380, t + 5 * 90, 'ease-in');
  later(() => {
    if (bar) { bar.classList.add('gone'); run(bar, [{scale: 1.6}, {scale: 1}], {duration: 260}); }
    run(m.firstChild, [{filter: 'brightness(1)'}, {filter: 'brightness(4) saturate(0)'}, {filter: 'brightness(1)'}, {filter: 'brightness(4) saturate(0)'}, {filter: 'brightness(1)'}], {duration: 320});
    run(m, [{translate: T(0)}, {translate: T(40)}, {translate: T(0)}], {duration: 380, easing: 'ease-out'});
    shake(s); sparkle(s, {left: MX + 40 + 'px', top: FOOT - 210 + 'px', width: '170px', height: '170px'});
  }, hit);
  later(() => { h.firstChild.classList.remove('gtr'); look(h, 'right'); }, t + 9 * 90 + 80);
  return hit;
};
// una ronda por pantalla: en la primera el subjefe entra a saltos; avisa, ataca, el personaje esquiva, queda vulnerable y recibe el golpe; en la última cae
function round(s, h, t0) {
  const m = s.querySelector(':scope > .mini');
  s._kill = null; s._pend = false; s._ready = false; s._finish = null; s._after = null;
  if (!m) return t0;
  if (!s.dataset.steps) { s._step = null; s._hint = null; }
  const i = +s.dataset.round, row = +s.dataset.mini, bars = m.querySelectorAll('.hpbar i');
  bars.forEach((b, k) => b.classList.toggle('gone', k < i));
  [m, m.firstChild].forEach(e => { e.getAnimations().forEach(stop); e.style.opacity = 1; e.style.filter = ''; });
  mpose(m, 0);
  if (!motion) { m.style.display = 'none'; return t0; }
  m.style.display = '';
  let t = t0;
  if (i === 0 && !s.dataset.steps) {  // en una pantalla paso a paso ya entró al principio
    m.style.translate = T(440);
    later(() => run(m, [[440, 0], [370, -56], [300, 0], [230, -56], [160, 0], [80, -56], [0, 0]].map(([x, y], k) => ({translate: T(x, y), easing: k % 2 ? 'ease-in' : 'ease-out'})), {duration: 960}), t);
    t += 960;
    later(() => { shake(s); fx(s, ['polvo1', 'polvo2', 'polvo3'], {left: MX + 20 + 'px', top: FOOT - 30 + 'px', width: '70px', height: '36px'}); fx(s, ['polvo1', 'polvo2', 'polvo3'], {left: MX + 150 + 'px', top: FOOT - 30 + 'px', width: '70px', height: '36px', transform: 'scaleX(-1)'}); }, t);
    t += 250;
  } else m.style.translate = T(0);
  if (s.dataset.game) { s._t0 = t; return t; }
  // el jefe entra y espera: su ataque lo lanza la flecha y, cuando queda vulnerable, la siguiente flecha da el golpe final (Andrés)
  s._pend = true;  // la pieza y el Aha esperan
  s._step = () => {
    s._step = null; s._hint = null;
    // aviso: el signo salta sobre el subjefe antes del ataque
    shot(s, 'alert', ['alerta'], [[MX - 6, FOOT - 190], [MX - 6, FOOT - 220], [MX - 6, FOOT - 204]], 420, 0, 'ease-out');
    const tv = ATK[row](s, h, m, 450);
    later(() => mpose(m, VULN[row] ?? 2), tv);
    armFinal(s, h, m, row, bars[i], tv);
    return true;
  };
  s._hint = () => s._step ? `${MINI[row][0]} ataca` : null;
  return t;
}
// el subjefe queda vulnerable y el personaje le da el golpe final: lo derriba y suelta la pieza
function armFinal(s, h, m, row, bar, tv) {
  s._pend = true;  // mientras dura el ataque, la flecha no avanza
  later(() => { s._ready = true; s._finish(); }, tv + 250);  // el golpe final sale solo, sin aviso (Andrés)
  s._finish = () => {
    if (!s._ready) return;
    s._ready = false; s._pend = false;
    s.querySelectorAll('.fintip').forEach(e => e.remove());
    const hit = strum(s, h, m, 0, bar);
    defeat(s, m, row, hit);
    s._kill = hit + 900;  // de aquí sale su pieza
    if (s._after) s._after(hit + 1500);
  };
}
// el subjefe vencido parpadea, estalla en pedazos de su color y desaparece
function defeat(s, m, row, hit) {
  later(() => run(m.firstChild, [{opacity: 1}, {opacity: 0.15}, {opacity: 1}, {opacity: 0.15}, {opacity: 1}], {duration: 480}), hit + 220);
  later(() => {
    const cx = MX + 110, cy = FOOT - 100;
    for (let k = 0; k < 14; k++) {
      const b = document.createElement('i'), a = k / 14 * Math.PI * 2, d = 90 + (k * 37) % 90;
      b.className = 'mfx bit'; b.style.setProperty('--bc', k % 3 ? MINI[row][1] : '#fff'); s.append(b);
      run(b, [{translate: T(cx, cy), opacity: 1}, {translate: T(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.6 - 50), opacity: 1, offset: 0.45}, {translate: T(cx + Math.cos(a) * d * 1.4, FOOT - 12), opacity: 0}], {duration: 760, easing: 'ease-out'});
      later(() => b.remove(), 760);
    }
    sparkle(s, {left: cx - 100 + 'px', top: cy - 100 + 'px', width: '200px', height: '200px'});
    shake(s);
    [m, m.firstChild].forEach(e => e.getAnimations().forEach(stop));
    m.style.opacity = 0;  // estado final explícito: derrotado
  }, hit + 760);
}
// la bandeja de tacos del cierre: cada vez que se entra, vuelve a entrar y después queda en reposo
play.tacos = s => {
  const b = s.querySelector('.bandeja'); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
  // Camper camina hasta el centro y toca la Explorer: riff.png (8 poses de 77x77) al ritmo de musica/riff.ogg
  const h = s.querySelector(':scope > .hero'), spr = h.firstChild;
  spr.classList.remove('riff'); reset(h, 'right'); place(h, 0, FOOT);
  if (!motion) { h.style.translate = T(RIFF_X); spr.classList.add('riff'); h.style.setProperty('--c', 0); return; }
  later(() => {
    spr.classList.add('riff');
    const t0 = performance.now(), a = tracks.riff;
    // los cuadros siguen al audio (24 por segundo, 192 en bucle); sin sonido, al reloj
    const tick = () => {
      if (!spr.classList.contains('riff')) return;
      if (Reveal.getCurrentSlide() !== s) { spr.classList.remove('riff'); return; }
      const sec = a && !a.paused ? a.currentTime : (performance.now() - t0) / 1000;
      h.style.setProperty('--c', RIFF[Math.floor(sec * 24) % RIFF.length] - 1);
      requestAnimationFrame(tick);
    };
    tick();
  }, walk(h, RIFF_FROM, RIFF_X));
};
// secuencia del paquete Camper-Explorer (animacion.json): una pose del 1 al 8 por cuadro
const RIFF = '331144777222771144777222331144444222771144777222331144777222771144771144111555666555111222771144111555666666666555111222111555666666666555111222333222771144771144771144333377778888555555511122';
// entra desde fuera de la pantalla hasta el centro; el riff suena cuando llega (lo que tarda walk con --k 3)
const RIFF_FROM = -200, RIFF_X = 960, RIFF_MS = (RIFF_X - RIFF_FROM) / (0.08 * 3);
// ---------- Pantallas paso a paso: cada flecha muestra el paso siguiente (Andrés) ----------
// el viaje de la pregunta, más ligero: el sobre salta a la caja siguiente con cada flecha
const VIAJE = ['“Necesito ver el calendario de mañana.”', 'Permiso: puede leer. Pedido: los eventos de mañana', 'Traducido al idioma del calendario', '3 eventos: 9 a. m., 11 a. m. y 3 p. m.', '“Mañana tienes 3 reuniones: a las 9, a las 11 y a las 3.”'];
play.viaje = s => {
  const trip = s.querySelector('.trip'), hc = trip.querySelector('.hc'), h = trip.querySelector('.hero'), flr = trip.querySelector('.floor');
  const nodes = [...s.querySelectorAll('.node')], st = [...s.querySelectorAll('.ss li')], v = $('vj'), pk = $('pk'), py = pk.firstChild;
  const hx = hc.offsetLeft + hc.offsetWidth / 2, at = [1, 2, 3, 4, 1];
  const xs = [hx, ...nodes.map(n => n.offsetLeft + n.offsetWidth / 2)].map(x => x - pk.offsetWidth / 2);
  reset(h, 'right'); place(h, hx, flr.offsetTop + 6);
  st.forEach(x => x.classList.remove('on')); nodes.forEach(x => x.classList.remove('on'));
  pk.classList.remove('back', 'open'); py.style.translate = T(0);
  s._step = null; s._hint = null;
  if (!motion) { st.forEach(x => x.classList.add('on')); v.textContent = VIAJE[4]; pk.style.translate = T(xs[0]); pk.style.opacity = 1; return; }
  pk.style.translate = T(xs[0]); pk.style.opacity = 0; v.textContent = '';
  let px0 = xs[0], k = 0;
  const hop = to => { run(pk, [{translate: T(px0)}, {translate: T(xs[to])}], {duration: 420, easing: 'ease-in-out'}); run(py, [{translate: T(0)}, {translate: T(0, -24)}, {translate: T(0)}], {duration: 420}); px0 = xs[to]; };
  const w = walk(h, -(hx + 300), 0);
  later(() => { pk.style.opacity = 1; type(v, 'Tú: “¿Qué tengo mañana?”', 0, 22); }, w + 200);
  s._step = () => {
    if (k >= at.length) return false;
    const kk = k++;
    hop(at[kk]);
    later(() => { nodes.forEach((x, i) => x.classList.toggle('on', i === at[kk] - 1)); st[kk].classList.add('on'); pk.classList.toggle('back', kk === 4); type(v, VIAJE[kk], 0, 18); }, 430);
    if (kk === at.length - 1) later(() => { hop(0); nodes.forEach(x => x.classList.remove('on')); }, 1500);  // la respuesta vuelve a ti
    return true;
  };
  s._hint = () => k < at.length ? `Viaje: paso ${k + 1} de 5` : null;
};
// el hook, momento a momento: la sesión avanza, el hook de ese momento se dispara y muestra lo que hace
play['hook-momentos'] = s => {
  const tl = s.querySelector('.tl5'), evs = [...tl.querySelectorAll('.ev')], figs = [...s.querySelectorAll('.figure')];
  let bar = s.querySelector('.tlbar');
  if (!bar) { bar = document.createElement('div'); bar.className = 'tlbar'; bar.innerHTML = '<i></i>'; tl.after(bar); }
  s.querySelectorAll('.hkstamp').forEach(e => e.remove());
  evs.forEach(e => e.classList.remove('now', 'done'));
  bar.firstChild.style.width = '0%';
  s._step = null; s._hint = null;
  if (!motion) return;
  tl.classList.add('step'); figs.forEach(f => f.classList.add('hold'));
  let k = 0;
  s._step = () => {
    if (k >= evs.length) return false;
    const e = evs[k++];
    evs.forEach(x => x.classList.remove('now')); e.classList.add('now', 'done');
    bar.firstChild.style.width = k / evs.length * 100 + '%';
    run(e, [{scale: 1}, {scale: 1.04, offset: 0.4}, {scale: 1}], {duration: 360, easing: 'steps(4, end)'});
    sparkle(s, {left: e.offsetLeft + e.offsetWidth / 2 - 45 + 'px', top: e.offsetTop - 50 + 'px', width: '90px', height: '90px'});
    type(e.querySelector('.ex'), null, 150, 16);
    if (e.classList.contains('hk')) later(() => { const b = document.createElement('p'); b.className = 'hkstamp'; b.textContent = '¡Bloqueado!'; e.append(b); run(b, [{scale: 2, opacity: 0}, {scale: 1, opacity: 1}], {duration: 300, easing: 'steps(5, end)'}); shake(s); }, 800);
    if (k === evs.length) later(() => {
      tl.classList.remove('step'); evs.forEach(x => x.classList.remove('now'));
      figs.forEach(f => { f.classList.remove('hold'); run(f, [{opacity: 0, filter: 'blur(8px)'}, {opacity: 1, filter: 'blur(0px)'}], {duration: 500, easing: 'ease-out'}); });
      if (s._afterSteps) s._afterSteps();  // y entra el jefe de la sala
    }, 1400);
    return true;
  };
  s._hint = () => k < evs.length ? `Hook: momento ${k + 1} de 5 (${evs[k].querySelector('.strong').textContent})` : null;
};
// ---------- Minijuego de dos opciones (data-game="rs"): regla-o-skill contra Oculus y workflow-o-loop contra Péndulo; las opciones salen de data-opts ----------
// acertar golpea al subjefe, fallar te cuesta un golpe
let rs = null;
const rsPlay = s => {
  gameButtons(s, rsReset, rsSkip);
  const rows = [...s.querySelectorAll('tbody tr')];
  rs = {s, rows, i: 0, busy: true, done: false, h: s.querySelector(':scope > .hero'), m: s.querySelector(':scope > .mini')};
  rows.forEach(r => {
    const td = r.lastElementChild, tag = td.querySelector('.tagp');
    r.dataset.a = tag.classList.contains('k') ? 0 : 1; tag.hidden = true;
    td.querySelector('.rsb')?.remove(); r.classList.remove('cur', 'ok');
  });
  later(() => rsAsk(0), motion ? (s._t0 ?? 1500) : 0);
};
play['regla-o-skill'] = play['workflow-o-loop'] = rsPlay;
const rsOpts = s => (s.dataset.opts || 'Reglas|Skill').split('|');
// el minijuego cierra la sala: resolverlo deja al subjefe listo para el golpe final, que suelta la pieza
const rsFinal = s => s.dataset.gana && s.querySelector(':scope > .mini');
function rsAsk(i) {
  const {rows} = rs;
  rs.i = i; rs.busy = false;
  rows.forEach((r, k) => r.classList.toggle('cur', k === i));
  const td = rows[i].lastElementChild;
  const [o0, o1] = rsOpts(rs.s);
  td.insertAdjacentHTML('beforeend', `<span class="rsb" role="group" aria-label="¿${o0} o ${o1}?"><button type="button" class="opt" data-n="0">1 · ${o0}</button><button type="button" class="opt" data-n="1">2 · ${o1}</button></span>`);
  td.querySelectorAll('.rsb .opt').forEach(b => b.addEventListener('click', () => rsChoose(+b.dataset.n)));
  if (motion) run(td.querySelector('.rsb'), [{opacity: 0, translate: T(0, 8)}, {opacity: 1, translate: T(0)}], {duration: 260, easing: 'ease-out'});
}
// el subjefe lanza su proyectil (la runa de Oculus) y esta vez alcanza al personaje
const HURT = {2: ['rune', ['runa1', 'runa2'], FOOT - 66], 6: ['sweep', ['barrido'], FOOT - 64]};  // Oculus lanza su runa; Péndulo barre el piso
const hurt = (s, h, m, t) => {
  const [cls, frames, y] = HURT[+s.dataset.mini] || HURT[2];
  later(() => mpose(m, 1), t);
  shot(s, cls, frames, [[MX - 10, y], [HX + 20, y]], 650, t + 100);
  const tc = t + 750;
  later(() => { shake(s); sparkle(s, {left: HX - 60 + 'px', top: FOOT - 160 + 'px', width: '120px', height: '120px'}); }, tc);
  seq(h, ACT.dano, [1, 2, 3, 4, 5, 6, 7, 0], 80, tc);
  later(() => { mpose(m, 0); look(h, 'right'); }, tc + 700);
  return tc + 720;
};
function rsChoose(n) {
  if (!rs || rs.busy || rs.done) return;
  const {s, rows, i, h, m} = rs, r = rows[i], td = r.lastElementChild, b = td.querySelector(`.rsb .opt[data-n="${n}"]`);
  if (!b || b.disabled) return;
  voted(n);
  if (n !== +r.dataset.a) {
    b.classList.add('bad'); b.disabled = true;
    if (motion) { rs.busy = true; later(() => { rs.busy = false; }, hurt(s, h, m, 0)); }
    return;
  }
  td.querySelector('.rsb').remove();
  const tag = td.querySelector('.tagp'), last = i === rows.length - 1;
  tag.hidden = false; r.classList.remove('cur'); r.classList.add('ok');
  rs.busy = true;
  if (!motion) { if (last) rsWin(); else rsAsk(i + 1); return; }
  run(tag, [{scale: 0.4}, {scale: 1.2, offset: 0.6}, {scale: 1}], {duration: 360, easing: 'ease-out'});
  later(() => mpose(m, 2), 0);
  // cada acierto es un golpe; si el minijuego cierra la sala, la barra se la quita el golpe final
  const hit = strum(s, h, m, 150, last && !rsFinal(s) ? m.querySelectorAll('.hpbar i')[+s.dataset.round] : null);
  later(() => { mpose(m, 0); if (last) rsWin(); else rsAsk(i + 1); }, hit + 450);
}
// reiniciar: Oculus recupera la barra de esta pantalla y vuelve el primer caso
function rsReset(s) {
  timers.forEach(clearTimeout); timers = [];
  const m = s.querySelector(':scope > .mini');
  if (m) { m.querySelectorAll('.hpbar i').forEach((b, k) => b.classList.toggle('gone', k < +s.dataset.round)); mpose(m, 0); [m, m.firstChild].forEach(e => { e.getAnimations().forEach(stop); e.style.opacity = 1; }); }
  s._pend = s._ready = false; s._finish = null; s.querySelectorAll('.fintip').forEach(e => e.remove());
  s._t0 = 300;
  rsPlay(s);
}
// omitir: se revelan las cinco respuestas y Oculus pierde la barra de esta pantalla
function rsSkip(s) {
  if (!rs || rs.s !== s || rs.done) return;
  timers.forEach(clearTimeout); timers = [];
  rs.rows.forEach(r => { const td = r.lastElementChild; td.querySelector('.rsb')?.remove(); td.querySelector('.tagp').hidden = false; r.classList.remove('cur'); r.classList.add('ok'); });
  const m = s.querySelector(':scope > .mini');
  if (m && !rsFinal(s)) { const bar = m.querySelectorAll('.hpbar i')[+s.dataset.round]; if (bar) bar.classList.add('gone'); mpose(m, 0); }
  rsWin();
}
function rsWin() {
  rs.done = true; rs.busy = false;
  const fm = rsFinal(rs.s);
  if (fm) { const row = +rs.s.dataset.mini; mpose(fm, VULN[row] ?? 2); armFinal(rs.s, rs.h, fm, row, fm.querySelector('.hpbar i'), motion ? 300 : 0); }
  const lv = rs.s.querySelector('.hud .lv');
  lv.textContent = lv.dataset.t ??= lv.textContent;
  lv.textContent = '¡Clasificaste los cinco casos!'; lv.classList.add('flash');
  later(() => { lv.textContent = lv.dataset.t; lv.classList.remove('flash'); }, 2800);
}
// ---------- Minijuego (casos): opción múltiple, un caso a la vez; acertar lanza el rayo a la tarjeta, fallar te cuesta un golpe ----------
let mc = null;
// botones para reiniciar u omitir un minijuego (ensayos, o si no hay tiempo)
const gameButtons = (s, reset, skip) => {
  if (s.querySelector('.gamectl')) return;
  s.insertAdjacentHTML('beforeend', '<div class="gamectl"><button type="button" class="btn ghost sm" data-g="reset">Reiniciar</button><button type="button" class="btn ghost sm" data-g="skip">Omitir</button></div>');
  s.querySelector('[data-g="reset"]').addEventListener('click', () => reset(s));
  s.querySelector('[data-g="skip"]').addEventListener('click', () => skip(s));
};
play.casos = s => {
  gameButtons(s, mcReset, mcSkip);
  const cards = [...s.querySelectorAll('.caso')];
  mc = {s, cards, i: 0, busy: true, done: false, h: s.querySelector(':scope > .hero'), m: s.querySelector(':scope > .mini')};
  cards.forEach(c => {
    const res = c.querySelector('.res');
    console.assert(c.dataset.o.split('|').includes(res.querySelector('.tagp').textContent), 'casos: la respuesta no está entre las opciones', c.dataset.p);
    res.hidden = true; c.querySelector('.mcb')?.remove(); c.classList.remove('lit', 'ok');
  });
  s.querySelectorAll('.kdot').forEach(d => d.remove());
  // ya entregadas (portal_abierto): no hay segunda entrega; el juego queda resuelto
  if (portalAbierto) {
    cards.forEach(c => { c.querySelector('.res').hidden = false; c.classList.add('ok'); });
    const hud = s.querySelector('.hud');
    hud.querySelectorAll('.slot').forEach(sl => sl.classList.remove('got')); hud.querySelector('.inv .n').textContent = '0/8';
    for (let i = 0; i < 8; i++) kdot(s, i);
    mc.done = true; mc.busy = false;
    const np = s.querySelector(':scope > .npc'); if (np) kpose(np, 9);
    say(s, 'Ya tengo las ocho reliquias. El camino está trazado.', motion ? 1200 : 0);
    return;
  }
  // inventario al entrar: todas las piezas que trae el personaje
  const hud = s.querySelector('.hud'), have = +s.dataset.have;
  hud.querySelectorAll('.slot').forEach((sl, k) => sl.classList.toggle('got', k < have));
  hud.querySelector('.inv .n').textContent = have + '/8';
  later(() => mcAsk(0), motion ? (s._t0 ?? 1300) : 0);
};
function mcAsk(i) {
  const c = mc.cards[i];
  mc.i = i; mc.busy = false;
  mc.cards.forEach((x, k) => x.classList.toggle('lit', k === i));
  c.insertAdjacentHTML('beforeend', `<div class="mcb" role="group" aria-label="¿Qué pieza usarías?">${c.dataset.o.split('|').map((o, n) => `<button type="button" class="opt" data-n="${n}">${n + 1} · ${o}</button>`).join('')}</div>`);
  c.querySelectorAll('.mcb .opt').forEach(b => b.addEventListener('click', () => mcChoose(+b.dataset.n)));
  if (motion) run(c, [{scale: 1}, {scale: 1.03}, {scale: 1}], {duration: 300, easing: 'ease-out'});
}
function mcChoose(n) {
  if (!mc || mc.busy || mc.done) return;
  const {s, cards, i, h, m} = mc, c = cards[i], res = c.querySelector('.res'), b = c.querySelector(`.mcb .opt[data-n="${n}"]`);
  if (!b || b.disabled) return;
  voted(n);
  if (c.dataset.o.split('|')[n] !== res.querySelector('.tagp').textContent) {
    b.classList.add('bad'); b.disabled = true;
    if (motion && h) {
      mc.busy = true;
      run(c, [{translate: T(0)}, {translate: T(-8)}, {translate: T(8)}, {translate: T(-4)}, {translate: T(0)}], {duration: 300});
      if (m) later(() => { mc.busy = false; }, hurt(s, h, m, 0));
      else { seq(h, ACT.dano, [1, 2, 3, 4, 5, 6, 7, 0], 80, 0); later(() => { look(h, 'right'); mc.busy = false; }, 700); }
    }
    return;
  }
  c.querySelector('.mcb').remove(); res.hidden = false; c.classList.add('ok');
  const last = i === cards.length - 1;
  mc.busy = true;
  if (!m && !motion) { const hud = s.querySelector('.hud'); hud.querySelectorAll('.slot')[+c.dataset.p].classList.remove('got'); hud.querySelector('.inv .n').textContent = hud.querySelectorAll('.slot.got').length + '/8'; }
  if (!motion || !h) { if (last) mcWin(); else mcAsk(i + 1); return; }
  run(res.querySelector('.tagp'), [{scale: 0.4}, {scale: 1.2, offset: 0.6}, {scale: 1}], {duration: 360, easing: 'ease-out'});
  // con subjefe, cada acierto lo golpea y el último le quita la barra de esta pantalla
  if (m) {
    later(() => mpose(m, 2), 0);
    const hit = strum(s, h, m, 150, last ? m.querySelectorAll('.hpbar i')[+s.dataset.round] : null);
    later(() => sparkle(s, {left: c.offsetLeft + c.offsetWidth / 2 - 75 + 'px', top: c.offsetTop + 10 + 'px', width: '150px', height: '150px'}), 200);
    later(() => { mpose(m, 0); if (last) mcWin(); else mcAsk(i + 1); }, hit + 450);
    return;
  }
  // con Konrad: la pieza sale del inventario y vuela a su mapa; él mide el camino con el compás
  const k = +c.dataset.p, hud = s.querySelector('.hud'), slot = hud.querySelectorAll('.slot')[k], n_ = hud.querySelector('.inv .n'), lv = hud.querySelector('.lv'), np = s.querySelector(':scope > .npc');
  lv.textContent = lv.dataset.t ??= lv.textContent;
  give(s, slot, k, () => {
    const left = hud.querySelectorAll('.slot.got').length;
    n_.textContent = left + '/8';
    kdot(s, 8 - left - 1);
    if (!last) say(s, left === 1 ? 'Me falta una.' : `Me faltan ${['', '', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete'][left]}.`);  // en palabras: el diálogo no lleva dígitos
    lv.textContent = `Konrad recibe ${REWARD[k]}`; lv.classList.add('flash');
    entregadas.add(k);
    if (np) { kpose(np, 7); later(() => kpose(np, last ? 9 : 2), 700); }
    later(() => { lv.textContent = lv.dataset.t; lv.classList.remove('flash'); if (last) mcWin(); else mcAsk(i + 1); }, 900);
  });
}
// reiniciar: se olvida la entrega (y el portal), vuelven las ocho reliquias al inventario y el juego empieza de nuevo
function mcReset(s) {
  timers.forEach(clearTimeout); timers = [];
  document.querySelectorAll('.item.fly').forEach(e => e.remove());
  entregadas.clear(); portalAbierto = false; portalVisto = false;
  const np = s.querySelector(':scope > .npc'), b = s.querySelector(':scope > .bub');
  if (np) kpose(np, 2);
  if (b) { b.style.opacity = 0; b.textContent = ''; }
  play.casos(s);
  say(s, KSAY.casos, motion ? 300 : 0);
}
// omitir: Konrad recibe de una vez las reliquias que faltaban y el juego queda resuelto
function mcSkip(s) {
  if (!mc || mc.s !== s || mc.done) return;
  timers.forEach(clearTimeout); timers = [];
  document.querySelectorAll('.item.fly').forEach(e => e.remove());
  mc.cards.forEach(c => { c.querySelector('.mcb')?.remove(); c.querySelector('.res').hidden = false; c.classList.add('ok'); entregadas.add(+c.dataset.p); });
  const hud = s.querySelector('.hud');
  hud.querySelectorAll('.slot').forEach(sl => sl.classList.remove('got')); hud.querySelector('.inv .n').textContent = '0/8';
  s.querySelectorAll('.kdot').forEach(d => d.remove());
  for (let i = 0; i < 8; i++) kdot(s, i);
  mcWin();
}
function mcWin() {
  mc.done = true; mc.busy = false;
  mc.cards.forEach(x => x.classList.remove('lit'));
  const lv = mc.s.querySelector('.hud .lv');
  lv.textContent = lv.dataset.t ??= lv.textContent;
  lv.textContent = '¡El mapa está completo: NoName!'; lv.classList.add('flash');
  const np = mc.s.querySelector(':scope > .npc');
  portalAbierto = entregadas.size === 8;  // ocho reliquias distintas
  if (np) { kpose(np, 9); say(mc.s, '¡Las ocho reliquias! En el inventario trazo el camino.'); if (motion) sparkle(mc.s, {left: 1580 + 'px', top: FOOT - 180 + 'px', width: '170px', height: '170px'}); }
  later(() => { lv.textContent = lv.dataset.t; lv.classList.remove('flash'); }, 2800);
}
// ---------- Konrad, el cartógrafo de El mapa: no pelea, ayuda; recibe las piezas y abre el portal al Centinela ----------
// poses de konrad.png: 0 con el pergamino, 1 señala, 2 sostiene el mapa, 3 mide con el compás, 4 el mapa brilla, 5 abre el portal
const kpose = (np, c) => np.style.setProperty('--c', c);
const KSAY = {mapa: 'Ocho guardianes, ocho piezas. Tráemelas y dibujaré el único camino que falta en este mapa.', casos: 'Por cada respuesta correcta, entrégame una pieza.', noname: 'NoName es mi hechizo. Así se ve por dentro.'};
// portal_abierto: se abre una sola vez, con las ocho piezas entregadas, y queda abierto si Camper vuelve
let portalAbierto = false, portalVisto = false;
const entregadas = new Set();
// poses de konrad.png: 0-5 primera hoja; 6 estudia el mapa, 7 libera energía, 8 sostiene la estrella, 9 levanta los brazos, 10 apunta, 11 toca el suelo
const KPOSE = {mapa: 6, casos: 2, noname: 8, demo: 0, inventario: 9};
const GUARD = [[1, 'Nexum'], [2, 'Brasa'], [3, 'Voltaria'], [4, 'Oculus'], [5, 'el Cerrojero'], [6, 'Anzuelo'], [7, 'Vespa'], [8, 'Péndulo']];
const say = (s, txt, t = 0) => {
  const b = s.querySelector(':scope > .bub');
  if (!b) return;
  later(() => { b.style.opacity = 1; type(b, txt, 0, 18); if (motion) run(b, [{opacity: 0, translate: T(0, 10)}, {opacity: 1, translate: T(0)}], {duration: 260, easing: 'ease-out'}); }, t);
};
function konrad(s, t) {
  const np = s.querySelector(':scope > .npc'), b = s.querySelector(':scope > .bub'), po = s.querySelector(':scope > .portal');
  if (!np) return;
  kpose(np, KPOSE[s.id] ?? 0); b.style.opacity = 0; b.textContent = '';
  np.style.opacity = 1;
  if (po) { po.getAnimations().forEach(stop); po.style.opacity = 0; s._portal = false; s._ritual = false; s._ritualReady = false; const r = s.querySelector(':scope > .ritual'); r.style.display = 'none'; r.querySelector('img').removeAttribute('src'); }
  if (motion && s.id === 'mapa') {  // llega con un destello
    np.style.opacity = 0;
    later(() => { np.style.opacity = 1; run(np, [{opacity: 0, scale: 0.8}, {opacity: 1, scale: 1}], {duration: 360, easing: 'ease-out'}); sparkle(s, {left: 1560 + 'px', top: FOOT - 200 + 'px', width: '170px', height: '170px'}); }, t + 200);
  }
  if (KSAY[s.id]) say(s, KSAY[s.id], motion ? t + 700 : 0);
  if (po && portalAbierto && portalVisto) openPortal(s);  // ya abierto: el portal en bucle, sin repetir el ritual
  else if (po && portalAbierto) { kpose(np, 8); s._ritualReady = true; say(s, 'Años para inventar el hechizo y todavía no se me ocurre un nombre mejor. ¡NoName!', motion ? t + 700 : 0); }  // el ritual espera a la flecha
  else if (po) {  // falta alguna: nombra la reliquia, su guardián y su puerta
    const k = [0, 1, 2, 3, 4, 5, 6, 7].find(i => !entregadas.has(i)), [door, who] = GUARD[k];
    kpose(np, 6); say(s, `Me falta ${REWARD[k]}, de la puerta ${door}: la de ${who}. Vuelve a «¿Qué pieza usarías?».`, motion ? t + 700 : 0);
  }
}
// la pieza sale de su hueco del inventario y vuela al mapa de Konrad
function give(s, slot, k, done) {
  const it = document.createElement('div');
  it.className = 'item fly'; it.innerHTML = px(PIECES[k][0]); s.append(it);
  const x0 = slot.offsetLeft + slot.offsetParent.offsetLeft - 10, y0 = slot.offsetTop + slot.offsetParent.offsetTop - 10, x1 = 1600, y1 = FOOT - 120;
  Object.assign(it.style, {left: '0px', top: '0px', opacity: 1});
  slot.classList.remove('got'); run(slot, [{scale: 1.5}, {scale: 1}], {duration: 300, easing: 'ease-out'});
  run(it, [{translate: T(x0, y0), scale: 0.5}, {translate: T((x0 + x1) / 2, y0 + 120), scale: 1, offset: 0.4}, {translate: T(x1, y1), scale: 0.7}], {duration: 900, easing: 'ease-in-out'});
  later(() => { it.remove(); sparkle(s, {left: x1 - 30 + 'px', top: y1 - 40 + 'px', width: '120px', height: '120px'}); done(); }, 900);
}
// destellos del camino: uno por pieza entregada, según el estado del juego (no van fijos en el dibujo)
const KDOT = [[18, 47], [19, 42], [23, 37], [28, 35], [33, 34], [38, 36], [43, 38], [48, 41]];
function kdot(s, i) {
  const [x, y] = KDOT[i], d = document.createElement('i');
  d.className = 'kdot'; Object.assign(d.style, {left: 1530 + x * 2 + 'px', top: FOOT - 168 + y * 2 + 'px'}); s.append(d);
  if (motion) run(d, [{scale: 0}, {scale: 1.8, offset: 0.6}, {scale: 1}], {duration: 360, easing: 'ease-out'});
}
// el portal: Konrad lo abre con las ocho piezas en el mapa
// el ritual de NoName (Konrad-NoName-v4.gif, 480x270 a 4x, 350 cuadros): se ve una vez; al terminar o saltarlo, queda portal_abierto
function ritual(s) {
  const r = s.querySelector(':scope > .ritual');
  s._ritualReady = false;
  if (!r || portalVisto) return openPortal(s);
  if (!motion) return openPortal(s);
  s._ritual = true;
  r.querySelector('img').src = 'img/noname.gif?' + Date.now();  // empieza en el primer cuadro
  if (cur && cur.name === 'mapa') { cur.a.currentTime = VERTIGO; if (!muted) fadeTo(cur.a, Math.min(1, lv(cur.a) * 1.5), 300); }
  r.style.display = 'block'; run(r, [{opacity: 0}, {opacity: 1}], {duration: 300});
  r.onclick = () => endRitual(s);
  later(() => endRitual(s), 17500);  // el ritual v4 dura 17,5 s
}
function endRitual(s) {
  const r = s.querySelector(':scope > .ritual');
  if (!s._ritual) return;
  s._ritual = false;
  if (cur && cur.name === 'mapa' && !muted) fadeTo(cur.a, lv(cur.a), 1500);
  run(r, [{opacity: 1}, {opacity: 0}], {duration: 400});
  later(() => { r.style.display = 'none'; r.querySelector('img').removeAttribute('src'); }, 400);
  openPortal(s);
}
// el portal de NoName en bucle (80 cuadros, 20 fps)
function openPortal(s) {
  const po = s.querySelector(':scope > .portal'), np = s.querySelector(':scope > .npc');
  if (!po) return;
  kpose(np, 10); s._portal = true;
  po.style.opacity = 1;
  const again = portalVisto;
  portalVisto = true;
  if (motion && !again) run(po, [{opacity: 0, scale: 0.6}, {opacity: 1, scale: 1}], {duration: 500, easing: 'ease-out'});
  say(s, again ? 'El portal sigue abierto. El Centinela te espera.' : 'El portal está abierto. Crúzalo cuando quieras: el Centinela te espera.', motion ? 300 : 0);
}
// ---------- Señuelo: la portada clásica; al avanzar falla, se deshace en píxeles y entra el juego ----------
play.bait = s => {
  if (!motion) return;
  s.querySelectorAll('.b-pz div').forEach((d, i) => run(d, [{opacity: 0, translate: T(0, 40)}, {opacity: 1, translate: T(0)}], {duration: 520, delay: 300 + i * 170, easing: 'cubic-bezier(.33,1,.68,1)'}));
  s.querySelectorAll('.b-pzl p').forEach((p, i) => run(p, [{opacity: 0}, {opacity: 1}], {duration: 400, delay: 1800 + i * 200}));
};
const pix = document.createElement('div');
pix.id = 'pix'; pix.setAttribute('aria-hidden', 'true');
pix.innerHTML = '<i></i>'.repeat(32 * 18);
document.body.append(pix);
// la transición dura exactamente lo que el efecto (musica/glitch.ogg, 4 s): golpe fuerte hasta 2,4 s y caída hasta 4 s
const GLITCH_MS = 4000;
function baitOut(s) {
  busy = true; timers.forEach(clearTimeout); timers = [];
  const tiles = [...pix.children].map(t => [Math.random(), t]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const PAL = ['#16181d', '#ff6b2c', '#2b2e36', '#f6f3ec', '#bcb6a9'];
  // 1. falla la señal mientras suena el golpe: temblor, colores corridos
  s.classList.add('glitch');
  if (!muted && !quiet) { sfx.currentTime = 0; sfx.volume = Math.min(1, level * 2); sfx.play().catch(() => {}); }
  holdUntil = performance.now() + GLITCH_MS;  // la música de la portada entra cuando termina el efecto
  // 2. de 0,7 a 2,3 s la pantalla se deshace en píxeles de la paleta clásica que se apagan al negro del castillo
  pix.style.display = 'grid';
  tiles.forEach((t, i) => {
    const d = 700 + i / tiles.length * 1600;
    setTimeout(() => { t.style.background = PAL[i % PAL.length]; t.style.opacity = 1; }, d);
    setTimeout(() => { t.style.background = '#0b0915'; }, d + 160);
  });
  // 3. a los 2,45 s, cuando acaba el golpe, detrás ya está la portada del castillo; durante la caída los píxeles se van
  setTimeout(() => { s.classList.remove('glitch'); Reveal.next(); }, 2450);
  tiles.forEach((t, i) => setTimeout(() => { t.style.opacity = 0; }, 2650 + i / tiles.length * 1250));
  setTimeout(() => { pix.style.display = 'none'; busy = false; }, GLITCH_MS);
}
// ---------- Música: una canción 8-bit por sala, con fundido al cambiar de sala; M la silencia ----------
// [archivo en musica/, segundo en que empieza la primera vez]
const MUSIC = {inicio: ['inicio', 0], 1: ['harness', 0], 2: ['herramientas', 0], 3: ['mcp', 0], 4: ['skills', 0], 5: ['permisos', 0], 6: ['hooks', 0], 7: ['subagentes', 0], 8: ['loops', 0], 9: ['mapa', 0], jefe: ['centinela', 38], final: ['final', 0], riff: ['riff', 0]};
const VERTIGO = 284.5;  // Five Magics: la parte vertiginosa empieza en 4:44,5 y suena con el ritual de NoName
// volumen de la música: bajo para poder presentar encima; + y - lo cambian (máximo 50 %) y se recuerda en este navegador
const VMAX = 0.5;
// cada canción llega a -20 LUFS (medido con ffmpeg ebur128, 21 dic): así un mismo volumen sirve en todas las salas
// la del principio queda 1 dB por encima (Andrés: «un poco más fuerte», mientras no hablas tanto)
const GAIN = {inicio: 1.51, harness: 0.72, herramientas: 0.79, mcp: 0.90, skills: 1.02, permisos: 0.94, hooks: 0.79, subagentes: 0.83, loops: 1.02, mapa: 0.92, centinela: 1.12, final: 1.05, riff: 0.25};
const lv = a => Math.min(1, level * (GAIN[a._name] ?? 1));
// localStorage puede fallar (marcos aislados, algunos file://): nunca debe romper el deck
// 5 % por defecto (Andrés); la clave nueva deja atrás el volumen que quedó guardado antes
const VKEYV = 's3-volumen-5';
const volLoad = () => { try { return localStorage.getItem(VKEYV); } catch (e) { return null; } };
let level = Math.min(VMAX, Math.max(0, +(volLoad() ?? 0.05)));
// en la vista del presentador el deck se carga otra vez dentro de marcos: ahí no suena
const quiet = /receiver/.test(location.search) || window.self !== window.top;
const tracks = {}, fades = new Map();
let cur = null, muted = false, holdUntil = 0;
// efecto del glitch del señuelo: los primeros 4 s de Raining Blood (musica/glitch.ogg)
const sfx = Object.assign(new Audio('musica/glitch.ogg'), {preload: 'auto'});
// una canción que empieza en un segundo distinto de 0 (el Centinela, desde 0:38) también vuelve a ese segundo al repetirse
const LOOP_FROM = Object.fromEntries(Object.values(MUSIC).filter(([, t]) => t > 0));
const track = name => tracks[name] ??= (() => {
  const a = Object.assign(new Audio(`musica/${name}.ogg`), {loop: !LOOP_FROM[name], preload: 'auto', _name: name});
  if (LOOP_FROM[name]) a.addEventListener('ended', () => { a.currentTime = LOOP_FROM[name]; if (cur && cur.a === a && !muted) a.play().catch(() => {}); });
  return a;
})();
const fadeTo = (a, v, ms, done) => {
  clearInterval(fades.get(a));
  const v0 = a.volume, t0 = performance.now();
  fades.set(a, setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = v0 + (v - v0) * k; if (k >= 1) { clearInterval(fades.get(a)); if (done) done(); } }, 30));
};
const start = (a, v) => {
  v ??= lv(a);
  const wait = holdUntil - performance.now();  // mientras suena el efecto del glitch, la canción espera
  if (wait > 0) { setTimeout(() => { if (cur && cur.a === a) start(a, v); }, wait); return; }
  if (!muted && !quiet) a.play().then(() => fadeTo(a, v, a._name === 'riff' ? 60 : 900)).catch(() => {});  // el riff entra de golpe
};
function music(s) {
  const key = s.dataset.music, name = key && MUSIC[key][0];
  if (cur && cur.name === name) { if (cur.a.paused) start(cur.a); return; }  // misma sala: la canción sigue
  if (cur) { const a = cur.a; fadeTo(a, 0, 700, () => a.pause()); if (cur.name === 'riff') holdUntil = 0; }
  cur = null;
  if (!name) return;
  const a = track(name);
  if (!a._seen || name === 'riff') { a.currentTime = MUSIC[key][1]; a._seen = true; }  // la primera vez, desde su segundo; al volver, donde iba (el riff, desde el principio)
  if (name === 'riff' && motion) holdUntil = performance.now() + RIFF_MS;  // suena cuando Camper llega al centro
  a.volume = 0; cur = {name, a};
  start(a);
}
// el navegador no deja sonar nada hasta la primera tecla o clic: si estaba bloqueada, arranca ahí
const unlock = () => { if (cur && cur.a.paused && !muted) start(cur.a); };
document.addEventListener('keydown', unlock); document.addEventListener('click', unlock);
const mus = document.createElement('div'); mus.id = 'mus'; mus.setAttribute('aria-live', 'polite'); document.body.append(mus);
const toast = txt => { mus.textContent = txt; mus.classList.remove('on'); void mus.offsetWidth; mus.classList.add('on'); };
function toggleMusic() {
  muted = !muted;
  if (cur) { if (muted) { const a = cur.a; fadeTo(a, 0, 400, () => a.pause()); } else start(cur.a); }
  volUI();
  toast(muted ? 'Música: apagada (M)' : 'Música: encendida (M)');
}
// control de volumen: abajo a la izquierda, aparece al mover el mouse y se esconde solo
const vol = document.createElement('div'); vol.id = 'vol';
vol.innerHTML = '<button type="button" class="vm" aria-label="Silenciar o activar la música">♪</button><input type="range" min="0" max="50" step="5" aria-label="Volumen de la música"><span class="vp"></span>';
document.body.append(vol);
const volUI = () => { vol.querySelector('input').value = Math.round(level * 100); vol.querySelector('.vp').textContent = muted ? 'silencio' : Math.round(level * 100) + ' %'; vol.classList.toggle('muted', muted); };
function setLevel(x) {
  level = Math.round(Math.min(VMAX, Math.max(0, x)) * 100) / 100;
  try { localStorage.setItem(VKEYV, level); } catch (e) { /* no se guarda */ }
  if (cur && !muted) { clearInterval(fades.get(cur.a)); cur.a.volume = lv(cur.a); }
  volUI();
}
let volHide = 0;
const showVol = () => { vol.classList.add('show'); clearTimeout(volHide); volHide = setTimeout(() => { if (!vol.matches(':hover')) vol.classList.remove('show'); }, 2500); };
document.addEventListener('mousemove', showVol);
vol.querySelector('input').addEventListener('input', e => { setLevel(e.target.value / 100); if (muted) toggleMusic(); });
vol.querySelector('.vm').addEventListener('click', toggleMusic);
const louder = d => () => { setLevel(level + d); if (muted && d > 0) toggleMusic(); toast(`Volumen: ${Math.round(level * 100)} %`); showVol(); };
volUI();
const SPECIAL = ['cover', 'viaje', 'loop', 'preguntas', 'jefe'];
function show(s, wiped) {
  if (!s) return;
  timers.forEach(clearTimeout); timers = [];
  loops.forEach(a => a.cancel()); loops = [];
  // corta los movimientos que quedaron andando en otras pantallas (no las animaciones de CSS como antorchas o el caminar)
  document.getAnimations().forEach(a => { if (!(a instanceof CSSAnimation)) a.cancel(); });
  document.querySelectorAll('.item.fly,.orb,.bolt,.mfx,.fintip').forEach(e => e.remove());
  if (wiped) coverOut();
  const c = s.querySelector('.lvb .c');
  if (motion && c) loops.push(c.animate([{opacity: 0}, {opacity: 1}], {duration: 200, iterations: 4, delay: 400, easing: 'steps(1, end)'}));
  music(s);
  if (s.classList.contains('hallway')) hallway(s);
  else if (SPECIAL.includes(s.id)) play[s.id](s);
  else { content(s); if (play[s.id]) play[s.id](s); }
}
// Avanzar o retroceder: si hay personaje, sale (caminando o por la puerta), las franjas tapan y cambia la pantalla
let busy = false;
function go(dir) {
  if (busy) return;
  const s = Reveal.getCurrentSlide(), h = s && s.querySelector('.hero');
  const nav = () => dir > 0 ? Reveal.next() : Reveal.prev();
  if (VKEY && dir > 0 && s && vpop.parentNode === s) { vtuck(s); return; }  // primero recoge el aviso del QR
  if (VKEY && dir > 0 && vcur && vcur.s === s) { vclose(); return; }
  if (s && dir > 0 && s._step && s._step()) return;  // pantallas paso a paso (el viaje, el hook)
  if (s && s._pend && dir > 0) { if (s._finish) s._finish(); return; }
  if (s && s.id === 'bait' && dir > 0) { if (motion) baitOut(s); else nav(); return; }
  // en la sala del jefe, avanzar = responder la pregunta y golpear
  if (s && s.id === 'jefe' && dir > 0 && fight && !fight.done) { const o = s.querySelector('.opts'); if (o && !fight.busy) run(o, [{scale: 1.02}, {scale: 1}], {duration: 260}); return; }
  if (s && s.id === 'casos' && dir > 0 && mc && mc.s === s && !mc.done) { const o = s.querySelector('.mcb'); if (o && !mc.busy) run(o, [{scale: 1.06}, {scale: 1}], {duration: 260}); return; }
  if (s && s.dataset.game === 'rs' && dir > 0 && rs && rs.s === s && !rs.done) { const o = s.querySelector('.rsb'); if (o && !rs.busy) run(o, [{scale: 1.06}, {scale: 1}], {duration: 260}); return; }
  if (s && s.id === 'inventario' && dir > 0 && s._ritual) { endRitual(s); return; }
  if (s && s.id === 'inventario' && dir > 0 && s._ritualReady) { timers.forEach(clearTimeout); timers = []; ritual(s); return; }  // la flecha invoca NoName
  if (s && s.id === 'inventario' && dir > 0 && s._portal && motion && h) {
    busy = true; timers.forEach(clearTimeout); timers = [];
    const dx = 886 - HX;  // centro del portal (left 790 + 96)
    pose(h, ROW.right, 0); h.firstChild.classList.add('walk');
    run(h, [{translate: T(h._x || 0)}, {translate: T(dx)}], {duration: 1100, easing: 'linear'});
    setTimeout(() => { run(h, [{opacity: 1, scale: 1}, {opacity: 0, scale: 0.5}], {duration: 320, easing: 'ease-in'}); sparkle(s, {left: 806 + 'px', top: FOOT - 200 + 'px', width: '160px', height: '160px'}); }, 1000);
    setTimeout(coverIn, 1350);
    setTimeout(() => { busy = false; nav(); }, 1350 + 300 + 11 * 16 + 40);
    return;
  }
  const frag = Reveal.availableFragments();
  if (!motion || !h || (dir > 0 ? frag.next || Reveal.isLastSlide() : frag.prev || Reveal.isFirstSlide())) return nav();
  busy = true;
  timers.forEach(clearTimeout); timers = [];
  h.firstChild.classList.remove('riff');  // deja la guitarra para salir caminando
  if (dir > 0 && s.classList.contains('hallway')) exitDoor(h); else walk(h, h._x || 0, (h._x || 0) + dir * 1600, false);
  setTimeout(coverIn, 420);
  setTimeout(() => { busy = false; nav(); }, 420 + 300 + 11 * 16 + 40);
}

document.querySelectorAll('[data-play]').forEach(b => b.addEventListener('click', () => {
  timers.forEach(clearTimeout); timers = [];
  const s = b.closest('section');
  if (play[s.id]) play[s.id](s);
}));

// ---------- Votaciones por QR (carpeta votos/, en Vercel): la sala vota en el celular y gana la opción con más votos ----------
// Se activan al abrir la presentación con ?votos=<clave>. Sin clave o sin internet, los juegos siguen con el teclado: 1, 2 y 3.
const VOTOS_URL = 'https://s3-votos.vercel.app';  // donde votan los celulares (proyecto s3-votos, equipo Test de Vercel): el QR apunta aquí
const vq = new URLSearchParams(location.search), VKEY = !quiet && vq.get('votos'), VAPI = vq.get('vurl') || VOTOS_URL;
let vcur = null, vlast = null, vres = {votes: {}, total: 0}, vbusy = false, vhold = 0, vhide = false;
// el aviso para votar sale como un diálogo del juego: Camper pide ayuda con el QR, aparece con un estallido pixelado,
// se queda 12 s y se recoge en la barra de arriba, donde queda un indicador pequeño con los votos
const VSPOT = {'regla-o-skill': 826, 'workflow-o-loop': 826, casos: 650, jefe: 210};  // a qué altura sale en cada juego (px de la diapositiva)
const VURL = VAPI.replace(/^https?:\/\//, '');
// cada vez que se abre la presentación, las votaciones empiezan de cero (los votos de un ensayo no se mezclan)
const VSES = Date.now().toString(36).slice(-6);
// el QR en mayúsculas usa el modo alfanumérico: menos cuadros, más grandes y fáciles de leer de lejos
const qrCanvas = () => {
  const cv = document.createElement('canvas');
  if (!window.qrcode) return cv;
  const q = qrcode(0, 'M'); q.addData(VAPI.toUpperCase(), 'Alphanumeric'); q.make();
  const n = q.getModuleCount(), g = cv.getContext('2d');
  cv.width = cv.height = n + 4; g.fillStyle = '#f1e9d6'; g.fillRect(0, 0, n + 4, n + 4); g.fillStyle = '#16121f';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect(c + 2, r + 2, 1, 1);
  return cv;
};
const vpop = document.createElement('div');
vpop.id = 'vpop'; vpop.className = 'box'; vpop.setAttribute('role', 'dialog'); vpop.setAttribute('aria-label', 'Vota desde tu celular en ' + VURL);
vpop.innerHTML = '<div class="por"><span class="face"></span><span class="kface"></span></div><div class="vt"><p class="who"></p><p class="vq"></p><p class="vu"></p><p class="vh">Gana la opción con más votos</p></div>';
// cada sala con su diseño: la biblioteca de Oculus, la sala del mapa (habla Konrad) y la cámara del Centinela
const VROOM = {
  'regla-o-skill': ['lib', 'Camper', '¡Ayúdame a vencer a Oculus! Escanea y vota: ¿reglas o skill?'],
  'workflow-o-loop': ['clock', 'Camper', '¡Ayúdame a frenar a Péndulo! Escanea y vota: ¿workflow o loop?'],
  casos: ['map', 'Konrad', 'Por cada caso necesito una pieza. Escanea y vota cuál uso.'],
  jefe: ['lair', 'Camper', '¡El Centinela pregunta! Escanea y vota la respuesta.']
};
let vroom = null;
vpop.querySelector('.vu').textContent = VURL;
vpop.append(qrCanvas());
const vchip = document.createElement('div');
vchip.id = 'vchip'; vchip.innerHTML = '<span class="vu"></span><b class="vc" aria-live="polite"></b>';
vchip.querySelector('.vu').textContent = VURL;
vchip.prepend(qrCanvas());
let vpopFor = null, vpopT = 0;
// en qué juego estamos, mientras no haya terminado
const vgame = () => { const s = Reveal.getCurrentSlide(); if (!s || VSPOT[s.id] == null) return null; const g = s.id === 'jefe' ? fight : s.id === 'casos' ? mc : rs; return g && g.s === s && !g.done ? s : null; };
const chipOn = s => { if (vchip.parentNode === s) return; vtheme(s); s.append(vchip); if (motion) run(vchip, [{scale: 1.5}, {scale: 1}], {duration: 320, easing: 'steps(4, end)'}); };
const vtheme = s => { const [room, who, txt] = VROOM[s.id]; vpop.className = 'box r-' + room + (who === 'Konrad' ? ' k' : ''); vchip.className = 'r-' + room; vpop.querySelector('.who').textContent = who; vpop.querySelector('.vq').textContent = txt; };
function vshow(s) {
  clearTimeout(vpopT); vchip.remove(); vtheme(s);
  Object.assign(vpop.style, {top: VSPOT[s.id] + 'px', translate: '', scale: '', opacity: ''});
  s.append(vpop);
  if (motion) {
    const room = VROOM[s.id][0], st = {duration: 460, easing: 'steps(7, end)'};
    if (room === 'map') run(vpop, [{scale: '1 0.04', opacity: 0.4}, {scale: '1 1', opacity: 1}], st);  // se despliega como un pergamino
    else if (room === 'lair') { run(vpop, [{translate: T(0, -90), opacity: 0}, {translate: T(0, 8), opacity: 1, offset: 0.75}, {translate: T(0), opacity: 1}], st); later(() => shake(s), 340); }  // cae con un golpe
    else run(vpop, [{scale: 0.1, opacity: 0}, {scale: 1.08, opacity: 1, offset: 0.7}, {scale: 1, opacity: 1}], st);  // aparece como un hechizo
    sparkle(s, {left: '1240px', top: VSPOT[s.id] - 30 + 'px', width: '170px', height: '170px'});
  }
  vpopT = setTimeout(() => vtuck(s), 12000);
}
// se recoge volando hacia el indicador de la barra de arriba
function vtuck(s) {
  clearTimeout(vpopT);
  if (vpop.parentNode !== s) return chipOn(s);
  const end = () => { vpop.remove(); if (vgame() === s) chipOn(s); };
  if (!motion) return end();
  run(vpop, [{translate: T(0), scale: 1, opacity: 1}, {translate: T(-280, 60 - VSPOT[s.id] - 100), scale: 0.1, opacity: 0.4}], {duration: 520, easing: 'steps(8, end)'}).finished.then(end).catch(() => {});
}
// la pregunta de un minijuego que está en pantalla y se puede votar; el id cambia si la sala falla y se vuelve a votar
function pollNow() {
  const s = Reveal.getCurrentSlide(), txt = b => b.textContent.replace(/^\d+\s*[.·]\s*/, '').trim();
  const mk = (game, i, label, q, btns, ok, pick) => ({s, label, q: q.trim(), ok, pick, btns, id: `${VSES}-${game}-${i}-${btns.filter(b => b.disabled).length}`, opts: btns.filter(b => !b.disabled).map(b => ({n: +b.dataset.n, t: txt(b)}))});
  if (!s) return null;
  if (s.id === 'jefe' && fight && fight.s === s && !fight.done && !fight.busy && fight.ok != null) return mk('jefe', fight.i, `El Centinela pregunta · ${fight.i + 1} de ${fight.qs.length}`, fight.qs[fight.i][0], [...s.querySelectorAll('.opts .opt')], fight.ok, choose);
  if (s.dataset.game === 'rs' && rs && rs.s === s && !rs.done && !rs.busy) { const r = rs.rows[rs.i]; return mk(s.id, rs.i, `${s.dataset.ask || '¿Reglas o skill?'} · ${rs.i + 1} de ${rs.rows.length}`, r.firstElementChild.textContent, [...r.querySelectorAll('.rsb .opt')], +r.dataset.a, rsChoose); }
  if (s.id === 'casos' && mc && mc.s === s && !mc.done && !mc.busy) { const c = mc.cards[mc.i]; return mk('casos', mc.i, `¿Qué pieza usarías? · ${mc.i + 1} de ${mc.cards.length}`, c.querySelector('.body').textContent, [...c.querySelectorAll('.mcb .opt')], c.dataset.o.split('|').indexOf(c.querySelector('.res .tagp').textContent), mcChoose); }
  return null;
}
// un aviso (empate, sin votos) se queda 4 s antes de volver al conteo
const vsay = (t, hold = 0) => { if (!hold && Date.now() < vhold) return; vhold = hold ? Date.now() + hold : vhold; vchip.querySelector('.vc').textContent = t; };
function vpublish() {
  const c = vcur;
  if (c) vroom = VROOM[c.s.id][0];
  fetch(VAPI + '/api/state', {method: 'POST', body: JSON.stringify({key: VKEY, room: vroom, id: c ? c.id : '', label: c && c.label, q: c && c.q, opts: c ? c.opts : [], open: !!c, last: vlast && (!c || vlast.sid === c.s.id) ? vlast : null})})  // el resultado anterior, solo dentro del mismo juego
    .then(r => { if (!r.ok) vsay('Votaciones: la clave no coincide. Usa 1, 2 y 3'); })
    .catch(() => vsay('Sin conexión con las votaciones: usa 1, 2 y 3'));
}
// el conteo: el número va en la letra de los contadores, como las piezas de la barra
const vcount = n => { if (Date.now() < vhold) return; vchip.querySelector('.vc').innerHTML = `<span class="vn">${+n}</span>${+n === 1 ? 'voto' : 'votos'}`; };
// lo que eligió la sala (o el presentador): los celulares lo muestran al cerrar
const voted = n => { if (vcur) { const o = vcur.opts.find(x => x.n === n); vlast = {label: vcur.label, q: vcur.q, t: o ? o.t : '', ok: n === vcur.ok, sid: vcur.s.id}; } };
const vfetch = async c => { try { const r = await fetch(`${VAPI}/api/results?id=${encodeURIComponent(c.id)}`, {cache: 'no-store'}); if (r.ok) { const d = await r.json(); if (vcur === c) vres = d; } } catch { /* sin red: el teclado sigue */ } };
async function vtick() {
  if (vbusy) return;
  vbusy = true;
  const p = pollNow();
  if ((p ? p.id : '') !== (vcur ? vcur.id : '')) {
    if (vcur) vcur.btns.forEach(b => delete b.dataset.v);
    vcur = p; vres = {votes: {}, total: 0}; vpublish();
  }
  const g = vgame();
  if (!g) { clearTimeout(vpopT); vpop.remove(); vchip.remove(); vpopFor = null; }
  else if (vcur && vpopFor !== g.id) { vpopFor = g.id; if (vhide) chipOn(g); else vshow(g); }  // al entrar a cada juego, una vez
  if (vcur) {
    await vfetch(vcur);
    if (vcur) { vcur.btns.forEach(b => { if (!b.disabled) b.dataset.v = vres.votes[b.dataset.n] ?? 0; }); vcount(vres.total); }
  } else vsay('Espera la pregunta');
  vbusy = false;
}
// → cierra la votación: gana la opción con más votos; sin votos o con empate, decides con 1, 2 o 3
async function vclose() {
  const c = vcur;
  await vfetch(c);
  if (vcur !== c) return;
  const tally = c.opts.map(o => [o.n, +(vres.votes[o.n] ?? 0)]).sort((a, b) => b[1] - a[1]);
  if (!tally.length || !tally[0][1]) return vsay('Sin votos aún', 4000);
  if (tally[1] && tally[1][1] === tally[0][1]) return vsay('Empate: elige tú', 4000);
  c.pick(tally[0][0]);
}
if (VKEY) setInterval(vtick, 1000);

// ---------- Vista del presentador (S): el plugin de notas abre la ventana; aquí la vestimos y la conectamos al juego ----------
// las teclas de esa ventana manejan ESTA presentación, no la copia de la vista previa: si no, el golpe final, las respuestas y el ritual no salen en pantalla
const SONG = {inicio: 'Hallowed Be Thy Name', harness: 'Through the Fire and Flames', herramientas: 'Twilight of the Thunder God', mcp: 'Ride the Lightning', skills: 'Crystal Mountain', permisos: 'Electric Crown', hooks: 'Emerald Sword', subagentes: 'Mirror Mirror', loops: 'Mechanix', mapa: 'Five Magics', centinela: 'Raining Blood', final: 'Fear of the Dark'};
const SPK_CSS = `*{font-variant-ligatures:none}
body{background:#0e0c18;color:#f1e9d6;font-family:"DM Sans",Arial,sans-serif}
#connection-status{background:#0e0c18;color:#f1e9d6}
.overlay-element{background:rgba(27,24,48,.9);color:#a59fbf;font:700 14px "Pixelify Sans",sans-serif}
.overlay-element.interactive:hover{background:#1b1830}
#current-slide iframe,#upcoming-slide iframe{border:0;background:#000;pointer-events:none}
body:not([data-speaker-layout]) #current-slide,body[data-speaker-layout=default] #current-slide{width:60%;height:auto;aspect-ratio:16/9;padding:6px}
body:not([data-speaker-layout]) #upcoming-slide,body[data-speaker-layout=default] #upcoming-slide{left:0;right:auto;top:calc(60vw * 9 / 16);width:36%;height:auto;aspect-ratio:16/9}
body:not([data-speaker-layout]) #speaker-controls,body[data-speaker-layout=default] #speaker-controls{top:0;width:40%;height:100%;padding-top:48px}
#keys{display:none;position:absolute;left:36%;width:24%;top:calc(60vw * 9 / 16);padding:6px 14px;box-sizing:border-box;font-size:15px;color:#a59fbf;line-height:1.9}
body:not([data-speaker-layout]) #keys,body[data-speaker-layout=default] #keys{display:block}
#keys h4{margin:0 0 4px;font:700 14px "Pixelify Sans",sans-serif;text-transform:uppercase;letter-spacing:.06em}
kbd{display:inline-block;min-width:1.5em;padding:0 5px;margin-right:3px;text-align:center;font:700 14px "DM Sans",sans-serif;color:#ffd166;background:#1b1830;box-shadow:inset 0 0 0 2px #433e5c}
.speaker-controls-time{border-bottom-color:#433e5c}
.speaker-controls-time .label,.speaker-controls-notes .label,.speaker-controls-time .reset-button{color:#a59fbf;font:700 13px "Pixelify Sans",sans-serif;letter-spacing:.06em}
.speaker-controls-time .timer,.speaker-controls-time .clock{font-size:30px}
.speaker-controls-notes .value{font-size:23px;line-height:1.5}
.speaker-controls-notes .value p{margin:0 0 .6em}.speaker-controls-notes .value b{color:#ffd166}
.speaker-controls-notes .value em{display:block;font-style:normal;font-size:18px;line-height:1.4;color:#5fe8ff}
.speaker-controls-notes .value small{display:block;font-size:13px;line-height:1.4;color:#7d7898}
#camper{padding:8px 16px 14px;border-bottom:1px solid #433e5c}
#camper .st{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:17px;color:#a59fbf}
#camper .st .inv{color:#ffd166;font-weight:700}
#camper .rt{margin-top:10px;padding:8px 12px;background:#1b1830;box-shadow:inset 5px 0 0 #5cffa0;font-size:15px;color:#a59fbf}
#camper .rt b{display:block;font-size:21px;color:#5cffa0}
#camper .rt.ahead{box-shadow:inset 5px 0 0 #5fe8ff}#camper .rt.ahead b{color:#5fe8ff}
#camper .rt.behind{box-shadow:inset 5px 0 0 #ff6b7f}#camper .rt.behind b{color:#ff6b7f}
#camper .bx{margin-top:10px;padding:10px 14px;background:#1b1830;box-shadow:inset 0 0 0 3px #d9a441}
#camper .bx small{display:block;font:700 13px "Pixelify Sans",sans-serif;color:#a59fbf;text-transform:uppercase;letter-spacing:.06em}
#camper .bx b{display:block;font-size:24px;line-height:1.3;color:#ffd166}
#camper .nx.wait{box-shadow:inset 0 0 0 3px #6b6585}#camper .nx.wait b{color:#a59fbf}
#camper .nx.go{box-shadow:inset 0 0 0 3px #433e5c}#camper .nx.go b{color:#f1e9d6}
#camper .nx.quiz{box-shadow:inset 0 0 0 3px #ff6b2c}
#camper .ans{box-shadow:inset 0 0 0 3px #5cffa0}#camper .ans b{color:#5cffa0}
#camper .ctl{display:flex;gap:10px;margin-top:10px}
#camper button{font:700 15px "DM Sans",sans-serif;color:#f1e9d6;background:#221e33;border:0;box-shadow:inset 0 0 0 2px #6b6585;padding:6px 14px;cursor:pointer}
#camper button:hover{box-shadow:inset 0 0 0 2px #ffd166}
[hidden]{display:none!important}`;
const plain = s => { const h = s && s.querySelector('h1,h2'); return h ? h.innerHTML.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : ''; };
let spk = null;
// ritmo de la sesión (1 h): minutos por bloque, desde esa pantalla hasta el bloque siguiente; dentro del bloque se reparten por igual
// el reloj arranca al pasar del señuelo (o con clic en «Tiempo»); cambia aquí los minutos si quieres otro reparto
const PLAN = [['cover', 3], ['t1', 4], ['t2', 4], ['t2b', 5], ['t3', 5], ['t4', 4], ['t4b', 3], ['t5', 3], ['t6', 5], ['t7', 7], ['jefe', 5], ['llevarse', 2], ['preguntas', 7], ['feedback', 3]];
const PLAN_MIN = PLAN.reduce((a, [, m]) => a + m, 0);
let t0 = Date.now(), started = false;
// minuto en que esta pantalla empieza y termina según el plan
function planOf(s) {
  const all = [...document.querySelectorAll('.slides > section')], i = all.indexOf(s), at = PLAN.map(([id]) => all.findIndex(x => x.id === id));
  console.assert(!at.includes(-1), 'PLAN: pantalla que no existe');
  let b = -1; at.forEach((a, k) => { if (a <= i) b = k; });
  if (b < 0) return null;
  const end = at[b + 1] ?? all.length, per = PLAN[b][1] / (end - at[b]), from = PLAN.slice(0, b).reduce((a, [, m]) => a + m, 0) + (i - at[b]) * per;
  return [from, from + per];
}
function pace(s) {
  const pl = planOf(s);
  if (!pl) return ['', 'El reloj arranca cuando pasas del señuelo', ''];
  const el = (Date.now() - t0) / 60000, [from, to] = pl, mm = x => Math.round(x) + ' min';
  const st = el < from - 1 ? ['ahead', 'Vas ' + mm(from - el) + ' adelantado'] : el > to + 1 ? ['behind', 'Vas ' + mm(el - to) + ' atrasado'] : ['', 'A tiempo'];
  return [...st, `esta pantalla: minuto ${Math.floor(from)}–${Math.ceil(to)} de ${PLAN_MIN}`];
}
const startClock = () => { if (started) return; started = true; t0 = Date.now(); if (spk && !spk.closed) spk.document.querySelector('.speaker-controls-time')?.click(); };
// qué hace la próxima flecha (el mismo orden de casos que go)
function nextArrow(s) {
  const m = s.querySelector(':scope > .mini'), who = m ? MINI[+s.dataset.mini][0] : 'el subjefe';
  const sh = s._hint && s._hint();
  if (sh) return ['act', sh];
  if (s._pend) return s._ready ? ['act', `Golpe final a ${who}`] : ['wait', `Espera: ${who} todavía ataca`];
  if (s.id === 'bait') return ['act', 'Glitch: entra el juego'];
  if (VKEY && vpop.parentNode === s) return ['act', 'Recoge el aviso del QR en la barra de arriba'];
  if (VKEY && vcur && vcur.s === s) return ['quiz', `Cierra la votación (${vres.total} votos): gana la más votada`];
  if (s.id === 'jefe' && fight && !fight.done) return ['quiz', 'Responde con 1, 2 o 3: la flecha no avanza'];
  if (s.id === 'casos' && mc && mc.s === s && !mc.done) return ['quiz', 'Responde con 1, 2 o 3: la flecha no avanza'];
  if (s.dataset.game === 'rs' && rs && rs.s === s && !rs.done) return ['quiz', 'Responde con 1 o 2: la flecha no avanza'];
  if (s._ritual) return ['act', 'Corta el ritual y abre el portal'];
  if (s._ritualReady) return ['act', 'Konrad invoca el ritual de NoName'];
  if (s._portal) return ['act', 'Cruza el portal hacia el Centinela'];
  if (Reveal.availableFragments().next) return ['act', 'Muestra lo siguiente de esta pantalla'];
  const n = s.nextElementSibling;
  return ['go', n ? 'Siguiente: ' + (plain(n) || n.id) : 'Es la última pantalla'];
}
// la respuesta correcta de la pregunta que está en pantalla
function answerKey(s) {
  if (s.id === 'jefe' && fight && !fight.done && fight.ok != null) return `${fight.ok + 1} · ${fight.qs[fight.i][1]}  (pregunta ${fight.i + 1} de ${fight.qs.length})`;
  if (s.id === 'casos' && mc && mc.s === s && !mc.done) { const c = mc.cards[mc.i], t = c.querySelector('.res .tagp').textContent; return `${c.dataset.o.split('|').indexOf(t) + 1} · ${t}  (caso ${mc.i + 1} de ${mc.cards.length})`; }
  if (s.dataset.game === 'rs' && rs && rs.s === s && !rs.done) { const a = +rs.rows[rs.i].dataset.a; return `${a + 1} · ${rsOpts(s)[a]}  (caso ${rs.i + 1} de ${rs.rows.length})`; }
  return '';
}
function speaker(w, tries = 30) {
  const d = w.document, ctl = d.getElementById('speaker-controls');
  if (!ctl) { if (tries) setTimeout(() => speaker(w, tries - 1), 100); return; }
  if (d.getElementById('camper')) return;
  spk = w;
  d.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;700&family=Pixelify+Sans:wght@700&display=swap"><style>${SPK_CSS}</style>`);
  ctl.insertAdjacentHTML('afterbegin', '<div id="camper"><div class="st"><span class="sala"></span><span class="inv"></span><span class="mu"></span></div><div class="rt"><b></b><span></span></div><div class="bx nx"><small>La próxima flecha</small><b></b></div><div class="bx ans" hidden><small>Respuesta correcta</small><b></b></div><div class="ctl" hidden><button type="button" data-g="reset">Reiniciar el juego</button><button type="button" data-g="skip">Omitirlo</button></div></div>');
  d.body.insertAdjacentHTML('beforeend', '<div id="keys"><h4>Teclas en esta ventana</h4><kbd>→</kbd> avanza o hace la acción<br><kbd>←</kbd> vuelve<br><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> responde<br><kbd>M</kbd> música · <kbd>+</kbd><kbd>−</kbd> volumen<br><kbd>B</kbd> pantalla negra</div>');
  const tx = (q, t) => { const e = d.querySelector(q); if (e && e.firstChild) e.firstChild.nodeValue = t; };
  if (!started) t0 = Date.now();  // el temporizador del plugin también arranca al abrir la ventana
  d.querySelector('.speaker-controls-time').addEventListener('click', () => { t0 = Date.now(); started = true; });
  tx('.speaker-controls-time .label', 'Tiempo '); tx('.speaker-controls-time .reset-button', 'Clic para reiniciar'); tx('.speaker-controls-notes .label', 'Notas'); tx('#upcoming-slide .label', 'Después');
  d.querySelectorAll('#camper [data-g]').forEach(b => b.addEventListener('click', () => { Reveal.getCurrentSlide().querySelector(`.gamectl [data-g="${b.dataset.g}"]`)?.click(); b.blur(); }));
  w.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('select,input,textarea')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    Reveal.triggerKey(e.keyCode); unlock();
  }, true);
  paint();
}
function paint() {
  if (!spk || spk.closed) return;
  const d = spk.document, s = Reveal.getCurrentSlide(), $s = q => d.querySelector('#camper ' + q);
  if (!s || !$s('.st')) return;
  const [kind, txt] = nextArrow(s), ans = answerKey(s), lv = s.querySelector('.hud .lv'), inv = s.querySelector('.hud .inv .n');
  $s('.sala').textContent = lv ? lv.textContent : '';
  $s('.inv').textContent = inv ? 'Piezas ' + inv.textContent : '';
  $s('.mu').textContent = cur ? `♪ ${SONG[cur.name] || cur.name} · ${muted ? 'silencio' : Math.round(level * 100) + ' %'}` : '♪ sin música';
  const [pk, pt, pp] = pace(s);
  $s('.rt').className = 'rt ' + pk; $s('.rt b').textContent = pt; $s('.rt span').textContent = pp;
  $s('.nx').className = 'bx nx ' + kind; $s('.nx b').textContent = txt;
  $s('.ans').hidden = !ans; $s('.ans b').textContent = ans;
  $s('.ctl').hidden = !s.querySelector('.gamectl');
}
setInterval(paint, 250);
if (!quiet) {
  const wopen = window.open;
  window.open = function (...a) { const w = wopen.apply(this, a); if (w && a[1] === 'reveal.js - Notes') speaker(w); return w; };
}

if (window.Reveal) {
  const next = () => go(1), prev = () => go(-1);
  // teclas 1, 2 y 3 (y del teclado numérico) para responder en la sala del jefe
  const pick = {};
  [0, 1, 2].forEach(n => { pick[49 + n] = pick[97 + n] = () => { const sl = Reveal.getCurrentSlide(), id = sl.id; if (id === 'jefe') choose(n); else if (sl.dataset.game === 'rs' && n < 2) rsChoose(n); else if (id === 'casos') mcChoose(n); }; });
  pick[77] = toggleMusic;  // M: música sí / no
  pick[81] = () => { const g = VKEY && vgame(); if (!g) return; if (vpop.parentNode === g) { vhide = true; vtuck(g); } else { vhide = false; vshow(g); } };  // Q: abre o recoge el aviso con el QR
  pick[187] = pick[107] = pick[61] = louder(0.05);  // + sube el volumen
  pick[189] = pick[109] = pick[173] = louder(-0.05);  // - lo baja
  Reveal.initialize({width: 1920, height: 1080, margin: 0.02, center: false, display: 'flex', hash: false, controls: true, progress: true, slideNumber: 'c/t', transition: 'none', backgroundTransition: 'none',
    keyboard: {39: next, 32: next, 34: next, 78: next, 37: prev, 33: prev, 80: prev, ...pick}, plugins: window.RevealNotes ? [RevealNotes] : []})
    .then(() => show(Reveal.getCurrentSlide()));
  Reveal.on('slidechanged', e => { show(e.currentSlide, true); if (e.previousSlide && e.previousSlide.id === 'bait') startClock(); });
}
