/* La película: un solo aro de acero (la IA) que pasa detrás de Iván, conecta las piezas, crea,
   vuelve a sus órdenes y reaparece al final. Todo se mueve lento y frena largo.
   El scroll manda; aquí nada lo retiene. */
window.Film = quieto => {
  const $ = s => document.querySelector(s), E = window.Escena, lienzo = $("#lienzo"), cine = E(lienzo);
  let guiaCosas = [];
  if (!cine) return null;
  document.documentElement.classList.add("gl");
  const { giro, por, rgb } = E;
  const NOCHE = rgb("#08090B"), FONDO = rgb("#111216"), PIEZA = rgb("#1E1F25"), ACERO = rgb("#8C8D91"), HUESO = rgb("#F2F2F0"), RAYO = rgb("#6E6F75");
  const hero = $("#inicio"), texto = $(".inicio__texto"), retrato = $(".inicio__foto"), marco = $(".inicio__marco"), vuelta = $("#vuelta"), fija = $(".vuelta__fija"), hueco = $(".rueda__hueco"),
        areas = $("#piezas"), contacto = $("#contacto"), final = $(".contacto__aro"), fondo = $(".fondo"), rotulos = $(".rotulos");
  const NOMBRES = ["Atraer", "Responder", "Cotizar", "Cobrar", "Cuidar", "Medir"];
  const DES = [[-34, -8, -.07], [28, -26, .06], [18, 30, -.05], [-28, 14, .07], [-20, 28, -.06], [20, -32, .05]];
  const rot = [...NOMBRES, "Tú", "IA"].map((n, i) => { const e = document.createElement("span"); e.textContent = n; if (i === 6) e.className = "tu"; if (i === 7) e.className = "solo"; rotulos.append(e); return e; });
  /* hoy, ordenar, conectar, crear, controlar. manda: 0 todo llega a ti, 1 tú das la orden */
  const META = [{ caos: 1, radio: 1, fuera: 0, crea: 0, manda: 0 }, { caos: .22, radio: .8, fuera: 0, crea: 0, manda: 0 }, { caos: 0, radio: 0, fuera: 1, crea: 0, manda: 0 }, { caos: 0, radio: 0, fuera: 1, crea: 1, manda: 0 }, { caos: 0, radio: 1, fuera: 0, crea: 0, manda: 1 }];
  const v = { caos: 1, radio: 1, fuera: 0, crea: 0, manda: 0 };
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mez = (a, b, k) => a + (b - a) * k, mez3 = (a, b, k) => a.map((x, i) => mez(x, b[i], k));
  let W = 0, H = 0, dpr = 1, fs = 16, R = 200, anchos = [], s1 = -1, sx = 0, sy = 0, w = 0, tope = 72, ultimo = "", lento = 0, n = 0, limpio = false;

  const medir = () => {
    W = document.documentElement.clientWidth; H = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, W < 800 ? 2 : 1.5) * (lento ? .7 : 1);
    cine.tam(W, H, dpr); lienzo.style.height = H + "px";
    tope = parseFloat(getComputedStyle(fija).top) || 0;
    R = Math.min(hueco.offsetWidth, hueco.offsetHeight * 1.04) * .335; fs = lim(R * .105, 12.5, 20); rotulos.style.fontSize = fs + "px";
    anchos = rot.map(e => e.offsetWidth);
  };
  medir(); addEventListener("resize", medir); document.fonts && document.fonts.ready.then(medir);
  const rotular = (e, x, y, z, op, g = 0) => { const k = 1 / (1 - z / cine.CAM); e.style.transform = `translate(${W / 2 + (x - W / 2) * k}px,${H / 2 + (y - H / 2) * k}px) translate(-50%,-50%) rotate(${g}rad) scale(${k})`; e.style.opacity = op; };
  const pared = c => { const s = `rgb(${c.map(x => Math.round(x * 255))})`; if (s !== ultimo) { ultimo = s; fondo.style.backgroundColor = s; } };

  let t0 = -1;
  const cuadro = (t, dt, paso, mx, my) => {
    if (t0 < 0) t0 = t;
    /* si el equipo no alcanza, baja la resolución una sola vez */
    if (!lento && t > 4000 && dt < 200) { n = dt > 36 ? n + 1 : Math.max(0, n - 1); if (n > 45) { lento = 1; medir(); } }
    const Y = scrollY, k = tau => quieto ? 1 : 1 - Math.exp(-dt / tau), seg = quieto ? 0 : t / 1000;
    const largoHero = hero.offsetHeight - H, c1 = largoHero > 40 ? lim(Y / largoHero) : +(Y > H * .5);
    if (s1 < 0) s1 = c1;
    s1 += (c1 - s1) * k(170);
    sx += ((mx ? mx / W - .5 : 0) - sx) * k(1100); sy += ((my ? my / H - .5 : 0) - sy) * k(1100);
    for (const q in v) v[q] += (META[paso][q] - v[q]) * k(620);

    const at = areas.getBoundingClientRect().top, ct = contacto.getBoundingClientRect(), enFilm = at > 0, enFinal = ct.top < H && ct.bottom > 0;
    if (!enFilm && !enFinal) { if (!limpio) { limpio = true; rotulos.style.visibility = "hidden"; pared(FONDO); } cine.dibujar([], guiaCosas); return; }
    limpio = false;

    if (!enFilm) {
      rotulos.style.visibility = "hidden"; pared(FONDO);
      const r = final.getBoundingClientRect(), RR = Math.min(r.width, r.height) * .38;
      cine.dibujar([{ forma: 0, R: RR, r: RR * .055, pos: [r.left + r.width / 2, r.top + r.height / 2, 0], M: giro(.5 + sy * .25 + Math.sin(seg * .3) * .06, sx * .4 - .45, 0, seg * .16), color: ACERO, color2: HUESO, arco: .083, caos: .002, t: seg }], guiaCosas, { piso: FONDO });
      return;
    }

    /* 1. Retrato: el aro es un halo que pasa por detrás */
    const e = s1 * s1 * (3 - 2 * s1), op = 1 - suave(.25, .8, s1);
    texto.style.opacity = 1 - suave(.05, .5, s1); texto.style.transform = `translateY(${-70 * e}px)`; texto.style.visibility = s1 > .55 ? "hidden" : "visible";
    marco.style.opacity = op; retrato.style.transform = `translateY(${e * 5}%) scale(${1 + e * .05})`;
    pared(mez3(NOCHE, FONDO, suave(.2, .9, s1)));
    const f = marco.getBoundingClientRect(), fr = fija.getBoundingClientRect(), Bx = fr.left + hueco.offsetLeft + hueco.offsetWidth / 2, By = Math.min(tope, fr.top) + hueco.offsetTop + hueco.offsetHeight / 2;
    const x = mez(f.left + f.width * .5, Bx, e), y = mez(f.top + f.height * .44, By, e), z = quieto ? 0 : 120 * Math.sin(Math.PI * e);
    const halo = Math.min(f.width * .455, W - 18 - (f.left + f.width * .5)), RR = mez(halo, R, e), rr = RR * mez(.014, .05, e), nace = quieto ? 1 : suave(500, 2600, t - t0);
    const gx = mez(.2 + sy * .1 + Math.sin(seg * .35) * .03, -sy * .16, e), gy = mez(-.34 + sx * .14 + Math.sin(seg * .27) * .04, sx * .22, e) + .5 * Math.sin(Math.PI * e), S = giro(gx, gy, 0), cosas = [];
    if (paso === 2 || paso === 3) w += v.fuera * dt * .00011 * (quieto ? 0 : 1); else w += (Math.round(w / (Math.PI / 3)) * Math.PI / 3 - w) * k(900);
    cosas.push({ forma: 0, R: RR * mez(.94, 1, nace), r: rr, pos: [x, y, z], M: giro(gx, gy, 0, w + seg * mez(.14, .07, e)), color: ACERO, color2: HUESO, arco: .083, caos: mez(.001, .002 + v.caos * .012, e), t: seg, alfa: nace, fin: e > .7 ? undefined : [f.top + f.height * .5 + e * H * 3, f.top + f.height * .8 + e * H * 3] });

    /* 2. La rueda */
    const ap = suave(H * .9, H * .2, vuelta.getBoundingClientRect().top);
    rotulos.style.visibility = ap > .01 ? "visible" : "hidden";
    if (ap > .01) {
      const u = R / 200, en = p => { const q = por(S, p); return [x + q[0], y + q[1], z + q[2]]; };
      const tl = [R * 1.13 * v.fuera, -R * 1.13 * v.fuera, 0], tp = en(tl), rt = R * (.2 + .06 * v.manda) * ap;
      cosas.push({ forma: 1, r: rt, pos: tp, M: S, color: HUESO, brillo: .5 });
      rotular(rot[6], ...tp, ap);
      const rp = fs * 1.2 * ap;
      NOMBRES.forEach((_, i) => {
        const a = -Math.PI / 2 + i * Math.PI / 3 + w, d = DES[i], p = [R * Math.cos(a) + d[0] * u * v.caos, R * Math.sin(a) + d[1] * u * v.caos, rr * 1.6 + R * .06 * v.caos], c = en(p), g = d[2] * v.caos;
        cosas.push({ forma: 1, r: rp, largo: anchos[i] / 2 * ap - rp * .1, plano: .5, pos: c, M: giro(gx, gy, 0, g), color: PIEZA, brillo: .8 });
        rotular(rot[i], c[0], c[1], c[2] + rp * .55, ap, g);
        const rad = v.radio * ap;
        if (rad > .03) { const dx = p[0] - tl[0], dy = p[1] - tl[1], L = Math.hypot(dx, dy) / 2; cosas.push({ forma: 1, r: 1.1 * u * rad + .2, largo: L, pos: en([(p[0] + tl[0]) / 2, (p[1] + tl[1]) / 2, -rr * .2]), M: giro(gx, gy, 0, Math.atan2(dy, dx)), color: RAYO, brillo: .4 });
          if (!quieto && v.radio > .5) { const f0 = (seg / 3.2 + i * .37) % 1, q = v.manda > .5 ? 1 - f0 : f0; cosas.push({ forma: 1, r: 4.2 * u * rad * Math.sin(Math.PI * f0) + .2, pos: en([mez(p[0], tl[0], q), mez(p[1], tl[1], q), 0]), M: S, color: HUESO, brillo: .5 }); } }
        /* crear: del centro del aro salen piezas nuevas hacia cada área */
        if (v.crea > .05) { const q = quieto ? .55 : (seg / 4.6 + i / 6) % 1, m = .36 + .46 * q; cosas.push({ forma: 1, r: 9 * u * v.crea * ap * Math.sin(Math.PI * q) + .2, pos: en([p[0] * m, p[1] * m, rr * .6]), M: S, color: HUESO, brillo: .5 }); }
      });
      rotular(rot[7], x, y, z, suave(.5, 1, v.fuera) * ap);
    }
    cine.dibujar(cosas, guiaCosas, { piso: FONDO });
  };

  /* Giro, el guía: mismo material y mismo lienzo. Dos contextos 3D a la vez cuestan caro. */
  const guia = (t, grados, ix, iy, x, y, s) => {
    const seg = quieto ? 0 : t / 1000; x += s / 2; y += s / 2;
    guiaCosas = [
      { forma: 0, R: s * .41, r: s * .058, pos: [x, y, 0], M: giro(-iy * .4, ix * .4, 0, grados * Math.PI / 180), color: ACERO, color2: HUESO, arco: .083, caos: .002, t: seg },
      { forma: 1, r: s * .315, plano: .42, pos: [x, y, 0], M: giro(-iy * .32, ix * .32, 0), color: HUESO, brillo: .5 }
    ];
  };
  return { cuadro, guia };
};
