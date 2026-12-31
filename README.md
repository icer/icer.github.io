# icer.github.io

Sitio personal de Iván Cervantes: asesoría en IA para negocios que venden por WhatsApp.
HTML, CSS y JavaScript sin dependencias ni compilación.

- `index.html`: todos los textos. El relato va de lo desordenado a lo listo para aprobar, y sus cuatro grupos (Atiende, Cotiza, Cobra, Ordena) son los mismos de shilefy.cl.
- `js/luz.js`: la nube de luz (WebGL, sin librerías). Esfera que respira, estallido en galaxia y cerebro que piensa. Cada lugar de la página la llama con `data-nube="forma"`: `esfera`, `galaxia`, `cerebro`, `polvo`, `globo`, `hoja`, `moneda`, `barras`, `silueta`, `visto`. `data-escala` es el tamaño, `data-luz` el brillo y `data-fondo` la fuerza de la aurora. Si el equipo no da abasto, baja la cantidad de puntos.
- `js/pagina.js`: el ejemplo paso a paso, los botones de aprobar, las frases palabra por palabra y la rueda con inercia.
- `css/luz.css`: verde menta es lo que hace la IA; blanco (índigo sobre papel) es lo que decide la persona.
- Con «reducir movimiento» la nube respira en calma y aparece el botón «Activar animación».
- **Al rediseñar, usar nombres de archivo nuevos** y dejar los anteriores un tiempo: GitHub Pages guarda la página 10 minutos y una página vieja con archivos nuevos queda sin animación. `css/site.css`, `js/site.js` y `js/nube.js` están solo por eso; se pueden borrar después.
- No se usan fotos de Iván: cuando hace falta una persona, va la silueta de luz.

Para verlo en local: `python3 -m http.server 4361`
