# Guion de la sesión 3: las notas del presentador salen de aquí al correr build-deck.py.
# Cada bloque "## id" es una pantalla. Línea normal: lo que dices. Línea con "→": lo que haces o lo que pasa con la flecha.
# **texto**: la frase clave, sale resaltada. Las fuentes de cada pantalla se agregan solas al final de sus notas.

## bait
Bienvenidos a la sesión 3 de AI Fundamentals: las piezas del harness.
→ Deja la portada unos segundos, como si fuera una sesión más. Con la flecha, la pantalla falla y entra el juego.

## cover
Hoy la sesión es un juego. Este castillo tiene nueve salas, una por cada pieza del harness, y al final nos espera un jefe.
La pieza naranja es el modelo, lo que vimos en la sesión 1. Las otras siete son el harness.
**Hoy vemos para qué sirve cada pieza y cómo saber cuál necesitan.**

## repaso-s2
Antes de entrar, tres ideas de la semana pasada.
Uno: el contexto es una mesa. El modelo solo ve lo que está encima, y la mesa tiene un tamaño fijo.
Dos: la memoria es un archivo. El modelo no recuerda; en cada sesión vuelve a leer las reglas que le dejaron escritas.
Tres: más no es mejor. Lo que sobra en la mesa distrae.
**Cada pieza de hoy la vamos a medir con la misma pregunta: cuánto ocupa en la mesa.**

## preguntas-hoy
Estas son las nueve preguntas de hoy, una por sala.
→ Léelas en voz alta.
¿A quién le ha pasado tener que explicarle lo mismo al agente cada semana? ¿O que hiciera algo que le dijeron que nunca hiciera?
→ Casi siempre levantan la mano todos.
Cada sala abre con su pregunta y cierra con la respuesta en naranja. Al final las repasamos todas contra el jefe.

## t1
Sala 1: el harness.
La pregunta: **si el modelo es el mismo, ¿por qué en una herramienta me va mejor que en otra?**
Piénsenla unos segundos.
→ Silencio. Pide una o dos respuestas rápidas y no las corrijas: la respuesta llega al final de la sala.

## harness
¿Qué es el harness?
El modelo piensa y escribe: entiende lo que le piden y decide qué hacer. Pero solo no puede abrir un archivo ni mandar un correo.
El harness es todo lo que lo rodea: le da manos, accesos, manuales y reglas. Claude Code, Cursor y Codex son harnesses.
Piensen en alguien muy capaz en su primer día: sin computador, sin accesos y sin manuales, solo puede conversar.
**El harness es su puesto de trabajo.** Hoy lo armamos pieza por pieza: cada sala del castillo es una pieza.

## mismo-modelo
Esto lo midió Princeton. La prueba: tomar un estudio científico y repetir sus cálculos hasta llegar a los mismos resultados.
El modelo fue el mismo en los dos casos, Claude Opus 4.5. Con un harness resolvió el 42 %; con Claude Code, el 78 %.
Y además costó menos: 169 dólares contra 87.
**Cuando algo no sale, no siempre es que la IA no sirve para eso: a veces es el equipo que le dieron.**
→ Si preguntan por el 95 %: es el mismo resultado revisado a mano por los autores. Con el 42 % no lo hicieron, así que la comparación justa es 42 contra 78.

## no-hay-mejor
Pero ojo: esto no es «usen Claude Code y ya».
Otra prueba: 89 tareas difíciles en un computador. Cada par de barras es el mismo modelo con dos harnesses.
Aquí el mismo Opus 4.5 salió un poco mejor con otro harness.
**Las piezas importan mucho, y el modelo suele importar todavía más.**
Los nombres raros son harnesses de investigación; no hay que aprendérselos.
→ Nexum, el jefe de la sala, ya está esperando. Una flecha: ataca y Camper le responde; el golpe final sale solo. Otra flecha: siguiente sala.

## t2
Sala 2: herramientas.
La pregunta: **si el modelo solo escribe texto, ¿quién hace el trabajo?**
Piénsenla unos segundos.
→ Silencio. Pide una o dos respuestas rápidas y no las corrijas: la respuesta llega al final de la sala.

## tool-que-es
Abramos la caja negra. Una herramienta es una ficha con tres cosas: el nombre, para qué sirve y qué datos necesita.
Uno: el harness le muestra al modelo las fichas que tiene.
Dos: el modelo escoge una y llena los datos. No la ejecuta: solo escribe el pedido.
Tres: el harness la ejecuta y le devuelve el resultado como texto.
**El modelo no toca nada: llena formularios.**
Y escoge leyendo el «para qué». Si dos fichas se parecen o una está mal descrita, toma la equivocada. Eso lo retomamos más adelante.

