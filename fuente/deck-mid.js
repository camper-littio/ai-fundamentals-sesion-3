document.querySelectorAll('[data-ic]').forEach(e => e.insertAdjacentHTML('afterbegin', px(e.dataset.ic, e.dataset.cls || '')));
$('pk').innerHTML = '<span class="pky">' + px('sobre') + px('abierto') + '</span>';
document.querySelectorAll('.bat').forEach(b => { b.innerHTML = px('murcielago'); });
// las franjas llevan una vela; los Aha, la estrella de oro
document.querySelectorAll('.strip .dot').forEach(d => { d.outerHTML = `<span class="cn" aria-hidden="true">${px('vela')}</span>`; });
document.querySelectorAll('.aha').forEach(a => { if (!a.querySelector('.ic')) a.insertAdjacentHTML('afterbegin', px('star')); });
$('sq40').innerHTML = '<i></i>'.repeat(40);
$('sq13').innerHTML = '<i></i>'.repeat(13);
// antorchas en los márgenes de cada sala
const torch = (parent, x, y) => parent.insertAdjacentHTML('beforeend', `<div class="torch" style="left:${x}px;top:${y}px" aria-hidden="true"><div class="fl">${px('llama')}</div><div class="sc">${px('soporte')}</div></div>`);
document.querySelectorAll('section.in:not(.hallway)').forEach(s => { torch(s, 34, 300); torch(s, 1838, 300); });

