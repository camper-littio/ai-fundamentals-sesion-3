# Fuentes de la sesión 3 (deck como videojuego pixel-art)

`../index.html` se genera; no se edita a mano. Para regenerarlo, desde esta carpeta:

    python3 -I build-deck.py ../index-clasico.html index-castle.html ../index.html deck.css deck-mid.js deck-tail.js

- `build-deck.py`: une el contenido y las notas de `../index-clasico.html` con el mundo del juego (CSS y dibujos de `index-castle.html`, más `deck.css`, `deck-mid.js`, `deck-tail.js`). Ahí están el orden de las diapositivas, las salas, los textos nuevos y los íconos.
- `deck.css`: estilos del juego (salas, peleas, minijuegos, Konrad, portal, música, tipografía).
- `deck-mid.js`: HUD, salas, decorado, personaje.
- `deck-tail.js`: animaciones, peleas, minijuegos, Konrad, música y navegación.
- `guion.md`: el guion del presentador (las notas de la vista del presentador, tecla S). Un bloque `## <id>` por diapositiva; el build lo pone en las notas.
- `arte/`: scripts que generan o procesan el arte (fondos `bg.py`, puertas y subjefes `newart.py`, sprites del zip `sprites2.py`, `nexum.py`, `konrad*.py`, íconos `icons*.py`, ataques v2 del Centinela `centinela2.py <Ataques-v2> ..`). Leen los zips de `Downloads/Camper-sprites-v*` y escriben PNG en `../img`.
- `pruebas/`: escenarios con puppeteer (peleas, minijuegos, ritual, música, vista del presentador en `speaker.cjs` y `ritmo.cjs`, ataques del Centinela en `centinela.cjs` + `strip.sh` para hojas de contacto…). Uso típico: `node pruebas/final.cjs /ruta/absoluta/index.html`.
  Necesitan puppeteer; varios asumen la ruta `/root/.npm/_npx/d62b6517736c1e35/node_modules/puppeteer`.
