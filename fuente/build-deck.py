#!/usr/bin/env python3
# Arma sesion-3/index.html en estilo castillo: contenido y notas de index-clasico.html,
# estilo, dibujos y animaciones de la vista previa (index-castle.html).
import html, os, re, sys
SRC, CASTLE, OUT = sys.argv[1:4]
orig = open(SRC, encoding='utf-8').read()
cas = open(CASTLE, encoding='utf-8').read()

sec = lambda html, sid: re.search(r'<section id="%s"[^>]*>.*?</section>' % re.escape(sid), html, re.S).group(0)
notes = lambda s: (re.search(r'<aside class="notes">.*?</aside>', s, re.S) or [''])[0] if re.search(r'<aside class="notes">', s) else ''
osecs = re.findall(r'<section id="([^"]+)"[^>]*>.*?</section>', orig, re.S)
obody = {sid: sec(orig, sid) for sid in osecs}

# ---------- CSS: la de la vista previa, con lo de la presentación ----------
css = cas[cas.index('<style>') + 7:cas.index('</style>')]
for o, n in [
    ('--sheet:url(data:image/png;base64,__WALK__)', '--sheet:url(img/hero.png)'),
    ('--fh:"Press Start 2P","Courier New",monospace;', '--fh:"Press Start 2P","Courier New",monospace;--fc:"VT323","Courier New",monospace;'),
    ('.aha{position:absolute;left:112px;right:112px;bottom:64px;', '#loop .aha{position:absolute;left:112px;right:112px;bottom:64px;'),
    ('.note{font-size:20px;color:var(--dim);margin-top:18px}', '#loop .note{font-size:20px;color:var(--dim);margin-top:18px;padding:0}'),
    ('#t1 h2{font-size:104px;text-align:center;margin-top:30px}', '.hallway h2{font-size:104px;text-align:center;margin-top:30px}'),
    # el inventario del HUD no debe tocar la tabla .inv de la presentación
    ('.inv{display:flex;gap:6px;align-items:center}', '.hud .inv{display:flex;gap:6px;align-items:center}'),
    ('.inv .n{', '.hud .inv .n{'),
    # la hoja del personaje ahora tiene 11 filas (dañado, salto, esquiva)
    ('background-size:calc(464px*var(--k)) calc(560px*var(--k));', 'background-size:calc(464px*var(--k)) calc(770px*var(--k));'),
    ('background-size:2784px 3360px;', 'background-size:2784px 4620px;'),
]:
    assert css.count(o) == 1, o
    css = css.replace(o, n)
css = re.sub(r'\.tog\{[^}]*\}\n', '', css)
css = css.replace('/* VOICE   la sesión 3 como juego de rol gótico', '/* VOICE   AI Fundamentals · Sesión 3 como juego de rol gótico')
css += open(sys.argv[4], encoding='utf-8').read()

# ---------- secciones ----------
def fix(s):
    s = re.sub(r'\s*<p class="eyebrow">.*?</p>', '', s)
    s = re.sub(r'<(div|p) class="([^"]*)" style="([^"]*?)border-color:#ff6b2c;?([^"]*)"', lambda m: f'<{m.group(1)} class="{m.group(2)} lit"' + (f' style="{m.group(3)}{m.group(4)}"' if (m.group(3) + m.group(4)).strip() else ''), s)
    s = s.replace(' style="color:#16181d"', '').replace('<b style="color:#16181d">', '<b>').replace('<b style="color:#f6f3ec">', '<b>')
    s = s.replace(';color:#16181d"', '"')
    s = re.sub(r'class="tagp( fragment)?" style="(align-self:flex-start;)?background:#16181d;color:#f6f3ec"', lambda m: 'class="tagp k%s"%s' % (m.group(1) or '', ' style="align-self:flex-start"' if m.group(2) else ''), s)
    s = re.sub(r'class="tagp" style="align-self:flex-start;background:#e8e1d2"', 'class="tagp g" style="align-self:flex-start"', s)
    s = s.replace('<p class="big" style="color:#4a4740">', '<p class="big dim">')
    s = re.sub(r' data-background-color="#16181d"', '', s)
    return s

def interior(sid, extra_cls='', attrs=''):
    s = fix(obody[sid])
    return re.sub(r'<section id="%s"( class="[^"]*")?' % re.escape(sid), f'<section id="{sid}" class="in{extra_cls}"{attrs} data-background-color="#0e0c18"', s, count=1)

def from_castle(sid, attrs=''):
    s = sec(cas, sid)
    s = s.replace('</section>', notes(obody[sid]) + '\n</section>')
    if attrs:
        s = s.replace(f'<section id="{sid}"', f'<section id="{sid}"{attrs}', 1)
    return s

# 9 salas: Herramientas y MCP, y Permisos y Hooks, van por separado; cada sala tiene su subjefe
LEVELS = ['El harness', 'Herramientas', 'MCP', 'Skills', 'Permisos', 'Hooks', 'Subagentes', 'Loops y workflows', 'El mapa']
Q_HOOKS = '¿Cómo hago que algo pase siempre, sin tener que pedirlo?'
Q_TOOLS = 'Si el modelo solo escribe texto, ¿quién hace el trabajo?'
SRC_T = {'t4b': 't4', 't2b': 't2'}
def hallway(sid, q=None):
    o = obody[SRC_T.get(sid, sid)]
    q = q or re.search(r'<h2 class="tq">(.*?)</h2>', o, re.S).group(1)
    return f'''<section id="{sid}" class="in hallway" data-sala="__N__" data-background-color="#0e0c18">
<div class="hud"><p class="lv">Sala __N__ de __T__</p></div>
<h2>__NAME__</h2>
<div class="hall"><div class="doors"></div><div class="floor"></div></div>
<div class="talk box">
<div class="por"><span class="face"></span></div>
<div><p class="who">Camper</p><p class="q">{q}</p><p class="hint">Piensa tu respuesta antes de seguir.</p></div>
<span class="nx" data-ic="down" data-cls="blink"></span>
</div>
{notes(o)}
</section>'''