// Decorado de cada sala: pilares con el estandarte de la sala (color e ícono propios), ventana con luna, rayo de luz, piso y brasas
// índice: 0 vestíbulo, 1-9 salas, 10 salida, 11 guarida del Centinela
const ROOM = [['#3d3856', 'star'], ['#4a1e6a', 'harness'], ['#6a3424', 'herr'], ['#1e3a7a', 'mcp'], ['#5a1e6a', 'skills'], ['#7a5a14', 'perm'], ['#1e5a3a', 'hooks'], ['#1e5a5a', 'sub'], ['#7a3a14', 'loops'], ['#4a1e1e', 'star'], ['#2b2740', 'star'], ['#4a2a6a', 'star']];
// cada sala es un lugar distinto, con su propio fondo pixel-art (bg-*.png, de bg.py): sala de los hilos (Nexum), forja, conductos, biblioteca, bóveda, cripta de los garfios, colmena, torre del reloj, sala del mapa, salida y guarida
const THEME = ['hall', 'nexo', 'forge', 'pipes', 'lib', 'vault', 'flood', 'hive', 'clock', 'map', 'exit', 'lair'];
const props = th => ({
  forge: '<i class="heat"></i>',
  pipes: [[320, 280], [1200, 256], [960, 560], [1440, 680]].map(([x, y], i) => `<i class="pulse" style="left:${x}px;top:${y}px;--w:${-i * 0.35}s"></i>`).join(''),
  clock: '<div class="hands"><i class="hh"></i><i class="mh"></i></div><i class="pend"></i>',
  flood: '<i class="ripple"></i>'
}[th] || '');
const decor = (s, room) => {
  const [col, ic] = ROOM[room] || ROOM[0], hall = s.classList.contains('hallway');
  const embers = Array.from({length: 9}, (_, i) => `<i class="ember" style="left:${8 + (i * 37) % 86}%;--d:${7 + (i * 13) % 6}s;--w:${-(i * 1.7) % 9}s;--x:${((i * 29) % 60) - 30}px"></i>`).join('');
  s.insertAdjacentHTML('afterbegin', `<div class="decor th-${THEME[room] || 'hall'}" aria-hidden="true" style="--rc:${col}">${props(THEME[room])}<div class="tint"></div><div class="beam"></div>${hall || room ? '' : '<div class="win"><i class="cloud"></i><i class="cloud c2"></i></div>'}<div class="web l">${px('telarana')}</div><div class="web r">${px('telarana')}</div><div class="pillar l"></div><div class="pillar r"></div><div class="banner l" style="background:${col}">${px(ic)}</div><div class="banner r" style="background:${col}">${px(ic)}</div><div class="ground2"></div>${embers}</div>`);
};
// HUD de cada pantalla, según el orden de la presentación: en qué sala vas y qué piezas tienes.
// Una pieza que se gana en un Aha (data-gana) cuenta desde la pantalla siguiente.
const slides = [...document.querySelectorAll('.slides > section')];
const NS = LEVELS.length, EXIT = NS + 1, LAIR = NS + 2;
let have = 0, topic = 0;
slides.forEach(s => {
  if (s.id === 'bait') return;  // el señuelo va en silencio
  if (s.id === 'cover') { s.dataset.music = 'inicio'; return; }
  if (s.classList.contains('hallway')) topic = +s.dataset.sala;
  if (s.id === 'jefe') topic = EXIT;
  // canción de cada pantalla: la de su sala; el vestíbulo, el Centinela y la salida tienen la suya
  s.dataset.music = s.id === 'jefe' ? 'jefe' : s.id === 'tacos' ? 'riff' : topic === EXIT ? 'final' : topic || 'inicio';
  if (!s.querySelector('.hud')) s.insertAdjacentHTML('afterbegin', '<div class="hud"><p class="lv"></p></div>');
  const h = s.querySelector('.hud');
  if (!s.classList.contains('hallway')) h.querySelector('.lv').textContent = topic === 0 ? 'Vestíbulo' : s.id === 'jefe' ? 'Guarida del Centinela' : topic === EXIT ? 'Salida' : `Sala ${topic} de ${NS} · ${LEVELS[topic - 1]}`;
  h.dataset.lv = topic; h.dataset.have = s.dataset.have = have;
  decor(s, s.id === 'jefe' ? LAIR : topic);
  if (s.dataset.gana) have += s.dataset.gana.split(',').length;
  if (s.dataset.gasta) have = 0;  // en casos se le entregan todas a Konrad
});
document.querySelectorAll('.hud').forEach(h => {
  const lv = +h.dataset.lv, hv = +h.dataset.have;
  h.insertAdjacentHTML('beforeend',
    `<div class="lvb" role="img" aria-label="${lv ? `${Math.min(lv, NS)} de ${NS} salas` : 'Antes de la primera sala'}">${Array.from({length: NS}, (_, i) => `<i class="${i < lv - 1 ? 'd' : i === lv - 1 ? 'c' : ''}">${px(i < lv ? 'vela' : 'apagada')}</i>`).join('')}</div>` +
    `<div class="inv" role="img" aria-label="${hv} de 8 piezas">${PIECES.map(([k], i) => `<span class="slot${i < hv ? ' got' : ''}${i ? '' : ' m'}">${px(k)}</span>`).join('')}<span class="n">${hv}/8</span></div>`);
});
// números claros: en Pixelify Sans el 5 se confunde con la S; los dígitos del texto van en la letra de los contadores
const numify = root => {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n => /\d/.test(n.data) && !n.parentElement.closest('code,pre,script,style,svg,.num,#bait,.hud,.brakes,.cut,.bnum') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT});
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(n => { const f = document.createElement('span'); f.innerHTML = n.data.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\d+/g, d => `<span class="num">${d}</span>`); n.replaceWith(...f.childNodes); });
};
document.querySelectorAll('.slides > section').forEach(numify);
// pasillos: una puerta por sala; las de salas pasadas quedan abiertas
document.querySelectorAll('.hallway').forEach(s => {
  const n = +s.dataset.sala, hall = s.querySelector('.hall');
  s.querySelector('.doors').innerHTML = LEVELS.map((t, i) => `<div class="dr${i === n - 1 ? ' cur' : ''}"><p class="sign">${t}</p><div class="arch"><div class="door${i < n - 1 ? ' seen' : ''}" style="--d:${i}">${i + 1}</div></div></div>`).join('');
  [1, 3, 5].forEach(i => torch(hall, (1696 / NS) * (i + 1) - 24, 120));
});