## tools-base
Estas son las herramientas que vienen de fábrica, antes de conectar nada.
→ Lee dos o tres ejemplos: «Resume este contrato en cinco puntos», «Pasa estos 40 PDF a una sola tabla», «¿Qué cambió en esta norma este año?».
Fíjense en la etiqueta. Mirar no daña nada, por eso no pregunta. Editar, correr programas y salir a internet pueden tener consecuencias, por eso piden permiso.
**No tienen que nombrar la herramienta: el agente escoge según lo que le pidan.**
→ Si preguntan por Excel o Word: también puede, los abre con un programa desde la terminal. En la app de Claude la lista es más corta y depende de lo que tengan activado.

## tools-dar
La pregunta práctica: quiero que haga algo y no puede. ¿Qué le falta? Hay tres formas de dárselo.
Uno: si ya existe un programa para eso, el agente lo usa como lo usarían ustedes.
Dos: si es un sistema con su cuenta, como Slack o el calendario, se conecta con un MCP. Esa es la sala siguiente.
Tres: si es un cálculo que repiten, que lo fabrique una vez como script, y cada lunes solo lo corre.
Cuando el agente pregunte si puede correr algo, lean la línea. Si no la entienden, pídanle que la explique antes de aceptar.
Respuesta de la sala: **lo hace el harness. El modelo decide qué herramienta usar y el harness la usa por él.**
→ Brasa, jefe de la sala: una flecha para el ataque; el golpe final sale solo. Esta sala entrega una pieza.

## t2b
Sala 3: MCP.
La pregunta: **¿cómo llega a mi calendario un modelo que solo escribe texto?**
Piénsenla unos segundos.
→ Silencio. Pide una o dos respuestas rápidas y no las corrijas: la respuesta llega al final de la sala.

## viaje
Le preguntan al agente por su día, y la pregunta hace este viaje. Vamos paso a paso.
→ Cada flecha avanza un paso.
Uno: el modelo no ve su calendario; pide verlo.
Dos: el harness revisa si tiene permiso y hace el pedido.
Tres: el MCP lo traduce a lo que entiende el calendario.
Cuatro: el calendario devuelve las reuniones.
Cinco: el modelo las lee y les responde: «Mañana tienen tres reuniones».
**El modelo nunca toca su calendario. Escribe un pedido, y el harness lo ejecuta con sus permisos.** Si ustedes no pueden ver un calendario, el agente tampoco.

## mcp-que-es
Ahora sí, el MCP. Es un programa que publica el dueño de un sistema, por ejemplo Linear, con las funciones de ese sistema: buscar tareas, crear una, comentar.
Cuando lo conectan, el agente le pide esa lista y la suma a su menú. Si lo desconectan, se van.
**Se escribe una vez y sirve en Claude, Cursor o Codex, como un cargador USB-C sirve para cualquier teléfono.**
Los remotos viven en el servicio y les piden iniciar sesión: por eso el agente entra con su cuenta. Los locales corren en su computador.
En la app de Claude a esto se le llama conector.

## tool-mcp
Para no confundirlos: una herramienta es una acción, como leer un archivo. Un MCP es un enchufe que conecta un sistema y trae varias herramientas.
**Un MCP entra con sus permisos y con sus datos. Usen los oficiales, los que publica el dueño del sistema, o los de una fuente de confianza.**
Linear, Notion y Slack publican el suyo; en la app de Claude están en la lista de conectores. La seguridad completa la vemos en la sesión 5.

## menos-tools
El dato fuerte de la sala: GitHub le quitó herramientas a su asistente Copilot. Tenía 40 y lo dejó con 13.
Y le fue mejor: resolvió entre 2 y 5 tareas más de cada 100, y respondió más rápido.
¿Por qué? **Entre muchas herramientas parecidas, es más fácil tomar la equivocada.**
Una corrección a la sesión 2: hoy Claude Code y Codex cargan solo los nombres, así que el espacio importa menos. Pero escoger bien sigue siendo difícil, y cada conexión es un acceso más a sus datos.
Respuesta de la sala: **escribe un pedido y el harness lo ejecuta; el MCP es la conexión. Conecten solo lo que usan.**
→ Voltaria: una flecha para el ataque; el golpe final sale solo.

