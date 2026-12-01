# Sitio personal — Iván Cervantes

Sitio de una página, sin dependencias ni build: `index.html`, `styles.css`, `script.js`.
Orientación: desarrollo web, e-commerce y automatización con IA, con criterio de diseño.
Concepto: consola de producción sobre una grilla técnica. El pipeline (Evento → Proceso → Agente IA → Entrega) se ejecuta al tocarlo.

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
- Confirmar que `peugeot.cl` y `opel.cl` pueden citarse públicamente como trabajo propio (son de Lemon Group / Stellantis; el crédito está puesto como "Lemon Group · Stellantis").
- Agregar capturas reales de proyectos cuando las tengas: hoy el panel de proyectos es solo texto.
- El listado de proyectos sale del CV (postulaciones/04): opel.cl, peugeot.cl, infomarketing.stellantis.com, pitbikes.cl, shilefy.cl, confitecachile.cl y github.com/icer.
