(() => {
  const G = window.GUIA, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const leer = k => { try { return localStorage.getItem(k); } catch { return null; } };

  /* ---------- Las seis piezas (mismas de la presentación de Shilefy) ----------
     nombre, qué conecta, qué crea, qué propone la IA, [aprobar, rechazar], registro al aprobar, línea de Giro */
  const AREAS = {
    atraer:    ["Atraer", "Meta Ads, Instagram y Google.", "Anuncios y contenido para gente que ya quiere comprar.", "El aviso «Últimas unidades» rinde más que los otros. ¿Le paso $20.000 del que no vende?", ["Mover la plata", "Déjalo así"], "Presupuesto movido a «Últimas unidades»", "marketing"],
    responder: ["Responder", "WhatsApp Business, tu web y tu catálogo.", "Respuestas con tu precio, tu stock y tu despacho reales.", "Pedro pide 10% de descuento por llevar dos. Eso no está en mis reglas. ¿Se lo doy?", ["Dar el descuento", "Precio normal"], "Pedro recibió 10% por dos unidades", "clientes"],
    cotizar:   ["Cotizar", "Tu lista de precios, Bsale y n8n.", "La cotización con tu formato, en minutos, y su seguimiento.", "Cotización 187 para Marcela: limpieza de oficina, $183.000 con IVA. ¿La envío?", ["Aprobar y enviar", "Todavía no"], "Cotización 187 enviada a Marcela", "cotizaciones"],
    cobrar:    ["Cobrar", "Mercado Pago, Webpay y Bsale.", "El link de pago, el aviso de pago recibido y la boleta.", "Llegó una transferencia de $183.000. Calza con la cotización 187. ¿La marco como pagada?", ["Marcar pagada", "Quiero revisarla"], "Cotización 187 pagada, boleta en camino", "cobros"],
    cuidar:    ["Cuidar", "HubSpot y WhatsApp.", "El historial de cada cliente y el mensaje para volver a venderle.", "Marcela compró hace un mes. Le escribí: «¿Repetimos la limpieza?». ¿Se lo mando?", ["Mandar mensaje", "No la molestes"], "Mensaje enviado a Marcela", "cuidar"],
    medir:     ["Medir", "Google Sheets y n8n.", "Un reporte semanal: qué entró, qué falta cobrar y qué aviso vendió.", "Reporte del lunes: el aviso «Rebaja» gastó $14.000 y no vendió. ¿Lo pauso?", ["Pausar el aviso", "Una semana más"], "Aviso «Rebaja» en pausa", "reportes"]
  };
  const IDS = Object.keys(AREAS);

  /* ---------- Voz e idioma ---------- */
  let idioma = leer("giro-idioma"); if (!G.idiomas[idioma]) idioma = "es";
  let voz = false, audio = null, activo = null, turno = 0, dicho = { id: "", fin: true };
  const boca = $(".giro__boca");
  const barra = $(".tope"), cuerpo = document.body, bVoz = $("#voz");

  const callar = () => {
    turno++;
    if (audio) { audio.pause(); audio = null; }
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    cuerpo.classList.remove("hablando");
  };
  const vozNavegador = () => {
    const buenas = /google|natural|online|premium|enhanced|mejorada|paulina|francisca|m[oó]nica|samantha|daniel|karen/i;
    const v = speechSynthesis.getVoices().sort((a, b) => buenas.test(b.name) - buenas.test(a.name)), orden = idioma === "es" ? ["es-CL", "es-419", "es-MX", "es-US", "es-AR", "es"] : ["en-US", "en-GB", "en"];
    for (const o of orden) { const x = v.find(z => z.lang.replace("_", "-").startsWith(o)); if (x) return x; }
  };
  const hablar = id => {
    callar();
    if (!voz) return;
    const yo = turno; dicho = { id, fin: false };
    const on = () => yo === turno && cuerpo.classList.add("hablando"), off = () => { if (yo === turno) { cuerpo.classList.remove("hablando"); boca.style.transform = ""; dicho.fin = true; } };
    const leerla = () => {
      /* este idioma ya tiene una voz propia: la línea que falta se lee, no se oye */
      if ((G.grabadas[idioma] || []).length) { if (yo === turno) setTimeout(off, 900 + G.lineas[id][idioma].length * 60); return; }
      if (yo !== turno || !("speechSynthesis" in window)) return;
      const u = new SpeechSynthesisUtterance(G.lineas[id][idioma]), v = vozNavegador();
      u.lang = v ? v.lang : idioma; if (v) u.voice = v;
      u.rate = 1.05; u.onstart = on; u.onend = u.onerror = off;
      speechSynthesis.speak(u);
    };
    if ((G.grabadas[idioma] || []).includes(id)) {
      audio = new Audio(`voz/${idioma}/${id}.mp3`);
      audio.onplaying = on; audio.onended = off; audio.onerror = leerla;
      audio.play().catch(() => {});
    } else leerla();
  };
  const escribir = (guia, animar = true) => {
    const p = $(".dice", guia), t = G.lineas[guia.dataset.linea][idioma];
    p.lang = idioma; p.replaceChildren(...t.split(" ").flatMap((w, i) => {
      const s = document.createElement("span"); s.textContent = w;
      s.style.animationDelay = animar ? i * 45 + "ms" : "0ms"; return [s, " "];
    }));
  };
  const decir = (guia, id) => {
    if (id) guia.dataset.linea = id;
    escribir(guia);
    if (guia === activo) hablar(guia.dataset.linea);
  };
  const ponerVoz = v => { voz = v; bVoz.setAttribute("aria-pressed", v); $("#voz-texto").textContent = v ? "Voz: sí" : "Voz: no"; };
  bVoz.onclick = () => { ponerVoz(!voz); voz && activo ? hablar(activo.dataset.linea) : callar(); };

  for (const [cod, nombre] of Object.entries(G.idiomas)) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = cod.toUpperCase(); b.lang = cod; b.title = "Giro habla en " + nombre;
    b.setAttribute("aria-label", nombre); b.setAttribute("aria-pressed", cod === idioma);
    b.onclick = () => {
      idioma = cod; guardar("giro-idioma", cod);
      $$("#idiomas button").forEach(x => x.setAttribute("aria-pressed", x === b));
      guias.forEach(g => escribir(g, g === activo)); if (activo) hablar(activo.dataset.linea);
    };
    $("#idiomas").append(b);
  }

  /* ---------- Giro: vuela de asiento en asiento ---------- */
  const guias = $$(".guia"), giro = $("#giro"), aro = $(".giro__aro"), cara = $(".giro__cara");
  guias.forEach(g => escribir(g, false)); ponerVoz(false);
  let desde = null, t0 = 0, px = 0, py = 0, rot = 0, mx = 0, my = 0, demora;
  const elegir = () => {
    const alto = innerHeight; let mejor = null, d = 1e9;
    for (const g of guias) {
      const r = g.getBoundingClientRect(), c = r.top + r.height / 2;
      if (c < 40 || c > alto - 20) continue;
      const k = Math.abs(c - alto * .5); if (k < d) { d = k; mejor = g; }
    }
    if (mejor && mejor !== activo) {
      desde = activo ? [px, py] : null; t0 = performance.now(); activo = mejor;
      escribir(mejor); callar(); clearTimeout(demora);
      demora = setTimeout(() => hablar(activo.dataset.linea), 350);
    }
  };
  giro.onclick = () => { rot += 360; if (activo) { escribir(activo); hablar(activo.dataset.linea); } };
  addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  $("#partir").onclick = () => {
    ponerVoz(true); hablar("inicio"); escribir(guias[0]); recorrer();
  };

  /* Recorrido con voz: avanza cuando Giro termina la frase. Cualquier gesto lo detiene. */
  let viaje = 0;
  const parar = () => { viaje++; };
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach(e => addEventListener(e, parar, { passive: true, capture: true }));
  const reloj = () => new Promise(r => requestAnimationFrame(r));
  const recorrer = async () => {
    const yo = ++viaje, sigue = () => yo === viaje && voz;
    const oir = async id => {
      const lim = performance.now() + 2500 + G.lineas[id][idioma].length * 110;
      while (sigue() && performance.now() < lim && !(dicho.id === id && dicho.fin)) await reloj();
      const p = performance.now() + 450; while (sigue() && performance.now() < p) await reloj();
    };
    const ir = async (y, ms) => {
      const a = scrollY, b = Math.min(y, document.documentElement.scrollHeight - innerHeight), t = performance.now(); let k = 0;
      if (quieto) return scrollTo({ top: b, behavior: "instant" });
      while (sigue() && k < 1) { k = Math.min(1, (performance.now() - t) / ms); const e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; scrollTo({ top: a + (b - a) * e, behavior: "instant" }); await reloj(); }
    };
    await oir("inicio");
    for (const p of pasos) { if (!sigue()) return; const r = $("h3", p).getBoundingClientRect(); await ir(r.top + scrollY - innerHeight * (innerWidth <= 800 ? .72 : .42), p === pasos[0] ? 4800 : 2800); await oir(p.dataset.dice); }
    if (sigue()) { await ir($("#piezas").getBoundingClientRect().top + scrollY, 3400); }
  };

  /* ---------- La rueda ---------- */
  const NS = "http://www.w3.org/2000/svg", rueda = $("#rueda"), R = 200, C = 300;
  const el = (n, a, padre = rueda) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); padre.append(e); return e; };
  const orden = IDS;
  const largo = 2 * Math.PI * R;
  const anillo = el("circle", { cx: C, cy: C, r: R, fill: "none", stroke: "#8C8D91", "stroke-width": 7, "stroke-dasharray": largo, transform: `rotate(-90 ${C} ${C})` });
  const radios = orden.map(() => el("line", { stroke: "#6E6F75", "stroke-width": 1.5 }));
  const puntos = orden.map(() => el("circle", { r: 5, fill: "#F2F2F0" }));
  const tu = el("g", {});
  el("circle", { r: 50, fill: "#F2F2F0" }, tu);
  const tuTexto = el("text", { "text-anchor": "middle", y: 10, "font-size": 30, fill: "#111216" }, tu); tuTexto.textContent = "Tú";
  const solo = el("text", { x: C, y: C + 12, "text-anchor": "middle", "font-size": 70, fill: "#F2F2F0" }); solo.textContent = "IA";
  const DES = [[-34, -8, -4], [28, -26, 3], [18, 30, -3], [-28, 14, 4], [-20, 28, -3], [20, -32, 3]];
  const nodos = orden.map((id, i) => {
    const g = el("g", {}); el("rect", { x: -80, y: -29, width: 160, height: 58, rx: 29, fill: "#1E1F25", stroke: "#55565C" }, g);
    el("text", { "text-anchor": "middle", y: 8, "font-size": 23, fill: "#fff" }, g).textContent = AREAS[id][0];
    const a = (-90 + i * 60) * Math.PI / 180;
    return { g, x: C + R * Math.cos(a), y: C + R * Math.sin(a), d: DES[i] };
  });
  let paso = 0; const v = { caos: 1, radio: 1, anillo: 0, fuera: 0 };
  const META = [{ caos: 1, radio: 1, anillo: 0, fuera: 0 }, { caos: 0, radio: .35, anillo: 0, fuera: 0 }, { caos: 0, radio: 0, anillo: 1, fuera: 1 }, { caos: 0, radio: 0, anillo: 1, fuera: 1 }, { caos: 0, radio: 1, anillo: 1, fuera: 0 }];
  const pintar = (t, dt) => {
    for (const k in v) v[k] += (META[paso][k] - v[k]) * (quieto ? 1 : 1 - Math.exp(-dt / 520));
    anillo.setAttribute("stroke-dashoffset", largo * (1 - v.anillo));
    const cx = C + 240 * v.fuera, cy = C - 238 * v.fuera;
    tu.setAttribute("transform", `translate(${cx} ${cy})`); solo.setAttribute("opacity", Math.max(0, v.fuera * 2 - 1));
    nodos.forEach((n, i) => {
      const x = n.x + n.d[0] * v.caos, y = n.y + n.d[1] * v.caos;
      n.g.setAttribute("transform", `translate(${x} ${y}) rotate(${n.d[2] * v.caos})`);
      const l = radios[i]; l.setAttribute("x1", x); l.setAttribute("y1", y); l.setAttribute("x2", cx); l.setAttribute("y2", cy); l.setAttribute("opacity", v.radio);
      const p = puntos[i];
      if (v.anillo > .9 && v.fuera > .5) { const a = (t / 18000 + i / 6) * 2 * Math.PI; p.setAttribute("cx", C + R * Math.cos(a)); p.setAttribute("cy", C + R * Math.sin(a)); p.setAttribute("opacity", 1); }
      else { const f0 = quieto ? .5 : (t / 3200 + i * .37) % 1, f = paso === 4 ? 1 - f0 : f0; p.setAttribute("cx", x + (cx - x) * f); p.setAttribute("cy", y + (cy - y) * f); p.setAttribute("opacity", v.radio > .6 ? 1 : 0); }
    });
  };
  const pasos = $$(".pasos li[data-paso]"), guiaVuelta = $("#guia-vuelta");
  const medirPaso = () => {
    const linea = innerHeight * (innerWidth <= 800 ? .82 : .55); let n = 0;
    pasos.forEach((p, i) => { if ($("h3", p).getBoundingClientRect().top < linea) n = i; });
    if (n !== paso || !pasos[n].classList.contains("activo")) {
      const cambia = n !== paso; paso = n; pasos.forEach((p, i) => p.classList.toggle("activo", i === n));
      if (cambia) decir(guiaVuelta, pasos[n].dataset.dice);
    }
  };

  /* ---------- La mesa: la IA propone, la persona aprueba ---------- */
  const lista = $("#lista-areas"), panel = $("#panel-area"), guiaAreas = $("#guia-areas"), registro = $("#registro");
  const nodo = (etiqueta, texto, clase) => { const e = document.createElement(etiqueta); if (texto) e.textContent = texto; if (clase) e.className = clase; return e; };
  const anotar = texto => {
    $(".vacio", registro)?.remove();
    const li = nodo("li"), ahora = new Date(), h = nodo("time", ahora.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", hour12: false }));
    li.append(h, nodo("span", texto)); registro.prepend(li);
    while (registro.children.length > 3) registro.lastChild.remove();
  };
  const abrir = (id, usuario) => {
    const [nombre, conecta, crea, propone, [si, no], hecho, linea] = AREAS[id];
    $$("button", lista).forEach(b => { const s = b.dataset.id === id; b.setAttribute("aria-selected", s); b.tabIndex = s ? 0 : -1; });
    panel.setAttribute("aria-labelledby", "tab-" + id);
    const par = nodo("div", "", "mesa__par"), a = nodo("div"), b = nodo("div"), caja = nodo("div", "", "propuesta");
    a.append(nodo("h3", "Conecta"), nodo("p", conecta)); b.append(nodo("h3", "Crea"), nodo("p", crea)); par.append(a, b);
    const proponer = foco => {
      const botones = nodo("div"), bSi = nodo("button", si), bNo = nodo("button", no); bSi.type = bNo.type = "button";
      bSi.onclick = () => resolver("Listo. Lo hice porque tú lo aprobaste.", hecho);
      bNo.onclick = () => resolver("Entendido. No hice nada.", "Rechazaste una propuesta de " + nombre.toLowerCase());
      botones.append(bSi, bNo); caja.replaceChildren(nodo("h3", "La IA propone. Tú decides."), nodo("p", propone), botones); if (foco) bSi.focus();
    };
    const resolver = (texto, nota) => {
      anotar(nota);
      const fila = nodo("div"), otra = nodo("button", "Volver a decidir"); otra.type = "button"; otra.onclick = () => proponer(true);
      fila.append(otra); caja.replaceChildren(nodo("h3", "Tú mandas."), nodo("p", texto), fila); otra.focus({ preventScroll: true });
    };
    proponer();
    const ir = nodo("a", "Quiero partir por esto", "enlace"); ir.href = "#contacto";
    panel.replaceChildren(par, caja, ir);
    if (usuario) { panel.classList.remove("cambia"); void panel.offsetWidth; panel.classList.add("cambia"); }
    if (!usuario) return;
    decir(guiaAreas, linea);
    $("#contacto-area").textContent = `Elegiste ${nombre.toLowerCase()}. En 30 minutos vemos cómo lo haces hoy, qué puede hacer la IA y qué sigue en tus manos.`;
    $("#correo").href = `mailto:ivanignacioc@gmail.com?subject=${encodeURIComponent("Asesoría en IA: " + nombre.toLowerCase())}`;
  };
  IDS.forEach(id => {
    const b = document.createElement("button"); b.type = "button"; b.role = "tab"; b.id = "tab-" + id; b.dataset.id = id;
    b.setAttribute("role", "tab"); b.setAttribute("aria-controls", "panel-area"); b.textContent = AREAS[id][0]; b.onclick = () => abrir(id, true); lista.append(b);
  });
  lista.onkeydown = e => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); const i = (IDS.indexOf(document.activeElement.dataset.id) + d + IDS.length) % IDS.length; abrir(IDS[i], true); $("#tab-" + IDS[i]).focus();
  };
  abrir("cotizar");

  /* ---------- Video: solo corre a la vista y se puede pausar ---------- */
  const vid = $("#copiloto"), bVid = $("#copiloto-boton"); let quiere = !quieto;
  const rot_ = () => bVid.textContent = vid.paused ? "Reproducir" : "Pausar"; vid.onplay = vid.onpause = rot_; rot_();
  bVid.onclick = () => { quiere = vid.paused; quiere ? vid.play() : vid.pause(); };
  new IntersectionObserver(([x]) => x.isIntersecting && quiere ? vid.play().catch(() => {}) : vid.pause(), { threshold: .25 }).observe(vid);

  /* ---------- Movimiento base ---------- */
  if (!quieto) {
    document.documentElement.classList.add("anima");
    /* cada bloque sube 48 px y frena largo, una sola vez */
    const ve = new IntersectionObserver(xs => xs.forEach(x => { if (x.isIntersecting) { x.target.classList.add("llega"); ve.unobserve(x.target); } }), { rootMargin: "0px 0px -9% 0px" });
    const sube = (s, escalon = 0) => $$(s).forEach((e, i) => { e.classList.add("espera"); if (escalon) e.style.setProperty("--d", (i % 3) * escalon + "ms"); ve.observe(e); });
    sube(".vuelta__texto>h2,.piezas h2,.asesoria>h2,.habilidades>h2,.trabajo h2,.quien h2,.contacto h2,.llaves,.quien__texto>p,.copiloto,.contacto .bajada,.contacto .acciones,.mesa,.piezas__lista");
    sube(".modos article,.obra", 110); sube(".grupo li,.grupo>h3");
  }
  /* rueda del mouse con inercia. Teclado, barra, táctil y enlaces siguen siendo los del navegador */
  let destino = 0, inercia = false;
  if (!quieto && matchMedia("(pointer:fine)").matches) {
    addEventListener("wheel", e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (!inercia) { destino = scrollY; inercia = true; }
      destino = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, destino + e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1)));
    }, { passive: false });
    ["keydown", "pointerdown", "touchstart", "click"].forEach(e => addEventListener(e, () => { inercia = false; }, { passive: true, capture: true }));
  }
  const deslizar = dt => {
    if (!inercia) return;
    const falta = destino - scrollY;
    if (Math.abs(falta) < 1) { inercia = false; return; }
    const paso = falta * (1 - Math.exp(-dt / 135));
    scrollTo({ top: scrollY + (Math.abs(paso) < 1 ? Math.sign(falta) : paso), behavior: "instant" });
  };

  /* ---------- Un solo reloj ---------- */
  const film = window.Film && window.Film(quieto);
  let antes = 0, ix = 0, iy = 0, qx = 0, qy = 0;
  const cuadro = t => {
    const dt = Math.min(500, t - antes); antes = t;
    deslizar(dt); barra.classList.toggle("fijo", scrollY > 40); medirPaso(); elegir();
    if (activo) {
      const r = $(".asiento", activo).getBoundingClientRect(), k = quieto || !desde ? 1 : Math.min(1, (t - t0) / 1300), e = 1 - Math.pow(1 - k, 4);
      const nx = desde ? desde[0] + (r.left - desde[0]) * e : r.left, ny = desde ? desde[1] + (r.top - desde[1]) * e - Math.sin(Math.PI * e) * 16 : r.top;
      px = nx; py = ny;
      giro.style.transform = `translate(${px}px,${py}px)`; giro.style.opacity = 1;
      const meta = guias.indexOf(activo) * 360 + rot, actual = parseFloat(aro.dataset.r || 0), sig = quieto ? meta : actual + (meta - actual) * (1 - Math.exp(-dt / 560));
      aro.dataset.r = sig; aro.style.transform = `rotate(${sig}deg)`;
      const dx = mx - px - r.width / 2, dy = my - py - r.height / 2, m = Math.hypot(dx, dy) || 1, f = mx ? Math.min(5, m / 50) : 0;
      cara.style.transform = `translate(${dx / m * f}px,${dy / m * f}px)`;
      if (film) {
        /* se inclina hacia donde vuela y mira al cursor */
        const a = quieto ? 1 : 1 - Math.exp(-dt / 320); ix += ((px - qx) / Math.max(dt, 8) * .5 + dx / m * f * .06 - ix) * a; iy += ((py - qy) / Math.max(dt, 8) * .5 + dy / m * f * .06 - iy) * a; qx = px; qy = py;
        ix = Math.max(-1.1, Math.min(1.1, ix)); iy = Math.max(-1.1, Math.min(1.1, iy)); film.guia(t, sig, ix, iy, px, py, r.width);
      }
      const B = audio && !audio.paused && window.BOCAS && (BOCAS[idioma] || {})[dicho.id];
      if (B) boca.style.transform = `scale(${1 - .02 * B[Math.floor(audio.currentTime * 25)] || 1},${.45 + .2 * (B[Math.floor(audio.currentTime * 25)] || 0)})`;
    }
    if (film) film.cuadro(t, dt, paso, mx, my);
    else { const rr = rueda.getBoundingClientRect(); if (rr.bottom > 0 && rr.top < innerHeight) pintar(t, dt); }
    requestAnimationFrame(cuadro);
  };
  requestAnimationFrame(cuadro);
  addEventListener("visibilitychange", () => document.hidden && callar());
})();