# la pieza sale del subjefe derrotado: en la última pantalla de pelea de cada sala
# sala 2: dos pantallas más para explicar qué es una herramienta y qué es un MCP por dentro
TOOL_QUE_ES = """<section id="tool-que-es" class="in" data-background-color="#0e0c18">
<h2 class="title">Una herramienta es una ficha que el modelo llena</h2>
<div class="split" style="grid-template-columns:720px 1fr;margin-top:22px">
<div><p class="label" style="margin-bottom:10px">La ficha de una herramienta del calendario</p>
<pre class="code"><b>nombre:</b> ver_eventos
<b>para qué:</b> Lista los eventos de un
calendario entre dos fechas.
<b>datos:</b> desde (fecha), hasta (fecha)</pre>
<p class="label" style="margin:24px 0 10px">Lo que escribe el modelo</p>
<pre class="code"><b>usar:</b> ver_eventos
<b>desde:</b> mañana   <b>hasta:</b> mañana</pre></div>
<div class="steps tq" style="gap:14px">
<div class="card in"><p class="pill">1 · El menú</p><p class="body">El harness le muestra al modelo la ficha de cada herramienta que tiene.</p></div>
<div class="card in lit"><p class="pill o">2 · El pedido</p><p class="body">El modelo escoge una y llena los datos. No la ejecuta: solo escribe el pedido.</p></div>
<div class="card in"><p class="pill">3 · El resultado</p><p class="body">El harness la ejecuta y le devuelve la respuesta como texto: “3 eventos: 9 a. m., 11 a. m. y 3 p. m.”.</p></div>
</div>
</div>
<div class="strip" style="margin-top:20px"><div class="dot"></div><p class="strong">El modelo escoge leyendo el “para qué”. Si dos fichas se parecen o una está mal descrita, toma la equivocada.</p></div>
<p class="note">Model Context Protocol, “Architecture overview”: cada herramienta trae nombre, descripción (“what the tool does and when to use it”) y los datos que pide; la aplicación ejecuta las que el modelo llama. El nombre ver_eventos es ilustrativo.</p>
<aside class="notes">Abrir la caja negra. Una herramienta no es magia: es una ficha con tres cosas, el nombre, para qué sirve y qué datos necesita. El harness le pasa al modelo todas las fichas; el modelo escoge una y escribe el pedido con los datos llenos; el harness lo ejecuta y le devuelve el resultado como texto. Por eso el modelo no toca nada: llena formularios. Lo práctico: el modelo decide leyendo el “para qué”. Cuando un agente usa la herramienta equivocada, casi siempre es porque dos fichas se parecen o una está mal descrita. Lo retomamos al final de la sala, con menos herramientas.</aside>
</section>"""
MCP_QUE_ES = """<section id="mcp-que-es" class="in" data-background-color="#0e0c18">
<h2 class="title">Un MCP trae las funciones de un sistema, listas para cualquier agente</h2>
<div class="mflow">
<div class="card in"><p class="label">Tu agente</p><h3>Claude, Cursor o Codex</h3><p class="small">Suma las funciones a su menú</p></div>
<i class="ar" aria-hidden="true"></i>
<div class="card in lit"><p class="label">MCP de Linear</p><h3>Trae las funciones</h3><p class="chips"><span class="tagp">buscar tareas</span> <span class="tagp">crear tarea</span> <span class="tagp">comentar</span></p></div>
<i class="ar" aria-hidden="true"></i>
<div class="card in"><p class="label">Linear</p><h3>Tus tareas</h3><p class="small">Entra con tu cuenta</p></div>
</div>
<div class="g3" style="margin-top:34px">
<div class="figure in"><p class="strong">Lo hace el dueño del sistema</p><p class="small" style="margin-top:6px">Linear, Notion o Sentry publican el suyo. Se escribe una vez y sirve en cualquier agente.</p></div>
<div class="figure in"><p class="strong">Vive en tu equipo o en internet</p><p class="small" style="margin-top:6px">Local, para cosas de tu computador. Remoto, en el servicio: te pide iniciar sesión con tu cuenta.</p></div>
<div class="figure in"><p class="strong">Al conectarlo, suma sus funciones</p><p class="small" style="margin-top:6px">El agente le pide la lista y la agrega a su menú. Si lo desconectas, se van.</p></div>
</div>
<div class="strip"><div class="dot"></div><p class="strong">Antes, cada agente necesitaba su propio cable para cada sistema. Con MCP, un mismo enchufe sirve para todos.</p></div>
<p class="note">modelcontextprotocol.io, “What is MCP”: “Think of MCP like a USB-C port for AI applications”. “Architecture overview”: servidores locales o remotos; cada uno entrega su lista de herramientas. Los nombres de las herramientas de Linear son ilustrativos.</p>
<aside class="notes">Ahora el MCP. Es un programa que publica el dueño de un sistema, por ejemplo Linear, con las fichas de ese sistema: buscar tareas, crear una, comentar. Cuando lo conectas, el agente le pide la lista y la suma a su menú, al lado de las que ya trae. Lo importante: se escribe una vez y funciona en Claude, Cursor o Codex, como un cargador USB-C sirve para cualquier teléfono. Los remotos viven en el servicio y te piden iniciar sesión: por eso el agente entra con tu cuenta y tus permisos. Los locales corren en tu computador. En la app de Claude a esto se le llama conector.</aside>
</section>"""
# salas 4 y 5: una pantalla más para explicar cómo funcionan los permisos y los hooks
PERM_COMO = """<section id="perm-como" class="in" data-background-color="#0e0c18">
<h2 class="title">Cada acción tiene su regla: permitir, preguntar o bloquear</h2>
<div class="def in" style="margin-top:22px"><p><b>Ejemplo:</b> un agente que te ayuda con el correo.</p></div>
<div class="g3" style="margin-top:22px">
<div class="card in"><p class="pill">Permitir</p><h3>Leer tu bandeja</h3><p class="body">Lo hace sin preguntarte: leer no daña nada.</p></div>
<div class="card in lit"><p class="pill o">Preguntar</p><h3>Enviar un correo</h3><p class="body">Te muestra el correo y espera tu clic antes de mandarlo.</p></div>
<div class="card d in"><p class="pill o">Bloquear</p><h3>Borrar la bandeja</h3><p class="body">No lo hace aunque se lo pidas.</p></div>
</div>
<div class="g2" style="margin-top:24px">
<div class="figure in"><p class="strong">Si dos reglas chocan, gana la más estricta</p><p class="small" style="margin-top:6px">Si borrar está bloqueado, ningún “permitir” lo abre.</p></div>
<div class="figure in"><p class="strong">El techo es tu cuenta</p><p class="small" style="margin-top:6px">Si tú no puedes borrar algo, el agente tampoco.</p></div>
</div>
<div class="strip"><div class="dot"></div><p class="strong">Responder “sí, y no vuelvas a preguntar” crea una regla de permitir. Úsalo solo con lo que no tiene riesgo.</p></div>
<aside class="notes">Un solo ejemplo para las tres reglas: un agente que te ayuda con el correo. Leer la bandeja no daña nada, por eso se permite. Enviar un correo pregunta: te lo muestra y espera tu clic. Borrar la bandeja se bloquea: no pasa aunque se lo pidas. Dos ideas para quedarse: si hay un bloqueo, ningún permiso lo salta; y el agente nunca tiene más acceso que tu propia cuenta. Ojo con el botón de “no vuelvas a preguntar”: cada vez que lo usas, escribes una regla nueva. La seguridad completa la vemos en la sesión 5. Fuente: Claude Code, “Configure permissions”.</aside>
</section>"""
REGLAS_QUE_SON = """<section id="reglas-que-son" class="in" data-background-color="#0e0c18">
<h2 class="title">Las reglas son una nota que el agente lee siempre</h2>
<div class="split" style="grid-template-columns:780px 1fr;margin-top:32px">
<div><p class="label" style="margin-bottom:10px">AGENTS.md · se lee al empezar cada conversación</p>
<pre class="code"><b># Reglas del equipo de soporte</b>

- Respondemos en español, con frases cortas.
- Los casos se nombran con su número: CS-1234.
- Las plantillas están en la carpeta Soporte.
- Si te falta un dato, pregunta. No lo inventes.</pre></div>
<div class="lv">
<p class="label">Cuánto ocupa en la mesa</p>
<div><p class="strong">Siempre: la nota entera</p><div class="trk"><i class="a" style="width:18%"></i></div><p class="small" style="margin-top:6px">En cada mensaje, la uses o no</p></div>
<p class="label" style="margin-top:14px">Dónde se escribe</p>
<div><p class="strong">AGENTS.md: Claude Code, Codex y Cursor</p></div>
<div><p class="strong">CLAUDE.md: solo Claude Code; si existe, usa ese</p></div>
<div><p class="strong">App de Claude: instrucciones del proyecto</p></div>
</div>
</div>
<div class="strip" style="margin-top:30px"><div class="dot"></div><p class="strong">En las reglas va lo que el agente debe saber en todas las conversaciones. Lo que solo necesita a veces va en una skill.</p></div>
<p class="note">Claude Code, “Memory”: lee CLAUDE.md o AGENTS.md “at the start of every session”; si hay un CLAUDE.md, usa ese (con /config puede leer los dos). AGENTS.md es el formato abierto de Codex, Cursor y otros (agents.md). La barra es ilustrativa.</p>
<aside class="notes">Antes de las skills, lo más simple: las reglas. Son una nota de texto que el agente lee entera al empezar cada conversación, sin que se la pidas. Ahí va lo que tiene que saber siempre: cómo hablamos, cómo nombramos las cosas, dónde está lo del equipo. Se escribe en español, como se lo dirías a alguien nuevo. El nombre más útil hoy es AGENTS.md: un archivo de texto en la carpeta del proyecto que leen Claude Code, Codex y Cursor, así que se escribe una sola vez. Claude Code también tiene su propio CLAUDE.md; si existe, lee ese en lugar del AGENTS.md (con /config se le puede pedir que lea los dos). En la app de Claude son las instrucciones del proyecto, un cuadro de texto en su configuración. Es la misma nota que vimos en la sesión 2 sobre la mesa: como va en cada mensaje, se paga siempre. Por eso va corta. Lo que el agente solo necesita a veces, como los pasos de un proceso, va en una skill: es la siguiente pantalla.</aside>
</section>"""
WOL = """<section id="workflow-o-loop" class="in" data-game="rs" data-opts="Workflow|Loop" data-ask="¿Workflow o loop?" data-gana="7" data-background-color="#0e0c18">
<h2 class="title">¿Es un workflow o un loop?</h2>
<div class="def in" style="margin-top:22px"><p><b>Un workflow</b> sigue pasos que ya conoces, una vez y en orden. <b>Un loop</b> repite hasta que algo se cumpla, y necesita un freno.</p></div>
<table class="ans">
<thead><tr><th>La tarea</th><th>Qué es</th></tr></thead>
<tbody>
<tr><td>Cada viernes: bajar las ventas, armar la tabla y enviarla al equipo</td><td><span class="tagp k">Workflow</span></td></tr>
<tr><td>Revisar el informe y corregirlo otra vez, hasta que no tenga errores</td><td><span class="tagp">Loop</span></td></tr>
<tr><td>Revisar cada 5 minutos si ya llegó el pago</td><td><span class="tagp">Loop</span></td></tr>
<tr><td>Llega una factura: sacar los datos y guardarlos en la hoja de pagos</td><td><span class="tagp k">Workflow</span></td></tr>
<tr><td>Reescribir el resumen hasta que quepa en 100 palabras</td><td><span class="tagp">Loop</span></td></tr>
</tbody>
</table>
<div class="strip"><div class="dot"></div><p class="strong">La prueba: ¿sabes los pasos de antemano? Workflow. ¿Se repite hasta que algo se cumpla? Loop.</p></div>
<p class="note">Anthropic, “Building effective agents” (dic 2024): un workflow sigue caminos definidos de antemano; un agente que repite necesita condiciones para parar, como un máximo de vueltas.</p>
<aside class="notes">Minijuego contra Péndulo: leer la tarea, dejar que la sala decida y elegir con 1 (Workflow), 2 (Loop) o con clic; si votan con el celular, gana la opción con más votos. Si aciertan, el personaje lo golpea con la guitarra; si fallan, Péndulo barre el piso y se vuelve a intentar. La flecha no avanza hasta clasificar las cinco. La pista: en un workflow sabes cuántos pasos son; en un loop no sabes cuántas vueltas dará, por eso necesita los tres frenos de la pantalla anterior. Revisar cada 5 minutos es justo lo que hace /loop en Claude Code: lo vemos en la siguiente pantalla.</aside>
</section>"""
CLAUDE_LOOPS = """<section id="claude-loops" class="in" data-background-color="#0e0c18">
<h2 class="title">Claude Code ya trae los dos loops: /loop y /goal</h2>
<div class="g2" style="margin-top:26px">
<div class="card in"><p class="pill">/loop · cada cierto tiempo</p><pre class="code" style="margin:14px 0">/loop 5m revisa si ya llegó el pago</pre><p class="body">Repite el pedido cada 5 minutos mientras la sesión esté abierta. Sin intervalo, Claude elige cuándo volver.</p><p class="small" style="margin-top:8px"><b>Freno:</b> lo paras tú, o el loop termina solo.</p></div>
<div class="card in lit"><p class="pill o">/goal · hasta cumplir</p><pre class="code" style="margin:14px 0">/goal las 40 filas tienen categoría</pre><p class="body">Después de cada vuelta, otro modelo revisa si ya se cumplió. Si no, Claude sigue trabajando sin que se lo pidas.</p><p class="small" style="margin-top:8px"><b>Freno:</b> se cumple, el modelo lo ve imposible o escribes /goal clear.</p></div>
</div>
<div class="aha"><p>Sí, con un freno: /loop repite con el reloj; /goal repite hasta que se cumple lo que escribiste. En los dos, el freno lo pones tú.</p></div>
<p class="note">Claude Code, “Run prompts on a schedule” (/loop) y “Keep Claude working toward a goal” (/goal). Los dos viven en la sesión: si la cierras, paran.</p>
<aside class="notes">El cierre práctico de la sala: Claude Code ya trae los dos tipos de loop. /loop es repetición con reloj: “revisa cada 5 minutos si ya llegó el pago”; si no le das intervalo, Claude decide cuándo volver. /goal es repetición con condición: le escribes cómo se comprueba que terminó, por ejemplo “las 40 filas tienen categoría”, el mismo freno de la tragamonedas, y después de cada vuelta otro modelo revisa si se cumplió; si no, sigue solo. Es el freno 1 de la tragamonedas convertido en comando. Ojo: los dos viven en la sesión; para algo que debe correr aunque cierres el computador, existen las tareas programadas en la nube.</aside>
</section>"""
# ---------- pantallas reescritas (21 dic, Andrés): menos recargadas, menos técnicas y con un ejemplo corto cada una ----------
HARNESS_S = """<section id="harness" class="in" data-background-color="#0e0c18">
<h2 class="title">¿Qué es el harness?</h2>
<div class="g2" style="margin-top:30px">
<div class="card in"><p class="pill">El modelo</p><h3>Piensa y escribe</h3><p class="body">Entiende lo que pides y decide qué hacer. Por sí solo no puede abrir un archivo ni mandar un correo.</p></div>
<div class="card in lit"><p class="pill o">El harness</p><h3>Todo lo que lo rodea</h3><p class="body">Le da manos, accesos, manuales y reglas para que pueda trabajar. Claude Code, Cursor y Codex son harnesses.</p></div>
</div>
<div class="def in" style="margin-top:30px"><p>Piensa en alguien muy capaz en su primer día: sin computador, sin accesos y sin manuales, solo puede conversar. <b>El harness es su puesto de trabajo.</b></p></div>
<div class="strip"><div class="dot"></div><p class="strong">Hoy armamos ese puesto pieza por pieza: herramientas, MCP, skills, permisos, hooks, subagentes y loops.</p></div>
<aside class="notes">Una sola idea en esta pantalla: el modelo piensa, el harness le da con qué trabajar. La comparación del primer día de trabajo es la que nos acompaña toda la sesión: cada sala del castillo es una pieza de ese puesto. No hace falta nombrarlas todas ahora; cada una tiene su sala. Fuente: Claude Code, “How Claude Code works”: el harness es la capa que da las herramientas y maneja lo que el modelo ve.</aside>
</section>"""
TOOLS_DAR_S = """<section id="tools-dar" class="in" data-gana="1" data-background-color="#0e0c18">
<h2 class="title">Si le falta una herramienta, hay tres formas de dársela</h2>
<div class="g3" style="margin-top:28px">
<div class="card in"><p class="pill o">1 · Un programa que ya existe</p><h3>Lo usa como tú</h3><p class="body">“Pasa estos 40 PDF a Word.” Usa el convertidor que ya está instalado.</p><p class="small" style="margin-top:auto">Lo más fácil, si ya existe.</p></div>
<div class="card in"><p class="pill">2 · Un MCP</p><h3>Conecta un sistema</h3><p class="body">“¿Qué tengo mañana?” Entra a tu calendario con tu cuenta.</p><p class="small" style="margin-top:auto">Para Slack, Notion, Linear o tu calendario.</p></div>
<div class="card in"><p class="pill o">3 · Un script</p><h3>Fabrica la suya</h3><p class="body">“Haz un programa que arme el cuadro del lunes.” Lo escribe una vez y cada lunes solo lo corre.</p><p class="small" style="margin-top:auto">Para un cálculo que repites.</p></div>
</div>
<div class="strip"><div class="dot"></div><p class="strong">Antes de aprobar algo en tu computador, léelo. Si no lo entiendes, pídele que te lo explique.</p></div>
<div class="aha"><p>Lo hace el harness. El modelo decide qué herramienta usar y el harness la usa por él. Si le falta una, dale un programa, un MCP o un script.</p></div>
<aside class="notes">La pregunta práctica: quiero que haga algo y no puede, ¿qué le falta? Primero, si ya existe un programa para eso, el agente lo usa como lo usarías tú. Si es un sistema con tu cuenta, se conecta con un MCP. Y si es un cálculo propio que repites, que lo fabrique una vez: es el hábito de la sesión 2, pedir un script en lugar de pedir la misma cuenta cada lunes. Cuando el agente pregunte si puede correr algo, leer la línea; si no se entiende, pedirle que la explique antes de aceptar. El MCP lo vemos en la sala siguiente. Fuente: Claude Code, “Best practices”.</aside>
</section>"""
MENOS_TOOLS_S = """<section id="menos-tools" class="in" data-gana="2" data-background-color="#0e0c18">
<h2 class="title">Con menos herramientas, el agente elige mejor</h2>
<div class="def in" style="margin-top:22px"><p><b>Qué estamos viendo:</b> GitHub le quitó herramientas a su asistente Copilot. Tenía 40 para escoger y lo dejó con 13. Cada cuadro es una herramienta.</p></div>
<div class="card in lit cop" style="margin-top:22px">
<p class="pill o">El hallazgo de GitHub Copilot</p>
<div class="copg">
<div><p class="label">Antes: 40 herramientas</p><p class="big dim">40</p><div class="sq" id="sq40"></div></div>
<p class="cto" aria-hidden="true">→</p>
<div><p class="label">Después: 13 herramientas</p><p class="big">13</p><div class="sq o" id="sq13"></div></div>
<div class="cres"><p class="label">Resultado</p><p class="big">+2 a 5</p><p class="body">tareas más resueltas de cada 100, y respondió más rápido</p><p class="small" style="margin-top:12px">¿Por qué? Entre muchas herramientas parecidas, es más fácil tomar la equivocada.</p></div>
</div>
</div>
<div class="aha"><p>Escribe un pedido y el harness lo ejecuta; el MCP es la conexión. Conecta solo lo que usas.</p></div>
<aside class="notes">El dato fuerte de la sala: GitHub le quitó herramientas a Copilot, de 40 a 13, y le fue mejor: resolvió entre 2 y 5 puntos más de sus tareas de prueba y respondió más rápido. Menos opciones parecidas, menos confusiones. Una corrección a la sesión 2, dicha con calma: mostramos el caso de un harness que carga todo al inicio; hoy Claude Code y Codex cargan solo los nombres y la explicación llega al usarla, así que el espacio importa menos. Pero elegir bien entre muchas opciones sigue siendo difícil, y cada conexión es un acceso más a tus datos. Fuente: GitHub, “How we’re making GitHub Copilot smarter with fewer tools” (nov 2025), cifra propia medida con GPT-5 y Sonnet 4.5.</aside>
</section>"""
SKILL_CREAR_S = """<section id="skill-crear" class="in" data-background-color="#0e0c18">
<h2 class="title">La descripción decide si la skill se usa o se queda en el estante</h2>
<div class="g2" style="margin-top:28px">
<div class="card in" style="padding:28px"><p class="pill">No la va a encontrar</p><p class="body" style="font-family:var(--fc);font-size:29px;line-height:1.3">Ayuda con informes.</p><p class="small">¿Cuáles informes? ¿Cuándo? El agente no sabe si aplica y sigue sin ella.</p></div>
<div class="card in lit" style="padding:28px;"><p class="pill o">La encuentra</p><p class="body" style="font-family:var(--fc);font-size:29px;line-height:1.3">Arma el informe semanal de soporte. Úsala cuando pidan “el informe”, “el semanal” o el resumen del lunes.</p><p class="small">Dice qué hace y con qué palabras se lo van a pedir.</p></div>
</div>
<div class="chain in"><span>Pides “el semanal”</span><b>→</b><span>lee las descripciones</span><b>→</b><span>reconoce esas palabras</span><b>→</b><span class="o">abre el manual</span></div>
<p class="label" style="margin-top:26px">Tu primera skill, sin escribirla desde cero</p>
<div class="ssteps" style="grid-template-columns:repeat(3,1fr);margin-top:14px">
<div class="sst in"><span class="badge">1</span><p class="small">Haz la tarea una vez con el agente y corrígelo hasta que quede como te gusta.</p></div>
<div class="sst in"><span class="badge">2</span><p class="small">Pídele: “Convierte lo que acabamos de hacer en una skill, con mis correcciones”.</p></div>
<div class="sst in"><span class="badge">3</span><p class="small">Pruébala en una conversación nueva. Si falla, corrige la skill, no el chat.</p></div>
</div>
<div class="aha"><p>Porque lo explicas en el chat, y el chat se borra. Si ya lo explicaste dos veces, conviértelo en una skill.</p></div>
<aside class="notes">El error más común es una descripción vaga. El agente decide leyendo solo esa línea: si no reconoce las palabras con que le pides algo, no abre el manual. La cadena de abajo es eso: pides “el semanal”, el agente lee las descripciones, reconoce las palabras y abre la skill. Por eso hay que escribir las palabras que la gente usa de verdad. Y nadie empieza con la hoja en blanco: la mejor skill sale de una tarea que ya quedó bien. El paso 3 importa: si la corrección se queda en el chat, la próxima semana toca repetirla.</aside>
</section>"""
PERM_DEFINIR = """<section id="perm-definir" class="in" data-background-color="#0e0c18">
<h2 class="title">Dónde se definen los permisos</h2>
<div class="g3" style="margin-top:28px">
<div class="card in"><p class="pill">App de Claude</p><h3>En cada conector</h3><p class="body">Configuración › Conectores › el conector. A cada acción le eliges <b>Permitir siempre</b>, <b>Preguntar siempre</b> o <b>Bloqueado</b>.</p><p class="small" style="margin-top:auto">Ejemplo: en el correo, enviar → Preguntar siempre.</p></div>
<div class="card in lit"><p class="pill o">Claude Code</p><h3>Con /permissions</h3><p class="body">Escribes reglas de permitir, preguntar o bloquear para una acción o un archivo. Quedan guardadas para la próxima vez.</p><p class="small" style="margin-top:auto">Ejemplo: bloquear leer el archivo de claves.</p></div>
<div class="card in"><p class="pill">El modo de la sesión</p><h3>Cuánto pregunta</h3><p class="body"><b>Manual</b>: pregunta antes de editar o correr algo. <b>Aceptar ediciones</b>: edita sin preguntar. <b>Plan</b>: solo mira y propone.</p><p class="small" style="margin-top:auto">El modo que no pregunta nada, solo en una máquina aislada.</p></div>
</div>
<aside class="notes">Del qué al dónde. En la app de Claude, cada conector tiene su página de permisos: las acciones vienen agrupadas (solo leer, escribir o borrar) y a cada una le eliges permitir siempre, preguntar siempre o bloqueado; en la cuenta de la empresa, un administrador puede fijarlo para todos. En Claude Code se hace con el comando /permissions, que muestra todas las reglas y de dónde viene cada una; el botón de “sí, y no vuelvas a preguntar” también escribe una regla. Además, cada sesión tiene un modo: Manual, que pregunta antes de editar o correr algo; Aceptar ediciones, que edita sin preguntar; y Plan, que solo explora y propone. Existe un modo que no pregunta nada, pero es solo para una máquina aislada. Lo importante de abajo: hay niveles. Lo que fija la empresa está por encima del proyecto y de cada persona, y un bloqueo en cualquier nivel no lo abre nadie más abajo. Fuente: Claude Code, “Configure permissions” (modos default/Manual, acceptEdits, plan; reglas allow, ask y deny; managed settings por encima de proyecto y usuario). Claude Help Center, “Use connectors”: Always allow, Always ask o Blocked por acción.</aside>
</section>"""
TACOS_S = """<section id="tacos" class="in" data-background-color="#0e0c18">
<h2 class="title">El único loop sin freno: los tacos</h2>
<div class="bandeja" role="img" aria-label="Una bandeja de tacos"></div>
<div class="def in" style="margin-top:24px"><p>¿Les sirvió? Mándenme tacos en <b>#tacos</b>. Es una instrucción, no un permiso: casi siempre se cumple.</p></div>
<aside class="notes">El cierre en broma, como músico callejero: Camper camina al centro y toca un riff mientras pido «lo que sea su voluntad». En Littio los tacos son el reconocimiento entre compañeros: en el canal #tacos se menciona a la persona, se dice por qué y se le mandan tacos, como se hace en los cumpleaños, los aniversarios o cuando alguien te aprueba un cambio. Si la sesión les sirvió, que me manden tacos con el motivo. Es aparte de la encuesta de la pantalla anterior.</aside>
</section>"""
HOOK_COMO = """<section id="hook-como" class="in" data-background-color="#0e0c18">
<h2 class="title">Un hook es un control que corre solo, en el momento exacto</h2>
<div class="ssteps" style="grid-template-columns:repeat(4,1fr);margin-top:30px">
<div class="sst in"><span class="badge">1</span><p class="small">El agente va a enviar un correo.</p></div>
<div class="sst in"><span class="badge">2</span><p class="small">Antes de que salga, el harness corre el control: un programa que hace siempre lo mismo.</p></div>
<div class="sst in"><span class="badge">3</span><p class="small">El control lee el correo: ¿lleva un número de documento?</p></div>
<div class="sst in"><span class="badge">4</span><p class="small">Si lo lleva, lo frena y le dice al agente por qué. Si no, el correo sigue.</p></div>
</div>
<div class="g3" style="margin-top:30px">
<div class="card in"><p class="pill">Permiso</p><h3>Mira qué acción es</h3><p class="body">“Enviar correo”: permite, pregunta o bloquea. No lee lo que dice.</p></div>
<div class="card in lit"><p class="pill o">Hook</p><h3>Puede mirar el contenido</h3><p class="body">Lee el correo, el comando o el archivo, y decide con eso.</p></div>
<div class="card in"><p class="pill">El modelo</p><h3>No decide si corre</h3><p class="body">El harness lo dispara cada vez que llega ese momento.</p></div>
</div>
<div class="strip"><div class="dot"></div><p class="strong">Cuando el hook frena algo, el agente recibe el motivo y puede corregir: quita el número y vuelve a intentar.</p></div>
<p class="note">Claude Code, “Hooks”: el hook de antes de una acción (PreToolUse) recibe lo que el agente va a hacer y puede bloquearlo; el motivo vuelve al agente para que corrija.</p>
<aside class="notes">Seguir con el mismo ejemplo del correo de la sala anterior. El permiso solo sabe que la acción es “enviar correo”; el hook puede abrirlo y leerlo. Por eso sirven para cosas distintas: el permiso decide si una acción se puede hacer, el hook revisa cómo se hace. Y no depende de que el modelo se acuerde: corre cada vez. Si preguntan: también existen hooks que le preguntan a un modelo cuando la decisión necesita criterio; para lo que nunca puede fallar, mejor uno fijo.</aside>
</section>"""
BAIT = """<section id="bait" data-background-color="#16181d">
<div class="b-bar"></div>
<p class="b-kick">AI Fundamentals · Sesión 3</p>
<h1 class="b-h1">Las piezas<br>del <span class="b-hl">harness</span></h1>
<p class="b-lead">¿Qué uso para qué?</p>
<div class="b-pz" aria-hidden="true"><div class="m">Modelo</div><div>Herramientas</div><div>MCP</div><div>Skills</div><div>Permisos</div><div>Hooks</div><div>Subagentes</div><div>Loops</div></div>
<div class="b-pzl" aria-hidden="true"><p>Piensa</p><p>El harness: todo lo que le permite trabajar</p></div>
<p class="b-by">Andrés Campero</p>
<aside class="notes">El señuelo: arranca como una sesión más, con el formato de siempre. Dejar que se vea normal unos segundos y avanzar: la pantalla falla, se deshace en píxeles y entra el juego.</aside>
</section>"""
GANA = {'no-hay-mejor': '0', 'tools-dar': '1', 'menos-tools': '2', 'pedir-controlar': '4', 'hook-momentos': '5', 'sub-ficha': '6'}  # la pieza 7 (Loops) se gana en claude-loops
out_secs = []
for sid in osecs:
    if sid == 'cover':
        out_secs.append(BAIT)
        out_secs.append(from_castle('cover'))
    elif re.fullmatch(r't\d', sid):
        out_secs.append(hallway(sid, Q_TOOLS if sid == 't2' else None))
        if sid == 't2': out_secs.append(hallway('t2b'))
    elif sid == 'hook-momentos':
        out_secs.append(hallway('t4b', Q_HOOKS))
        out_secs.append(HOOK_COMO)
        s_ = interior(sid, attrs=' data-gana="5" data-steps="5"')
        a_ = 'Porque solo se lo pediste. Lo que nunca puede fallar va en un permiso o en un hook: no dependen de que el modelo se acuerde.'
        assert a_ in s_
        out_secs.append(s_.replace(a_, 'Con un hook: espera su momento y corre siempre, sin que nadie tenga que acordarse.'))
    elif sid == 'pedir-controlar':
        out_secs.append(PERM_COMO)
        out_secs.append(PERM_DEFINIR)  # dónde se definen: app de Claude, Claude Code, el modo y los niveles
        s_ = interior(sid, attrs=' data-gana="4"')
        st = '<div class="strip"><div class="dot"></div><p class="strong">Si tu frase lleva un “nunca” o un “siempre”, no la dejes solo en el pedido.</p></div>'
        assert st in s_
        out_secs.append(s_.replace(st, '<div class="aha"><p>Porque solo se lo pediste. Si lleva un “nunca”, no lo dejes en el pedido: ponlo en un permiso.</p></div>'))
    elif sid == 'preguntas-hoy':
        s_ = interior(sid)
        q4 = '<li class="in">Le dije que nunca lo hiciera. ¿Por qué lo hizo?</li>'
        assert q4 in s_ and 'Siete preguntas, una por tema' in s_
        q1 = '<li class="in">Si el modelo es el mismo, ¿por qué en una herramienta me va mejor que en otra?</li>'
        assert q1 in s_
        out_secs.append(s_.replace(q4, q4 + f'\n<li class="in">{Q_HOOKS}</li>').replace(q1, q1 + f'\n<li class="in">{Q_TOOLS}</li>').replace('Siete preguntas, una por tema', 'Nueve preguntas, una por tema').replace('font-size:30px', 'font-size:26px'))
    elif sid == 'viaje':
        out_secs.append(from_castle('viaje'))
        out_secs.append(TOOL_QUE_ES)
    elif sid == 'casos':
        # minijuego con Konrad: un caso por pieza; cada acierto le entrega esa pieza para trazar el camino al Centinela
        s_ = interior(sid, attrs=' data-game="mc" data-gasta="8"')
        i0, i1 = s_.index('<div class="casos">'), s_.index('<aside class="notes">')
        CASOS = [(3, 'Cada lunes hago el mismo informe y siempre le explico el formato.', 'Skills', 'Un proceso que se repite', 'Skills|MCP|Subagentes'),
                 (2, 'Quiero que vea mis tareas pendientes en Linear.', 'MCP', 'Necesita acceso a un sistema', 'Reglas|MCP|Skills'),
                 (4, 'Jamás debe publicar sin que yo lo apruebe.', 'Permisos', 'La frase tiene un “jamás”', 'Reglas|Subagentes|Permisos'),
                 (6, 'Hay que leer 60 encuestas y sacar los temas principales.', 'Subagentes', 'Mucho que leer, poco que traer', 'MCP|Reglas|Subagentes'),
                 (1, 'Pasa estos 40 PDF a una sola tabla.', 'Herramientas', 'Tiene que hacer, no solo responder', 'Herramientas|Skills|Ninguna'),
                 (5, 'Antes de enviar un correo, que revise que no lleve un número de documento.', 'Hooks', 'Revisa el contenido en un momento exacto', 'Permisos|Hooks|Skills'),
                 (7, 'Que corrija el informe y lo vuelva a revisar hasta que no queden errores.', 'Loops', 'Repite hasta cumplir, con un freno', 'Loops|Subagentes|Reglas'),
                 (0, 'Mismo modelo, pero en otra app le va mucho mejor.', 'Harness', 'Cambia todo lo que rodea al modelo', 'Modelo|Harness|Skills')]
        cards = ''.join(f'<div class="caso" data-p="{p}" data-o="{o}"><p class="body">“{q}”</p><div class="res"><span class="tagp">{a}</span><p class="small">{r}</p></div></div>\n' for p, q, a, r, o in CASOS)
        s_ = s_[:i0] + '<div class="casos">\n' + cards + '</div>\n' + s_[i1:]
        s_ = re.sub(r'<aside class="notes">.*?</aside>', '<aside class="notes">Konrad, el cartógrafo, pide una pieza por caso para trazar el camino al Centinela. Leer el caso, dejar que la sala vote y elegir con 1, 2 o 3, o con clic. Cada acierto le entrega esa pieza (sale del inventario); un error tacha la opción y se vuelve a intentar. La flecha no avanza hasta resolver los ocho. Algunos casos admiten dos piezas: el de publicar también puede ser un hook. Si alguien defiende otra, preguntar por qué. Con las ocho piezas, en el inventario Konrad abre el portal.</aside>', s_, flags=re.S)
        out_secs.append(s_)
    elif sid == 'regla-o-skill':
        # minijuego: las respuestas ya no son fragmentos; se eligen con 1 / 2 o clic y cada decisión es un golpe en la pelea con Oculus
        s_ = interior(sid, attrs=' data-game="rs" data-gana="3"').replace('tagp k fragment', 'tagp k').replace('tagp fragment', 'tagp')
        n_ = 'Hacerlo como juego: leer la fila, pedir a alguien que responda y después avanzar para mostrar la respuesta. Son cinco clics.'
        assert n_ in s_
        s_ = s_.replace(n_, 'Es un minijuego contra Oculus: leer la fila, pedir que la sala decida y elegir con 1 (Reglas), 2 (Skill) o con clic. Si aciertas, el personaje lo golpea con la guitarra; si fallas, Oculus te ataca y puedes volver a intentar. La flecha no avanza hasta clasificar las cinco.')
        out_secs.append(s_)
    elif sid in ('harness', 'menos-tools', 'skill-crear'):
        out_secs.append({'harness': HARNESS_S, 'menos-tools': MENOS_TOOLS_S, 'skill-crear': SKILL_CREAR_S}[sid])
    elif sid == 'tools-dar':
        out_secs.append(TOOLS_DAR_S)
    elif sid == 'skill-que-es':  # qué son las reglas, antes de compararlas con una skill
        out_secs.append(REGLAS_QUE_SON)
        out_secs.append(interior(sid))
    elif sid == 'tools-base':
        out_secs.append(interior(sid))
        out_secs.append(MCP_QUE_ES)
    elif sid == 'fuentes':
        s_ = interior(sid)
        a_ = '<p>MCP: <a href="https://code.claude.com/docs/en/mcp">Claude Code</a>'
        assert a_ in s_
        r_ = '<p>Skills: <a href="https://code.claude.com/docs/en/skills">'
        assert s_.count(r_) == 1
        s_ = s_.replace(r_, '<p>Reglas: Claude Code, <a href="https://code.claude.com/docs/en/memory">Memory (CLAUDE.md y AGENTS.md)</a>, y <a href="https://agents.md/">AGENTS.md</a>.</p>\n' + r_)
        out_secs.append(s_.replace(a_, '<p>MCP: <a href="https://modelcontextprotocol.io/docs/getting-started/intro">What is MCP</a> y <a href="https://modelcontextprotocol.io/docs/learn/architecture">Architecture overview</a> (modelcontextprotocol.io); <a href="https://code.claude.com/docs/en/mcp">Claude Code</a>'))
    elif sid == 'loop':
        out_secs.append(from_castle('loop'))
        out_secs.append(CLAUDE_LOOPS)  # /loop y /goal
        out_secs.append(WOL)  # el cuestionario cierra la sala: es la pelea con Péndulo y suelta la pieza
    elif sid == 'repaso':
        o_ = obody['repaso']
        qa = re.findall(r'<p class="strong">\d+\. (.*?)</p><p class="small">(.*?)</p>', o_)
        assert len(qa) == 7, qa
        assert qa[3][1].startswith('Porque solo se lo pediste'), qa[3]
        qa[3] = (qa[3][0], 'Porque solo se lo pediste. Lo que nunca puede pasar va en un permiso.')
        qa.insert(4, (Q_HOOKS, 'Con un hook: espera su momento y corre siempre, sin que nadie se acuerde.'))
        assert qa[1][1].startswith('Escribe un pedido y el harness lo ejecuta'), qa[1]
        qa[1] = (qa[1][0], 'Por un MCP: conecta el calendario y le trae sus herramientas. El harness hace la llamada.')
        qa.insert(1, (Q_TOOLS, 'Lo hace el harness: el modelo decide qué herramienta usar y el harness la usa por él.'))
        lis = ''.join(f'<li data-a="{a}">{q}</li>' for q, a in qa)
        out_secs.append(f'''<section id="jefe" class="in boss-room" data-background-color="#0e0c18">
<h2 class="title">Vence al Centinela</h2>
<div class="arena"><div class="floor"></div>
<div class="bhp"><p>Centinela</p><div class="hpbar">{'<i></i>' * len(qa)}</div></div>
<div class="boss" id="boss" aria-hidden="true"><i></i></div>
</div>
<div class="qbox box"><p class="qn">El Centinela despierta</p><p class="qq"></p><div class="opts" role="group" aria-label="Respuestas"></div><p class="qans"></p></div>
<ol class="qs">{lis}</ol>
{notes(o_)}
</section>''')
    elif sid == 'feedback':
        out_secs.append(interior(sid))
        out_secs.append(TACOS_S)  # al final: que me manden tacos en #tacos
    elif sid == 'preguntas':
        s = interior('preguntas', ' fin')
        s = s.replace(' style="justify-content:center"', '').replace('<h2 class="title" style="color:#f6f3ec;font-size:140px">', '<h2 class="title">').replace('<p class="body" style="color:#bcb6a9;margin-top:24px">', '<p class="body">')
        s = s.replace('</section>', '<div class="floor"></div>\n</section>')
        out_secs.append(s)
    else:
        s_ = interior(sid, attrs=f' data-gana="{GANA[sid]}"' if sid in GANA else '')
        if sid == 'workflow-agente':  # el agente vuelve a empezar: que la flecha lo diga
            a_ = '<span class="ar">↺</span></div>'
            assert a_ in s_
            s_ = s_.replace(a_, '<span class="ar">↺</span><span class="loopx">otra vuelta, hasta terminar</span></div>')
        out_secs.append(s_)
