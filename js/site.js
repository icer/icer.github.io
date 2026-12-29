(() => {
  const G = window.GUIA, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const leer = k => { try { return localStorage.getItem(k); } catch { return null; } };

  /* ---------- Áreas: textos del sitio ---------- */
  const AREAS = {
    marketing:    ["Marketing", "Publicas cuando queda tiempo y no sabes qué aviso trajo a quién.", "Campañas conectadas a la tienda, correos por etapa y cada contacto con su origen registrado.", "Qué se ofrece y cuánto se invierte."],
    ventas:       ["Ventas", "Los pedidos llegan por cinco lados y alguien los pasa a mano.", "Una tienda que muestra stock, cobra y confirma a cualquier hora. Los carros abandonados se retoman solos.", "Precios, descuentos y excepciones."],
    cotizaciones: ["Cotizaciones", "Cada cotización parte de copiar la anterior y rogar que cuadre.", "El cliente pide, el sistema calcula con tus reglas y deja el documento listo para enviar.", "Aprobar las que se salen de la lista."],
    cobros:       ["Cobros", "Revisas la cuenta para saber quién pagó y te cuesta insistir.", "Links de pago, avisos antes del vencimiento y un registro de lo pendiente siempre al día.", "A quién le das más plazo."],
    clientes:     ["Clientes", "Contestas lo mismo todo el día: precio, horario, despacho.", "Un agente de IA responde con la información real de tu negocio y te pasa la conversación cuando hace falta una persona.", "Los casos delicados."],
    reportes:     ["Reportes", "El cierre de mes es una tarde armando planillas.", "Un resumen que llega solo, con lo que entró, lo que salió y lo que se está atrasando.", "Qué cambiar el mes que viene."]
  };
  const IDS = Object.keys(AREAS);

  /* ---------- Voz e idioma ---------- */
  let idioma = leer("giro-idioma"); if (!G.idiomas[idioma]) idioma = "es";
  let voz = false, audio = null, activo = null, turno = 0, dicho = { id: "", fin: true };
  const boca = $(".giro__boca");
  const cuerpo = document.body, bVoz = $("#voz");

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
    p.lang = idioma; p.replaceChildren(...t.split(" ").map((w, i) => {
      const s = document.createElement("span"); s.textContent = w;
      s.style.animationDelay = animar ? i * 55 + "ms" : "0ms"; return s;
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
    for (const p of pasos) { if (!sigue()) return; const r = $("h3", p).getBoundingClientRect(); await ir(r.top + scrollY - innerHeight * (innerWidth <= 800 ? .72 : .42), p === pasos[0] ? 4200 : 2200); await oir(p.dataset.dice); }
    if (sigue()) { await ir($("#areas").getBoundingClientRect().top + scrollY, 5200); }
  };

  /* ---------- La rueda ---------- */
  const NS = "http://www.w3.org/2000/svg", rueda = $("#rueda"), R = 200, C = 300;
  const el = (n, a, padre = rueda) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); padre.append(e); return e; };
  const orden = ["marketing", "ventas", "cotizaciones", "cobros", "clientes", "reportes"];
  const largo = 2 * Math.PI * R;
  const anillo = el("circle", { cx: C, cy: C, r: R, fill: "none", stroke: "#8DB2F7", "stroke-width": 16, "stroke-dasharray": largo, transform: `rotate(-90 ${C} ${C})` });
  const radios = orden.map(() => el("line", { stroke: "#16233F", "stroke-width": 3 }));
  const puntos = orden.map(() => el("circle", { r: 8, fill: "#2448B0" }));
  const tu = el("g", {});
  el("circle", { r: 50, fill: "#FDE397", stroke: "#16233F", "stroke-width": 4 }, tu);
  const tuTexto = el("text", { "text-anchor": "middle", y: 10, "font-size": 30, fill: "#16233F" }, tu); tuTexto.textContent = "Tú";
  const solo = el("text", { x: C, y: C + 12, "text-anchor": "middle", "font-size": 38, fill: "#2448B0" }); solo.textContent = "Gira solo";
  const DES = [[-60, -14, -9], [52, -46, 8], [34, 52, -7], [-50, 26, 10], [-34, 48, -8], [36, -58, 7]];
  const nodos = orden.map((id, i) => {
    const g = el("g", {}); el("rect", { x: -80, y: -29, width: 160, height: 58, rx: 29, fill: "#16233F" }, g);
    el("text", { "text-anchor": "middle", y: 8, "font-size": 23, fill: "#fff" }, g).textContent = AREAS[id][0];
    const a = (-90 + i * 60) * Math.PI / 180;
    return { g, x: C + R * Math.cos(a), y: C + R * Math.sin(a), d: DES[i] };
  });
  let paso = 0; const v = { caos: 1, radio: 1, anillo: 0, fuera: 0 };
  const META = [{ caos: 1, radio: 1, anillo: 0, fuera: 0 }, { caos: 0, radio: .35, anillo: 0, fuera: 0 }, { caos: 0, radio: .12, anillo: 1, fuera: 0 }, { caos: 0, radio: 0, anillo: 1, fuera: 1 }];
  const pintar = (t, dt) => {
    for (const k in v) v[k] += (META[paso][k] - v[k]) * (quieto ? 1 : 1 - Math.exp(-dt / 260));
    anillo.setAttribute("stroke-dashoffset", largo * (1 - v.anillo));
    const cx = C + 240 * v.fuera, cy = C - 238 * v.fuera;
    tu.setAttribute("transform", `translate(${cx} ${cy})`); solo.setAttribute("opacity", Math.max(0, v.fuera * 2 - 1));
    nodos.forEach((n, i) => {
      const x = n.x + n.d[0] * v.caos, y = n.y + n.d[1] * v.caos;
      n.g.setAttribute("transform", `translate(${x} ${y}) rotate(${n.d[2] * v.caos})`);
      const l = radios[i]; l.setAttribute("x1", x); l.setAttribute("y1", y); l.setAttribute("x2", cx); l.setAttribute("y2", cy); l.setAttribute("opacity", v.radio);
      const p = puntos[i];
      if (v.anillo > .9) { const a = (t / 9000 + i / 6) * 2 * Math.PI; p.setAttribute("cx", C + R * Math.cos(a)); p.setAttribute("cy", C + R * Math.sin(a)); p.setAttribute("opacity", 1); }
      else { const f = quieto ? .5 : (t / 1500 + i * .37) % 1; p.setAttribute("cx", x + (cx - x) * f); p.setAttribute("cy", y + (cy - y) * f); p.setAttribute("opacity", v.radio > .6 ? 1 : 0); }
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

  /* ---------- Selector de áreas ---------- */
  const lista = $("#lista-areas"), panel = $("#panel-area"), guiaAreas = $("#guia-areas");
  const abrir = (id, usuario) => {
    const [nombre, hoy, solo_, tuyo] = AREAS[id];
    $$("button", lista).forEach(b => { const s = b.dataset.id === id; b.setAttribute("aria-selected", s); b.tabIndex = s ? 0 : -1; });
    panel.setAttribute("aria-labelledby", "tab-" + id);
    panel.innerHTML = `<div><h4>Hoy</h4><p>${hoy}</p></div><div><h4>Andando solo</h4><p class="grande">${solo_}</p></div><div><h4>Tú decides</h4><p>${tuyo}</p></div><a class="btn" href="#contacto">Quiero soltar esto</a>`;
    if (!usuario) return;
    decir(guiaAreas, id);
    $("#contacto-area").textContent = `Elegiste ${nombre.toLowerCase()}. En 30 minutos vemos cómo lo haces hoy, si se puede soltar y por dónde partir.`;
    $("#correo").href = `mailto:ivanignacioc@gmail.com?subject=${encodeURIComponent("Quiero soltar: " + nombre)}`;
  };
  IDS.forEach(id => {
    const b = document.createElement("button"); b.type = "button"; b.role = "tab"; b.id = "tab-" + id; b.dataset.id = id;
    b.setAttribute("role", "tab"); b.setAttribute("aria-controls", "panel-area"); b.textContent = AREAS[id][0]; b.onclick = () => abrir(id, true); lista.append(b);
  });
  lista.onkeydown = e => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); const i = (IDS.indexOf(document.activeElement.dataset.id) + d + IDS.length) % IDS.length; abrir(IDS[i], true); $("#tab-" + IDS[i]).focus();
  };
  abrir("marketing");

  /* ---------- Video: solo corre a la vista y se puede pausar ---------- */
  const vid = $("#copiloto"), bVid = $("#copiloto-boton"); let quiere = !quieto;
  const rot_ = () => bVid.textContent = vid.paused ? "Reproducir" : "Pausar"; vid.onplay = vid.onpause = rot_; rot_();
  bVid.onclick = () => { quiere = vid.paused; quiere ? vid.play() : vid.pause(); };
  new IntersectionObserver(([x]) => x.isIntersecting && quiere ? vid.play().catch(() => {}) : vid.pause(), { threshold: .25 }).observe(vid);

  /* ---------- Un solo reloj ---------- */
  const film = window.Film && window.Film(quieto);
  let antes = 0, ix = 0, iy = 0, qx = 0, qy = 0;
  const cuadro = t => {
    const dt = Math.min(500, t - antes); antes = t;
    medirPaso(); elegir();
    if (activo) {
      const r = $(".asiento", activo).getBoundingClientRect(), k = quieto || !desde ? 1 : Math.min(1, (t - t0) / 850), e = 1 - Math.pow(1 - k, 3);
      const nx = desde ? desde[0] + (r.left - desde[0]) * e : r.left, ny = desde ? desde[1] + (r.top - desde[1]) * e - Math.sin(Math.PI * e) * 46 : r.top;
      px = nx; py = ny;
      giro.style.transform = `translate(${px}px,${py}px)`; giro.style.opacity = 1;
      const meta = guias.indexOf(activo) * 360 + rot, actual = parseFloat(aro.dataset.r || 0), sig = quieto ? meta : actual + (meta - actual) * (1 - Math.exp(-dt / 220));
      aro.dataset.r = sig; aro.style.transform = `rotate(${sig}deg)`;
      const dx = mx - px - r.width / 2, dy = my - py - r.height / 2, m = Math.hypot(dx, dy) || 1, f = mx ? Math.min(5, m / 50) : 0;
      cara.style.transform = `translate(${dx / m * f}px,${dy / m * f}px)`;
      if (film) {
        /* se inclina hacia donde vuela y mira al cursor */
        const a = quieto ? 1 : 1 - Math.exp(-dt / 140); ix += ((px - qx) / Math.max(dt, 8) * .5 + dx / m * f * .06 - ix) * a; iy += ((py - qy) / Math.max(dt, 8) * .5 + dy / m * f * .06 - iy) * a; qx = px; qy = py;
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