## t3
Sala 4: skills.
La pregunta: **¿por qué le explico lo mismo al agente cada semana?**
Piénsenla unos segundos.
→ Silencio. Pide una o dos respuestas rápidas y no las corrijas: la respuesta llega al final de la sala.

## reglas-que-son
Antes de las skills, lo más simple: las reglas. Son una nota que el agente lee entera al empezar cada conversación, sin que se la pidan.
Ahí va lo que debe saber siempre: cómo hablamos, cómo nombramos las cosas, dónde está lo del equipo. Se escribe en español, como se lo dirían a alguien nuevo.
El archivo más útil hoy es AGENTS.md: lo leen Claude Code, Codex y Cursor. Claude Code también tiene CLAUDE.md, y si existe, usa ese. En la app de Claude son las instrucciones del proyecto.
**Como va en cada mensaje, se paga siempre. Por eso va corta.**
Lo que el agente solo necesita a veces va en una skill: la siguiente pantalla.

## skill-que-es
Una skill es un manual que el agente abre solo cuando lo necesita. Es una carpeta con un archivo de texto en español: no hay que programar.
Arriba va el nombre y cuándo usarla; abajo, los pasos, como se los explicarían a alguien nuevo.
Lo interesante es cómo carga. El nombre y la descripción están siempre: una o dos líneas. Los pasos llegan solo cuando piden el informe. La plantilla y los ejemplos, solo si hacen falta.
**Pueden tener veinte manuales en el estante, y en la mesa solo está el que usan.**

## skill-crear
El error más común es una descripción vaga. El agente decide leyendo solo esa línea.
«Ayuda con informes» no le dice cuáles ni cuándo. «Arma el informe semanal de soporte; úsala cuando pidan el informe, el semanal o el resumen del lunes» sí.
Piden «el semanal», el agente lee las descripciones, reconoce esas palabras y abre el manual.
**Escriban las palabras que la gente usa de verdad.**
Y nadie empieza con la hoja en blanco: hagan la tarea una vez con el agente, pídanle que la convierta en una skill con sus correcciones, y pruébenla en una conversación nueva.
Respuesta de la sala: **porque lo explican en el chat, y el chat se borra. Si ya lo explicaron dos veces, conviértanlo en una skill.**

## regla-o-skill
Minijuego contra Oculus: ¿esto va en las reglas o en una skill?
**La prueba: ¿lo necesita en todas las conversaciones? Reglas. ¿Solo a veces? Skill.**
→ Lee cada fila y deja que la sala decida: 1 es Reglas, 2 es Skill, o clic. Si votan con el celular, gana la opción con más votos.
→ Si aciertan, Camper golpea a Oculus; si fallan, Oculus ataca y se vuelve a intentar. La flecha no avanza hasta clasificar las cinco.
→ Respuestas: Reglas, Skill, Reglas, Skill, Skill. La pista está en cada fila: «siempre» o «en cualquier tema» es Reglas; «solo los lunes», «pocas al mes» o «solo cuando» es Skill.
La diferencia es de costo: lo que está en las reglas se paga en cada mensaje, lo usen o no. Por eso los procesos largos van en skills.

## t4
Sala 5: permisos.
La pregunta: **si le dije a mi agente que nunca lo hiciera, ¿por qué lo hizo?**
Piénsenla unos segundos.
→ Silencio. Pide una o dos respuestas rápidas y no las corrijas: la respuesta llega al final de la sala.

## perm-como
Cada acción tiene una de tres reglas: permitir, preguntar o bloquear. Un solo ejemplo: un agente que les ayuda con el correo.
Leer la bandeja se permite: leer no daña nada.
Enviar un correo pregunta: se lo muestra y espera su clic.
Borrar la bandeja se bloquea: no lo hace aunque se lo pidan.
**Si hay un bloqueo, ningún permiso lo abre. Y el agente nunca tiene más acceso que su propia cuenta.**
Ojo con «sí, y no vuelvas a preguntar»: cada vez que lo usan, escriben una regla de permitir. Úsenlo solo con lo que no tiene riesgo.

## perm-definir
¿Y dónde se definen?
En la app de Claude, en cada conector: Configuración, Conectores, el conector. A cada acción le eligen permitir siempre, preguntar siempre o bloqueado. Por ejemplo, en el correo, enviar en preguntar siempre.
En Claude Code, con /permissions: ahí escriben reglas de permitir, preguntar o bloquear, y quedan guardadas. Por ejemplo, bloquear que lea el archivo de claves.
Además, cada sesión tiene un modo. Manual pregunta antes de editar o correr algo. Aceptar ediciones edita sin preguntar. Plan solo mira y propone. El que no pregunta nada es solo para una máquina aislada.