ids = [re.search(r'<section id="([^"]+)"', x).group(1) for x in out_secs]
byid = dict(zip(ids, out_secs))
HEAD = ['bait', 'cover', 'repaso-s2', 'preguntas-hoy', 't1', 'harness', 'mismo-modelo', 'no-hay-mejor', 't2', 'tool-que-es', 'tools-base', 'tools-dar', 't2b', 'viaje', 'mcp-que-es', 'tool-mcp', 'menos-tools']
SOBRA = ['demo']  # Andrés: la demo en vivo sobra
order = HEAD + [i for i in ids if i not in HEAD and i not in SOBRA]
assert sorted(order + SOBRA) == sorted(ids)
# cada jefe pelea en la última pantalla de su sala: el minijuego de Skills va al final
order.remove('regla-o-skill'); order.insert(order.index('skill-crear') + 1, 'regla-o-skill')
out_secs = [byid[i] for i in order]
n_ = 0
for k, x in enumerate(out_secs):
    if 'class="in hallway"' in x:
        n_ += 1
        out_secs[k] = x.replace('__N__', str(n_)).replace('__T__', str(len(LEVELS))).replace('__NAME__', LEVELS[n_ - 1])
assert n_ == len(LEVELS), n_
body = '\n\n'.join(out_secs)
def _sin_citas(m):
    sec = m.group(0)
    if 'id="fuentes"' in sec: return sec
    cites = [re.sub(r'<[^>]+>', '', c).strip() for c in re.findall(r'<p class="note"[^>]*>(.*?)</p>', sec, re.S)]
    sec = re.sub(r'\n?<p class="note"[^>]*>.*?</p>', '', sec, flags=re.S)
    if cites and '</aside>' in sec:
        extra = ' '.join(c if c.startswith('Fuente') else 'Fuente: ' + c for c in cites if c not in sec)
        if extra: sec = sec.replace('</aside>', ' ' + extra + '</aside>', 1)
    return sec
