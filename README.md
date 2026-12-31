# icer.github.io

Sitio personal de Iván Cervantes: asesoría en IA para negocios que venden por WhatsApp.
HTML, CSS y JavaScript sin dependencias ni compilación.

- `index.html`: todos los textos. El relato va de lo desordenado a lo listo para aprobar, y sus cuatro grupos (Atiende, Cotiza, Cobra, Ordena) son los mismos de shilefy.cl.
- `js/nube.js`: la nube de luz (WebGL, sin librerías). Cada lugar de la página la llama con `data-nube="forma"`; hay `orbe`, `polvo`, `globo`, `hoja`, `moneda`, `barras`, `silueta` y `visto`. `data-escala` cambia el tamaño y `data-luz` el brillo. Si el equipo no da abasto, baja la cantidad de puntos y mantiene la velocidad.
- `js/site.js`: el ejemplo de cotización paso a paso, los botones de aprobar y la rueda del mouse con inercia.
- `css/site.css`: el color tiene significado. Coral es lo que hace la IA; celeste (azul sobre papel) es lo que decide la persona.
- Con «reducir movimiento» activado todo queda quieto. Sin WebGL queda un resplandor en lugar de la nube.
- No se usan fotos de Iván: cuando hace falta una persona, va la silueta de luz.

Para verlo en local: `python3 -m http.server 4361`