## pedir-controlar
Pedirlo no es lo mismo que impedirlo. El mismo límite, de tres formas: «no le envíes correos a un cliente sin que yo los revise».
Como instrucción, se lo piden. El modelo lo lee, lo interpreta y casi siempre cumple. Decide el modelo: si la conversación es larga o algo parece más urgente, puede decidir que no aplica. No es rebeldía: así funciona.
Como permiso, enviar queda en preguntar o bloqueado. Sin su clic, no sale. Deciden ustedes, y el harness lo hace cumplir.
Como hook, antes de enviar corre una revisión automática que lo frena si lleva un número de documento. Decide un programa, siempre igual.
Es la diferencia entre un letrero de «no pasar» y una puerta con tarjeta.
Respuesta de la sala: **porque solo se lo pidieron. Si lleva un «nunca», no lo dejen en el pedido: pónganlo en un permiso.**
→ Cerrojero: una flecha para el ataque; el golpe final sale solo. Esta sala entrega una pieza.

## t4b
Sala 6: hooks.
La pregunta: **¿cómo hago que algo pase siempre, sin tener que pedirlo?**
Piénsenla unos segundos.
→ Silencio. Pide una o dos respuestas rápidas y no las corrijas: la respuesta llega al final de la sala.

## hook-como
Un hook es un control que corre solo, en el momento exacto. Sigamos con el correo.
El agente va a enviar un correo. Antes de que salga, el harness corre el control: un programa que siempre hace lo mismo.
El control lee el correo: ¿lleva un número de documento? Si lo lleva, lo frena y le dice al agente por qué. Si no, el correo sigue.
**El permiso solo sabe que la acción es «enviar correo». El hook puede abrirlo y leerlo.**
Y no depende de que el modelo se acuerde: el harness lo dispara cada vez. Cuando lo frena, el agente recibe el motivo y puede corregir.
→ Si preguntan: hay hooks que le preguntan a un modelo cuando la decisión necesita criterio. Para lo que nunca puede fallar, mejor uno fijo.

## hook-momentos
Un hook espera un momento exacto. Veamos los cinco.
→ Cada flecha ilumina un momento.
Abre la sesión: carga la fecha de hoy y en qué quedaron ayer.
Envían un pedido: avisa si pegaron una clave por error.
Antes de una acción: bloquea borrar archivos o tocar una carpeta protegida. **Este es el que frena algo antes de que pase.**
Después de una acción: revisa el formato y guarda un registro.
Termina: les avisa con un sonido para que vuelvan a mirar.
En la mesa no ocupa nada: corre por fuera del modelo.
¿Cómo lo crean si no programan? Descríbanlo: «cada vez que termines, avísame con un sonido». El agente lo configura y ustedes lo aprueban. Para uno que bloquee algo importante, investiguen o pidan ayuda.
Un límite: el último control es la cuenta. Si su usuario no puede borrar algo, el agente tampoco. Eso lo vemos en la sesión 5.
Respuesta de la sala: **con un hook: espera su momento y corre siempre, sin que nadie tenga que acordarse.**
→ Después del quinto momento, la flecha hace pelear a Anzuelo; el golpe final sale solo.

## t5
Sala 7: subagentes.
La pregunta: **¿cuándo conviene que un agente le encargue trabajo a otro?**
Piénsenla unos segundos.
→ Silencio. Pide una o dos respuestas rápidas y no las corrijas: la respuesta llega al final de la sala.

## sub-paralelo
En la sesión 2 vimos el subagente como alguien que lee mucho y devuelve poco. Lo nuevo hoy: se pueden lanzar varios a la vez.
El pedido: «compara estos tres proveedores», cada uno con decenas de páginas.
Uno tras otro, todo pasa por su mesa. En paralelo, tres subagentes trabajan en tres mesas aparte y llegan tres resúmenes.
Funciona porque leer el proveedor A no depende de leer el B. Si el segundo encargo necesita el resultado del primero, en paralelo no sirve.
**Ganan tiempo y su mesa queda limpia, pero no es gratis: los tres trabajan, y cada uno cuesta.**

