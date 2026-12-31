(() => {
  const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
  const raiz = document.documentElement, animar = $("#animar");
  let nube = null; try { nube = window.Nube ? Nube($("#nube")) : null; } catch (e) { console.error(e); }
  if (!nube) raiz.classList.add("sin-nube");
  /* con «reducir movimiento» en el equipo todo va en calma, y se puede activar igual */
  const quieto = window.Nube ? Nube.calma : matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (quieto) { raiz.classList.add("quieto"); animar.hidden = !nube; animar.onclick = () => { try { localStorage.setItem("animar", "1"); } catch (e) {} location.reload(); }; }
  const lim = x => Math.min(1, Math.max(0, x));

  /* ---------- Ejemplo: el mensaje se convierte en cotización, paso a paso ---------- */
  const cambio = $(".cambio"), fuga = $(".fuga"), hoja = $(".hoja"), partes = $$("[data-p]", cambio), sueltos = $$(".sueltos li"), tope = $(".tope"), centro = $(".mesa__nube");
  if (!quieto) { cambio.classList.add("vivo"); raiz.classList.add("anima"); }
  let paso = quieto ? 5 : -1;
  const ver = n => { if (n === paso) return; paso = n; partes.forEach(e => e.classList.toggle("ya", +e.dataset.p <= n)); const r = centro.getBoundingClientRect(); if (n > 0 && nube) nube.pulso(r.left + r.width / 2, r.top + r.height / 2, .28); };
  partes.forEach(e => quieto && e.classList.add("ya"));

  let pedido = 0;
  const alMover = () => {
    pedido = 0; tope.classList.toggle("fijo", scrollY > 60);
    if (quieto) return;
    const H = innerHeight, f = fuga.getBoundingClientRect(), a = lim((H * .55 - f.top) / (f.height - H * .9));
    sueltos.forEach((e, i) => e.style.setProperty("--o", lim((a - .1 - i * .15) * 6).toFixed(3)));
    const c = cambio.getBoundingClientRect(), fijo = c.height > H * 2, r = hoja.getBoundingClientRect();
    ver(fijo ? Math.floor(lim((-c.top + H * .25) / (c.height - H * 1.25)) * 5.6) : r.top < H * .9 ? Math.min(5, 1 + Math.floor((H * .9 - r.top) / (H * .11))) : c.top < H * .5 ? 1 : 0);
  };
  const pedir = () => { if (!pedido) pedido = requestAnimationFrame(alMover); };
  addEventListener("scroll", pedir, { passive: true }); addEventListener("resize", pedir); alMover();

  /* ---------- Tú decides ---------- */
  const estado = $("#estado"), si = $("#aprobar"), no = $("#corregir"), hora = () => new Date().toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", hour12: false });
  const inicial = [estado.textContent, si.textContent];
  const latido = e => { const r = e.getBoundingClientRect(); nube && nube.pulso(r.left + r.width / 2, r.top + r.height / 2); };
  si.onclick = () => {
    if (si.dataset.listo) { delete si.dataset.listo; [estado.textContent, si.textContent] = inicial; no.hidden = false; return; }
    latido(si); si.dataset.listo = 1; estado.textContent = `Enviada a las ${hora()}. La aprobaste tú y quedó anotado.`; si.textContent = "Ver de nuevo"; no.hidden = true;
  };
  no.onclick = () => { estado.textContent = "Quedó en borrador. Dile qué cambiar y te la vuelve a mostrar."; };
  const codigo = $("#codigo");
  codigo.onclick = () => {
    latido(codigo); const p = (t, c) => { const e = document.createElement("p"); e.textContent = t; e.className = c + " suma"; return e; };
    const listo = p("Listo, precio actualizado. Quedó anotado a tu nombre.", "yo"); codigo.replaceWith(p("4821", "el tuyo"), listo); listo.tabIndex = -1; listo.focus({ preventScroll: true });
  };

  /* ---------- Las frases aparecen palabra por palabra ---------- */
  if (!quieto) {
    const lee = new IntersectionObserver(xs => xs.forEach(x => { if (x.isIntersecting) { x.target.classList.add("ya"); lee.unobserve(x.target); } }), { rootMargin: "0px 0px -12% 0px" });
    $$(".letras").forEach(h => {
      const T = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), nodos = []; while (T.nextNode()) nodos.push(T.currentNode); let i = 0;
      for (const t of nodos) { const f = document.createDocumentFragment(); for (const p of t.data.split(/(\s+)/)) { if (!p.trim()) { f.append(p); continue; } const e = document.createElement("span"); e.textContent = p; e.style.transitionDelay = i++ * 70 + "ms"; f.append(e); } t.replaceWith(f); }
      h.classList.add("listas"); lee.observe(h);
    });
  }

  /* ---------- Entradas suaves, una sola vez ---------- */
  if (!quieto) {
    const ve = new IntersectionObserver(xs => xs.forEach(x => { if (x.isIntersecting) { x.target.classList.add("ya"); ve.unobserve(x.target); } }), { rootMargin: "0px 0px -8% 0px" });
    $$(".uso__texto,.ficha,.partir article,.caso,.obras a,.reglas,.grupo,.quien>div:last-child").forEach(e => { e.classList.add("entra-suave"); ve.observe(e); });
  }
  /* rueda del mouse con inercia; teclado, táctil y enlaces siguen siendo del navegador */
  if (!quieto && matchMedia("(pointer:fine)").matches) {
    let destino = 0, viva = false, antes = 0;
    const deslizar = t => {
      if (!viva) return; const dt = Math.min(50, t - antes || 16); antes = t; const falta = destino - scrollY;
      if (Math.abs(falta) < 1) { viva = false; return; }
      const d = falta * (1 - Math.exp(-dt / 130)); scrollTo({ top: scrollY + (Math.abs(d) < 1 ? Math.sign(falta) : d), behavior: "instant" }); requestAnimationFrame(deslizar);
    };
    addEventListener("wheel", e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault(); const arranca = !viva; if (arranca) destino = scrollY;
      destino = Math.max(0, Math.min(raiz.scrollHeight - innerHeight, destino + e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1)));
      if (arranca) { viva = true; antes = performance.now(); requestAnimationFrame(deslizar); }
    }, { passive: false });
    ["keydown", "pointerdown", "touchstart", "click"].forEach(n => addEventListener(n, () => { viva = false; }, { passive: true, capture: true }));
  }
})();