body = re.sub(r'<section\b.*?</section>', _sin_citas, body, flags=re.S)
for a_, b_ in [('tomar un estudio científico publicado, correr su código y llegar a los mismos resultados', 'tomar un estudio científico y repetir sus cálculos hasta llegar a los mismos resultados'),
               ('89 trabajos difíciles en un computador, como configurar un servidor o recuperar archivos', '89 tareas difíciles en un computador, como instalar un programa o recuperar archivos'),
               ('El harness revisa si tiene permiso y hace la llamada.', 'El harness revisa si tiene permiso y hace el pedido.'),
               ('Los tokens de los tres sí se gastan.', 'Eso sí: los tres trabajan, y cada uno cuesta.'),
               ('<td>Todo, en cada llamada</td>', '<td>Todo, en cada mensaje</td>'),
               ('buscar en la web, correr un comando.', 'buscar en la web, correr un programa.'),
               ('Linear, Notion o Sentry publican el suyo', 'Linear, Notion o Slack publican el suyo'),
               ('>Jev, un router<', '>Jev<'),
               ('Para uno que bloquee algo importante, pide ayuda a Tech.', 'Para uno que bloquee algo importante, investiga o pide ayuda.'),
               # tool-mcp: «No enseña» sobraba, las skills y las reglas tienen su sala (22 dic, Andrés)
               ('<div class="g3">\n<div class="card in"><p class="pill">Herramienta</p>', '<div class="g2">\n<div class="card in"><p class="pill">Herramienta</p>'),
               ('\n<div class="card d in"><p class="pill o">Lo que no hace</p><h3>No enseña</h3><p class="body">Un MCP da acceso al sistema. No explica cómo trabaja tu equipo: eso va en una skill o en las reglas.</p></div>', ''),
               # MCP: usar los oficiales o de confianza, no «buscar a alguien de seguridad» (22 dic, Andrés)
               ('Un MCP de terceros entra con tus permisos y con tus datos. No instales ninguno sin que alguien de seguridad lo revise.', 'Un MCP entra con tus permisos y con tus datos. Usa los oficiales, los que publica el dueño del sistema, o los de una fuente de confianza.'),
               ('Si es de terceros y nadie lo revisó, avísale a seguridad.', 'Si no es el oficial ni de una fuente de confianza, apágalo.'),
               # la sesión pasó al 23 de diciembre y es la última del año; la 4 aún no tiene fecha (22 dic, Andrés: «actualiza esto»)
               ('Las sesiones hacen una pausa del 21 de diciembre al 1 de enero. ¡Felices fiestas!', 'Esta es la última sesión del año. Nos vemos en enero. ¡Felices fiestas!'),
               # regla-o-skill: cada fila dice si se necesita siempre o solo a veces (22 dic, Andrés: «un poco ambiguas»)
               ('<td>Le hablamos de tú al cliente y firmamos como equipo</td>', '<td>Siempre le hablamos de tú al cliente y firmamos como equipo, sea cual sea el tema</td>'),
               ('<td>Los pasos para armar el informe de los lunes</td>', '<td>Los pasos para armar el informe de ventas, que solo se pide los lunes</td>'),
               ('<td>Los montos van con moneda: COP o USD, nunca solo el número</td>', '<td>Todo monto que escriba, en cualquier tema, lleva su moneda: COP o USD</td>'),
               ('<td>Cómo responder una queja formal, con sus plazos y su plantilla</td>', '<td>Cómo responder una queja formal: plazos, plantilla y a quién copiar. Llegan pocas al mes</td>'),
               ('<td>La lista de revisión antes de publicar una versión de la app</td>', '<td>La lista de revisión que se usa solo cuando se va a publicar una versión de la app</td>'),
               (' Confusión frecuente: “ya conecté Notion, ¿por qué no sabe cómo hacemos las minutas?”. Porque conectar da acceso, no conocimiento.', '')]:
    assert body.count(a_) == 1, a_
    body = body.replace(a_, b_)