## sub-ficha
Un buen encargo dice qué buscar, qué no tocar y qué devolver. Esta es la ficha de un subagente que lee encuestas.
Miren el «No puede»: solo lee, así que no puede dañar nada. Y el «sin nombres»: para que los datos personales no viajen al resumen.
No hace falta crear una ficha: basta con pedir «usa un subagente para leer estas encuestas y devuélveme los cinco temas». La ficha sirve cuando repiten el encargo.
El subagente empieza de cero: no sabe lo que hablaron. Todo lo que necesita va en el encargo.
Respuesta de la sala: **cuando el trabajo es grande, independiente y se puede cerrar con un resumen. Cuiden su mesa, no su límite de uso.**
→ Vespa: una flecha para el ataque; el golpe final sale solo.

## t6
Sala 8: loops y workflows.
La pregunta: **¿puede el agente trabajar solo hasta terminar?**
Piénsenla unos segundos.
→ Silencio. Pide una o dos respuestas rápidas y no las corrijas: la respuesta llega al final de la sala.

## workflow-agente
Primero una distinción: si ya saben los pasos, no necesitan un agente que los decida.
Workflow: «cada lunes, descarga las ventas, súmalas, compáralas con la semana pasada y envía el cuadro». Los pasos son siempre los mismos: más barato y más fácil de revisar.
Agente: «averigua por qué subieron los reclamos esta semana». Nadie sabe de antemano qué revisar; cada hallazgo cambia el siguiente paso.
**Antes de automatizar: ¿puedo escribir los pasos en una servilleta? Si sí, es un workflow.** Y el modelo va solo en el paso que necesita criterio.

## loop
Un loop sin freno es una tragamonedas que juega sola. ¿Se acuerdan de la de la sesión 2?
Cada barra es una vuelta, y cada vuelta cuesta más que la anterior porque arrastra la conversación. Parar en la vuelta 4 cuesta una quinta parte de llegar a la 12.
Los tres frenos. Uno: cómo sabe que terminó, algo que se pueda comprobar, como «las 40 filas tienen categoría». Dos: cuántas vueltas como máximo. Tres: qué no puede hacer solo: enviar, pagar, borrar o publicar.
**El freno 1 es el más importante y el que más se olvida.** Si no pueden escribir cómo se comprueba, la tarea no está lista para un loop.
Así que sí puede trabajar solo hasta terminar, si sabe cuándo parar.

## claude-loops
Claude Code ya trae los dos tipos de loop.
/loop repite con el reloj: «/loop 5m revisa si ya llegó el pago» lo repite cada 5 minutos mientras la sesión esté abierta. Sin intervalo, Claude elige cuándo volver.
/goal repite hasta que se cumple lo que escribieron: «/goal las 40 filas tienen categoría». Después de cada vuelta, otro modelo revisa si ya se cumplió; si no, Claude sigue solo. Es el freno 1 convertido en comando.
Ojo: los dos viven en la sesión; si la cierran, paran. Para algo que corra con el computador apagado existen las tareas programadas en la nube.
Respuesta de la sala: **sí, con un freno. /loop repite con el reloj; /goal repite hasta que se cumple. En los dos, el freno lo ponen ustedes.**

## workflow-o-loop
Minijuego contra Péndulo: ¿es un workflow o un loop?
**La prueba: ¿saben los pasos de antemano? Workflow. ¿Se repite hasta que algo se cumpla? Loop.**
→ Lee la tarea y deja que la sala decida: 1 es Workflow, 2 es Loop, o clic. Si votan con el celular, gana la opción con más votos.
→ Si aciertan, Camper golpea a Péndulo; si fallan, Péndulo barre el piso y se vuelve a intentar. La flecha no avanza hasta clasificar las cinco.
→ Respuestas: Workflow, Loop, Loop, Workflow, Loop.
En un workflow saben cuántos pasos son. En un loop no saben cuántas vueltas dará, por eso necesita los tres frenos. Revisar cada 5 minutos es justo lo que hace /loop.

## t7
Sala 9: el mapa.
La pregunta: **con tantas piezas, ¿cuál uso para qué?**
Piénsenla unos segundos.
→ Silencio. Pide una o dos respuestas rápidas y no las corrijas: la respuesta llega al final de la sala.

## mapa
Esta es la pantalla para tomarle foto. En esta sala nos acompaña Konrad, el cartógrafo.
Empiecen por lo que necesitan, no por la pieza.
Que sepa algo siempre: reglas. Que siga un proceso que a veces se necesita: skill. Que entre a un sistema: MCP. Que nunca haga algo, o que pregunte antes: permiso. Que haga algo siempre en el mismo momento: hook. Que lea mucho y traiga lo importante: subagente. Que repita hasta cumplir una condición: loop.
**Y si se resuelve con un buen pedido, no necesitan ninguna.** Las piezas se agregan cuando algo se repite o algo falló, no por si acaso.
→ Si preguntan por los plugins: no son otra pieza, son una caja que trae varias de estas juntas.

