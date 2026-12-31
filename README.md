# icer.github.io

Sitio personal de Iván Cervantes: asesoría para usar la IA como herramienta que conecta, crea y deja el control en tus manos.
HTML, CSS y JavaScript sin dependencias ni compilación.

- `js/dialogo.js`: todo lo que dice Giro, el guía, en cada idioma. Se edita solo ahí.
- `voz/es` y `voz/en`: los audios. El nombre del archivo es el id de la línea (`inicio.mp3`).
  Al agregar uno, suma su id a `grabadas` en `js/dialogo.js`. Si el idioma ya tiene audios, una línea sin grabar sale solo escrita. Si no tiene ninguno, la lee la voz del navegador.
- `js/escena.js`: motor 3D mínimo (WebGL, sin librerías). `js/film.js`: el aro de acero, del retrato a la rueda.
- `js/site.js`: guía, recorrido con voz y mesa de aprobación. `AREAS` tiene las seis piezas: atraer, responder, cotizar, cobrar, cuidar y medir. Sin WebGL usa la rueda plana.
- Movimiento base: cada bloque sube 48 px y frena largo (`.espera` y `--curva` en `css/site.css`). La rueda del mouse tiene inercia. Con «reducir movimiento» activado, todo queda quieto.
- `voz/montar.py toma.m4a --tono cine`: corta la toma en frases, aplica el tono (`natural`, `cine`, `giro`) y la monta. Con `--solo crear,mandar` monta esas líneas y conserva las demás.

Para verlo en local: `python3 -m http.server 4361`
