# Sitio personal — Iván Cervantes

Sitio de una página, sin dependencias ni build: `index.html`, `styles.css`, `script.js`.
Concepto: ruta nocturna con la cordillera de fondo. El auto se toca y enciende las luces.

## Verlo local
```
cd sitio-ivan-cervantes
python3 -m http.server 8787
```
Luego abrir http://localhost:8787

## Publicarlo gratis en GitHub Pages (como la referencia)
1. Crear el repositorio `ivan-studio` (o el nombre que quieras) en github.com/icer.
2. Desde esta carpeta:
```
git init && git add . && git commit -m "Sitio personal"
git branch -M main
git remote add origin https://github.com/icer/ivan-studio.git
git push -u origin main
```
3. En el repo: Settings → Pages → Source: `main` / carpeta `/root`.
4. Queda en `https://icer.github.io/ivan-studio/`.
5. Si después quieres `ivancervantes.cl`: en Pages → Custom domain, y en el DNS un CNAME a `icer.github.io`.

## Qué revisar antes de publicar
- Reemplazar el auto SVG por una foto o ilustración propia si prefieres algo menos genérico.
- Confirmar que `peugeot.cl` y `opel.cl` pueden citarse públicamente como trabajo propio (son de Lemon Group / Stellantis; el crédito está puesto como "Lemon Group · Stellantis").
- Agregar capturas reales de proyectos cuando las tengas: hoy el panel de proyectos es solo texto.