## casos
Konrad necesita una pieza por caso para trazar el camino al Centinela. ¿Qué pieza usarían?
→ Lee el caso, deja que la sala vote y elige con 1, 2 o 3, o clic. Cada acierto le entrega la pieza a Konrad; un error tacha la opción y se vuelve a intentar. La flecha no avanza hasta resolver los ocho.
→ Respuestas: Skills, MCP, Permisos, Subagentes, Herramientas, Hooks, Loops, Harness.
Algunos casos admiten dos piezas: el de publicar también puede ser un hook. Si alguien defiende otra, pregúntale por qué.

## noname
Un caso real para cerrar el mapa: noname. Revisa si un cambio en el código rompe una regla del negocio, antes de que llegue a los clientes.
Por dentro son las mismas piezas. La skill es el manual. Una herramienta prepara el cambio con las reglas del equipo. Jev es el juez: escoge el modelo y juzga regla por regla. Otra herramienta descarta las acusaciones que citan una línea que no existe. Y un subagente da la segunda opinión.
**Fíjense cuánto no es IA: preparar el cambio y comprobar las citas son pasos fijos, un workflow.**
La última tarjeta es la sala de permisos en la vida real: hoy, no publicar sin que lo pidan es una instrucción del manual, no un control. ¿Cómo lo convertirían en garantía? Con un permiso.
Un dato real: una revisión de octubre juzgó 120 reglas en 4 llamadas en paralelo, con 3 modelos, en unos 5 minutos y por 30 centavos de dólar.
Konrad, que está en pruebas, es el agente que corre noname solo cada vez que alguien abre un cambio.

## inventario
Ahora ustedes: saquen su inventario. Abran su herramienta y miren la primera fila, los MCP o conectores.
→ Dales dos minutos.
¿Quién encontró algo que no recordaba haber conectado?
Tres preguntas. ¿Lo usaron este mes? Si no, apáguenlo; se vuelve a prender en un minuto. ¿Saben quién lo hizo? Si no es el oficial ni de una fuente de confianza, apáguenlo. ¿Qué les falta? Lo que más repiten es su próxima skill.
Respuesta de la sala: **la pieza que resuelve algo que ya les pasó: algo se repite, falta un acceso o algo falló. Empiecen con una.**
→ Con las ocho piezas, la flecha hace que Konrad invoque el ritual de NoName y se abra el portal. Sigue con la flecha: Camper lo cruza hacia el Centinela.

## jefe
El jefe final: el Centinela. Para vencerlo, hay que responder las nueve preguntas de hoy.
→ Antes de mostrar cada respuesta, pídele a alguien que la diga con sus palabras. Las respuestas están en el panel.

## llevarse
Tres cosas para probar esta semana.
Uno: abran su inventario y apaguen un conector que no usaron este mes.
Dos: tomen una tarea que repiten y pídanle al agente que la convierta en una skill.
Tres: busquen un «nunca» en sus instrucciones y conviértanlo en un permiso.
**Si solo se llevan una, que sea la segunda: es la que más tiempo devuelve.**

## siguiente
La sesión 4 es sobre cómo pedir: ejemplos, límites y criterio de terminado, planear antes de hacer, y qué modelo usar según la tarea.
La tarea: guarden un pedido que les salió mal o que tuvieron que repetir varias veces. En enero lo arreglamos entre todos. Antes de traerlo, quítenle los datos personales.
La sesión 5 es sobre seguridad y cómo saber si su harness está completo.
Esta es la última sesión del año: nos vemos en enero. **¡Felices fiestas!**

## preguntas
¿Preguntas?
La grabación y la presentación se las comparto después de la sesión.

## feedback
Antes de que se vayan: les pego en el chat el link de la encuesta. Son cuatro preguntas y toma dos minutos.
→ Pega el link en el chat y deja esta pantalla mientras la llenan.

## tacos
Y una última cosa…
→ Camper camina al centro y toca el riff.
El único loop sin freno de hoy: los tacos. Si la sesión les sirvió, mándenme tacos en #tacos.
**Ojo: es una instrucción, no un permiso. Casi siempre se cumple.**
→ Es aparte de la encuesta. En #tacos se menciona a la persona, se dice por qué y se le mandan tacos.

## fuentes
Aquí quedan las fuentes de los datos de hoy. Están en la presentación que les comparto.