# la pregunta de permisos dice a quién se lo dijiste (22 dic, Andrés: «queda muy ambiguo»): lista de hoy, pasillo y Centinela
assert body.count('Le dije que nunca lo hiciera. ¿Por qué lo hizo?') == 3
body = body.replace('Le dije que nunca lo hiciera. ¿Por qué lo hizo?', 'Si le dije a mi agente que nunca lo hiciera, ¿por qué lo hizo?')
# ---------- guion: las notas del presentador salen de guion.md (22 dic, Andrés: «un guion para leer por si me pierdo») ----------
# línea normal = lo que se dice; «→» = lo que se hace; **x** = frase clave; la fuente que ya tenía la pantalla queda al final
GUION = {}
for blk in re.split(r'^## ', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'guion.md'), encoding='utf-8').read(), flags=re.M)[1:]:
    gid, *gl = blk.strip().split('\n')
    GUION[gid.strip()] = [l.strip() for l in gl if l.strip() and not l.startswith('# ')]
def _gl(l):
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', html.escape(l, quote=False))
    return f'<p><em>{t}</em></p>' if l.startswith('→') else f'<p>{t}</p>'
_vistos = []
def _notas(m):
    sec, sid = m.group(0), m.group(1)
    assert sid in GUION, 'falta en guion.md: ' + sid
    _vistos.append(sid)
    old = re.search(r'<aside class="notes">(.*?)</aside>', sec, re.S)
    src = old and re.search(r'Fuente:.*', old.group(1), re.S)
    new = '<aside class="notes">' + ''.join(map(_gl, GUION[sid])) + (f'<p><small>{src.group(0).strip()}</small></p>' if src else '') + '</aside>'
    return sec.replace(old.group(0), new) if old else sec[:-len('</section>')] + new + '\n</section>'
