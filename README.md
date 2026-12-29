# icer.github.io

Sitio personal de Iván Cervantes: gestión de negocios 360, camino a la automatización.
HTML, CSS y JavaScript sin dependencias ni compilación.

- `js/dialogo.js`: todo lo que dice Giro, el guía, en cada idioma. Se edita solo ahí.
- `voz/es` y `voz/en`: los audios. El nombre del archivo es el id de la línea (`inicio.mp3`).
  Al agregar uno, suma su id a `grabadas` en `js/dialogo.js`. Sin audio, lee la voz del navegador.
- `js/escena.js`: motor 3D mínimo (WebGL, sin librerías). `js/film.js`: el plano secuencia del anillo.
- `js/site.js`: guía, recorrido con voz y selector de áreas. Sin WebGL usa la rueda plana.
- `voz/montar.py toma.m4a --tono cine`: corta la toma en frases, aplica el tono (`natural`, `cine`, `giro`) y la monta.

Para verlo en local: `python3 -m http.server 4361`