// El personaje: filas de caminar (4 cuadros), fila 4 = quieto en 8 vistas, y las acciones de 8 cuadros
const ROW = {down: 0, up: 1, right: 2, left: 3};
const IDLE = {down: 0, fr: 1, right: 2, up: 4, left: 6, fl: 7};
// fila 5 = achive.png (el mismo archivo que logro.png del zip), 6 = caída, 7 = saludo, 8-10 = daño, salto y esquiva del zip
const ACT = {celebrar: 5, caer: 6, saludar: 7, dano: 8, salto: 9, esquiva: 10};
const heroIn = (parent, k) => parent.insertAdjacentHTML('beforeend', `<div class="hero" aria-hidden="true" style="--k:${k}"><i class="spr"></i></div>`);
heroIn($('cover'), 5);
document.querySelectorAll('.hallway .hall').forEach(h => heroIn(h, 3));
heroIn($('viaje').querySelector('.trip'), 3);
heroIn($('loop'), 3);
heroIn($('preguntas'), 4);
heroIn($('jefe').querySelector('.arena'), 3);
heroIn($('tacos'), 3);  // en los tacos camina hasta el centro y toca la guitarra (play.tacos)
// en las demás pantallas vive en la esquina de abajo a la izquierda, sobre una cornisa
document.querySelectorAll('section.in:not(.hallway):not(#viaje):not(#loop):not(#preguntas):not(#jefe):not(#tacos)').forEach(s => { s.insertAdjacentHTML('beforeend', '<div class="ledge" aria-hidden="true"></div>'); heroIn(s, 2); });
const kOf = h => +h.style.getPropertyValue('--k');
const look = (h, dir) => { h.style.setProperty('--r', 4); h.style.setProperty('--c', IDLE[dir]); };
const pose = (h, r, c) => { h.style.setProperty('--r', r); h.style.setProperty('--c', c); };
const place = (h, cx, foot) => { const k = kOf(h); h.style.left = (cx - 29 * k) + 'px'; h.style.top = (foot - 70 * k) + 'px'; };
const reset = (h, dir) => {
  h._x = 0; h.firstChild.classList.remove('walk'); look(h, dir);
  h.querySelectorAll('.fx').forEach(e => e.remove());
  h.style.translate = '0px 0px'; h.style.scale = 1; h.style.opacity = 1; h.firstChild.style.translate = '0px 0px';
};

// Modelo ilustrativo de la sesión 2: 40K fijos + 3K por llamada, 4 llamadas por vuelta
const rounds = Array.from({length: 12}, (_, r) => [1, 2, 3, 4].reduce((s, c) => s + 40 + 3 * (4 * r + c), 0));
const upTo = n => rounds.slice(0, n).reduce((a, b) => a + b, 0);
console.assert(upTo(4) === 1048 && upTo(12) === 5448, 'loop: los totales no cuadran con el modelo');
$('bars').innerHTML = rounds.map((v, k) => `<div class="bar${k < 4 ? ' a' : ''}">${'<i></i>'.repeat(Math.round(v / rounds[11] * 16))}</div>${k === 3 ? '<b class="cut"><span>Freno</span></b>' : ''}`).join('');
$('bnum').innerHTML = rounds.map((_, k) => `<span>${k + 1}</span>${k === 3 ? '<b></b>' : ''}`).join('');

const says = ['“Necesito ver el calendario de mañana.”', 'Permiso: puede leer. Llamada: calendario, listar eventos, mañana', 'Traducido al formato que entiende el calendario', '3 eventos: 9 a. m., 11 a. m. y 3 p. m.', '“Mañana tienes 3 reuniones: a las 9, a las 11 y a las 3.”'];