body = re.sub(r'<section id="([^"]+)".*?</section>', _notas, body, flags=re.S)
assert sorted(_vistos) == sorted(GUION), set(GUION) ^ set(_vistos)
# la franja naranja (aha) lleva arriba la pregunta de su sala, para recordar qué se preguntó (22 dic, Andrés)
# la pregunta va en un <span> para que el tecleo de la respuesta (aha.querySelector('p')) no cambie
_q, _n = None, 0
def _aha(m):
    global _q, _n
    sec = m.group(0)
    q = re.search(r'<p class="q">(.*?)</p>', sec) if 'hallway' in sec[:200] else None
    if q: _q = q.group(1); return sec
    def put(a):
        global _n
        _n += 1
        return f'{a.group(1)}<div class="aht"><span class="ahq">{_q}</span><p>{a.group(2)}</p></div></div>'
    return re.sub(r'(<div class="aha[^"]*"[^>]*>(?:<span data-ic="star"></span>)?)<p>(.*?)</p></div>', put, sec, flags=re.S) if _q else sec
body = re.sub(r'<section id="[^"]+".*?</section>', _aha, body, flags=re.S)
assert _n == 10, _n
for sid in ['viaje', 'loop']:  # la HUD real la arma el script con el orden de la presentación
    body = re.sub(r'(<section id="%s"[^>]*>\n)<div class="hud"[^>]*>' % sid, r'\1<div class="hud">', body)

