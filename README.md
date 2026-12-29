# icer.github.io

Sitio personal de Iván Cervantes: gestión de negocios 360, camino a la automatización.
HTML, CSS y JavaScript sin dependencias ni compilación.

- `js/dialogo.js`: todo lo que dice Giro, el guía, en cada idioma. Se edita solo ahí.
- `voz/es` y `voz/en`: los audios. El nombre del archivo es el id de la línea (`inicio.mp3`).
  Al agregar uno, suma su id a `grabadas` en `js/dialogo.js`. Sin audio, lee la voz del navegador.
- `js/site.js`: guía, rueda y selector de áreas.

Para verlo en local: `python3 -m http.server 4361`