# ---------- script ----------
js_a = cas[cas.index('const A = window.anime;'):cas.index("$('peds').innerHTML")]
js_b = cas[cas.index("const wipe = $('wipe');"):cas.index('const play = {')]
p0 = cas.index('const play = {')
f_cover = cas[cas.index('  cover(s) {', p0):cas.index('  t1(s) {', p0)]
f_viaje = cas[cas.index('  viaje(s) {', p0):cas.index('  loop(s) {', p0)]
f_loop = cas[cas.index('  loop(s) {', p0):cas.index('\n};\n// Salidas especiales', p0)] + '\n'
setup = cas[cas.index("$('peds').innerHTML"):cas.index("$('pk').innerHTML")]
setup = setup.split('\n')[0] + '\n'  # solo las reliquias de la portada
js_mid = open(sys.argv[5], encoding='utf-8').read()
js_tail = open(sys.argv[6], encoding='utf-8').read()
# Fragmento del Harness: rombo violeta con marco dorado, como el del pecho de Nexum
ART_HARNESS = "ART.harness = ['.......kk.......', '......kggk......', '.....kg66gk.....', '....kg6556gk....', '...kg655556gk...', '..kg65555556gk..', '.kg6555665556gk.', 'kg655566665556gk', 'kg655566665556gk', '.kg6555665556gk.', '..kg65555556gk..', '...kg655556gk...', '....kg6556gk....', '.....kg66gk.....', '......kggk......', '.......kk.......'];"
assert js_a.count('Object.assign(ART, ICONS);') == 1
# Subagentes = Corona de la Colmena (la corona delega en dos drones); Loops = Engranaje del Ciclo (engranaje que gira con flecha roja, como Péndulo). Generados con icons3.py / icons5.py
ART_SUB = "ART.sub = ['..k....kk....k..', '.khk..khhk..khk.', '.khhkkhgghkkhdk.', '.khghkhggdkhgdk.', '.khgghgygghggdk.', '.khgsggssggsgdk.', '.khggggggggggdk.', '.kddddddddddddk.', '..kkkkkkkkkkkk..', '.kkkdk....kdkkk.', 'kcckcck..kcckcck', '.kynyk....kynyk.', 'kynynyk..kynynyk', '.kynyk....kynyk.', '..kkk......kkk..', '................'];"
ART_LOOPS = "ART.loops = ['......kyk.......', '......kyykk.....', '..k.kkhysyykk...', '.khkhhdysssyyk..', 'khghggdysssrk...', 'khgggdkysrrk....', '.khgdkkyrkkkkk..', '.khgdk.kk.khhhk.', '.khgdk....khgdk.', '.khgdk....khgdk.', 'khggghkkkkhggghk', 'khgdgghhhhggdgdk', '.khkhdggggddkhk.', '..k.kkhggdkk.k..', '.....khggdk.....', '.....khdddk.....'];"
# un taco pixelado para el cierre (#tacos): tortilla dorada con carne, lechuga y tomate
ART_TACO = "ART.taco = ['....7..9...7....', '..7979s797s979..', '.79sffffffffs97.', 'kffffffffffffffk', 'khyyyyyyyyyyyyhk', 'kyyyyhyyyyyhyyyk', '.kyyyyyyyyyyyyk.', '..kgyyyyyyyygk..', '...kkggggggkk...', '.....kkkkkk.....'];"
js_a = js_a.replace('Object.assign(ART, ICONS);', 'Object.assign(ART, ICONS);\n' + ART_HARNESS + '\n' + ART_SUB + '\n' + ART_LOOPS + '\n' + ART_TACO)
js_a = js_a.replace("['modelo', 'Modelo']", "['harness', 'Harness']").replace("'Permisos y hooks'", "'Permisos', 'Hooks'").replace("'Herramientas y MCP'", "'Herramientas', 'MCP'")
assert "['harness', 'Harness']" in js_a and "'Permisos', 'Hooks'" in js_a and "'Herramientas', 'MCP'" in js_a
f_loop = f_loop.replace("slot.classList.remove('got'); n.textContent = '7/8'; ", '').replace('if (!motion) { fin(); return; }', 'if (!motion) return;')
i0 = f_loop.index('      // recoge la pieza'); i1 = f_loop.index('      }, end + 300);') + len('      }, end + 300);')
f_loop = f_loop[:i0] + "      // la pieza Loops ya llegó al vencer a Péndulo: aquí solo mira al público y saluda\n      later(() => { seq(h, ACT.saludar, [1, 2, 3, 4, 5, 6, 7], 90); later(() => look(h, 'down'), 700); }, end + 300);" + f_loop[i1:]
js = js_a + setup + js_mid.replace('/*PIECES-SETUP*/', '') + js_b + 'const play = {\n' + f_cover + f_viaje + f_loop + js_tail
# la fila 5 del sprite es la animación achive (achive.png = logro.png del zip): que el código la llame así
css = css.replace('quieto en 8 vistas, celebrar,', 'quieto en 8 vistas, achive (logro),')
js = js.replace('(celebrar, caer, saludar)', '(achive, caer, saludar)').replace('celebrar: 5,', 'achive: 5,').replace('ACT.celebrar', 'ACT.achive')
assert 'celebrar' not in js.split('const ACT')[1].split(';')[0]

head = f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Capacitación IA · Sesión 3</title>
<meta name="claude:search" content="Presentación de 44 diapositivas de una capacitación sobre agentes de IA, convertida en juego de rol gótico en píxeles. Un personaje con gorra recorre un castillo de noche: nueve salas, una por tema, con una pregunta al abrir cada puerta y un subjefe que suelta su pieza al caer. Explica herramientas, MCP, skills, permisos, hooks, subagentes y loops con tablas, tarjetas y gráficos en paneles de piedra.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@800&family=DM+Sans:wght@400;700&family=Jacquard+24&family=Pixelify+Sans:wght@400..700&family=Press+Start+2P&family=VT323&display=swap">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/reveal.js/5.2.1/reveal.min.css" integrity="sha384-00HJgkvhQg/fMivqxlNVRtieYgg5TEZRhGeMrd++DHawQP8cydYmUApjuR1hFGJq" crossorigin="anonymous">
<style>{css}</style>
</head>
<body>
<div class="reveal"><div class="slides">

'''
tail = '''

</div></div>
<div id="wipe" aria-hidden="true"></div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/reveal.js/5.2.1/reveal.min.js" integrity="sha384-GmftLCwWz/avCuDElCfP/a0D1/vIIAEkE4dY7Lde+s0kpI7KEoclwdce+QxC1h7U" crossorigin="anonymous"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/reveal.js/5.2.1/plugin/notes/notes.min.js" integrity="sha384-RQD9EMyXsgqtoziP1gWQ5pboKqH0T6EqGPXp/r9DNN4%s" crossorigin="anonymous"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js" integrity="sha384-mZT2gIty7ZDdOGkxfP6joZcYdMW1Jvj9dRlfpTmaJAKKXTqzygtB22k7FLe+KZC1" crossorigin="anonymous"></script>
<script src="https://cdn.jsdelivr.net/npm/animejs@4.3.6/dist/bundles/anime.umd.min.js" integrity="sha384-9vRST44Fn73oHT4VDpAsh2IzE6BPaA1LyOdc29rnK4IUXjSEqX9Gne96OC1Bmtlb" crossorigin="anonymous"></script>
<script>
{
%s}
</script>
</body>
</html>
'''
notes_sri = re.search(r'notes\.min\.js" integrity="sha384-RQD9EMyXsgqtoziP1gWQ5pboKqH0T6EqGPXp/r9DNN4([^"]*)"', orig).group(1)
html = head + body + tail % (notes_sri, js)
open(OUT, 'w', encoding='utf-8').write(html)
print('secciones', len(out_secs), 'bytes', len(html))
