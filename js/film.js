/* La película: un solo anillo que rodea a Iván, se vuelve la rueda, atraviesa la
   cámara y reaparece al final. El scroll manda; aquí nada lo retiene. */
window.Film = quieto => {
  const $ = s => document.querySelector(s), E = window.Escena, lienzo = $("#lienzo"), cine = E(lienzo);
  let guiaCosas = [];
  if (!cine) return null;
  document.documentElement.classList.add("gl");
  const { giro, por, rgb } = E;
  const SOL = rgb("#FDE397"), PAPEL = rgb("#FFFDF6"), TINTA = rgb("#16233F"), AZUL = rgb("#1F43B4"), CIELO = rgb("#9CC0FF"), YEMA = rgb("#FBC02D"), LOZA = rgb("#F4F5FA");
  const hero = $("#inicio"), texto = $(".inicio__texto"), retrato = $(".inicio__foto"), vuelta = $("#vuelta"), fija = $(".vuelta__fija"), hueco = $(".rueda__hueco"),
        salida = $(".salida"), areas = $("#areas"), contacto = $("#contacto"), final = $(".contacto__aro"), fondo = $(".fondo"), iris = $(".iris"), rotulos = $(".rotulos");
  const NOMBRES = ["Marketing", "Ventas", "Cotizaciones", "Cobros", "Clientes", "Reportes"];
  const DES = [[-60, -14, -.16], [52, -46, .14], [34, 52, -.12], [-50, 26, .17], [-34, 48, -.14], [36, -58, .12]];
  const rot = [...NOMBRES, "Tú", "Gira solo"].map((n, i) => { const e = document.createElement("span"); e.textContent = n; if (i === 6) e.className = "tu"; if (i === 7) e.className = "solo"; rotulos.append(e); return e; });
  const META = [{ caos: 1, radio: 1, fuera: 0 }, { caos: .22, radio: .8, fuera: 0 }, { caos: 0, radio: .35, fuera: 0 }, { caos: 0, radio: 0, fuera: 1 }];
  const v = { caos: 1, radio: 1, fuera: 0 };
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mez = (a, b, k) => a + (b - a) * k, mez3 = (a, b, k) => a.map((x, i) => mez(x, b[i], k));
  let W = 0, H = 0, dpr = 1, fs = 16, R = 200, anchos = [], s1 = -1, s3 = 0, sx = 0, sy = 0, w = 0, tope = 72, ultimo = "", lento = 0, n = 0, limpio = false;

  const medir = () => {
    W = document.documentElement.clientWidth; H = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, W < 800 ? 2 : 1.5) * (lento ? .7 : 1);
    cine.tam(W, H, dpr); lienzo.style.height = H + "px";
    tope = parseFloat(getComputedStyle(fija).top) || 0;
    R = Math.min(hueco.offsetWidth, hueco.offsetHeight * 1.04) * .335; fs = lim(R * .105, 12.5, 20); rotulos.style.fontSize = fs + "px";
    anchos = rot.map(e => e.offsetWidth);
  };
  medir(); addEventListener("resize", medir); document.fonts && document.fonts.ready.then(medir);
  const cargar = () => cine.foto(retrato); retrato.complete && retrato.naturalWidth ? cargar() : retrato.addEventListener("load", cargar);
  const rotular = (e, x, y, z, op, g = 0) => { const k = 1 / (1 - z / cine.CAM); e.style.transform = `translate(${W / 2 + (x - W / 2) * k}px,${H / 2 + (y - H / 2) * k}px) translate(-50%,-50%) rotate(${g}rad) scale(${k})`; e.style.opacity = op; };
  const pared = c => { const s = `rgb(${c.map(x => Math.round(x * 255))})`; if (s !== ultimo) { ultimo = s; fondo.style.backgroundColor = s; } };

  const cuadro = (t, dt, paso, mx, my) => {
    /* si el equipo no alcanza, baja la resolución una sola vez */
    if (!lento && t > 4000 && dt < 200) { n = dt > 36 ? n + 1 : Math.max(0, n - 1); if (n > 45) { lento = 1; medir(); } }
    const Y = scrollY, k = tau => quieto ? 1 : 1 - Math.exp(-dt / tau), seg = quieto ? 0 : t / 1000;
    const largoHero = hero.offsetHeight - H, c1 = largoHero > 40 ? lim(Y / largoHero) : +(Y > H * .5);
    const st = salida.getBoundingClientRect(), c3 = quieto || !st.height ? 0 : lim((H * .75 - st.top) / (st.height - H * .25));
    if (s1 < 0) { s1 = c1; s3 = c3; }
    s1 += (c1 - s1) * k(110); s3 += (c3 - s3) * k(90);
    sx += ((mx ? mx / W - .5 : 0) - sx) * k(420); sy += ((my ? my / H - .5 : 0) - sy) * k(420);
    for (const q in v) v[q] += (META[paso][q] - v[q]) * k(320);

    const at = areas.getBoundingClientRect().top, ct = contacto.getBoundingClientRect(), enFilm = at > 0, enFinal = ct.top < H && ct.bottom > 0;
    iris.style.visibility = enFilm && s3 > .002 ? "visible" : "hidden";
    if (!enFilm && !enFinal) { if (!limpio) { limpio = true; rotulos.style.visibility = "hidden"; } cine.dibujar([], guiaCosas); return; }
    limpio = false;

    if (!enFilm) {
      rotulos.style.visibility = "hidden"; pared(SOL);
      const r = final.getBoundingClientRect(), RR = Math.min(r.width, r.height) * .36;
      cine.dibujar([{ forma: 0, R: RR, r: RR * .2, pos: [r.left + r.width / 2, r.top + r.height / 2, 0], M: giro(.62 + sy * .5 + Math.sin(seg * .5) * .08, sx * .8 - .35, 0, seg * .35), color: AZUL, color2: CIELO, arco: .083, caos: .006, t: seg, sombra: .2, sx: RR * .08, sy: RR * .3 }], guiaCosas, { piso: SOL });
      return;
    }

    /* 1. Retrato */
    const e = s1 * s1 * (3 - 2 * s1), op = 1 - suave(.4, .8, s1);
    texto.style.opacity = 1 - suave(.05, .42, s1); texto.style.transform = `translateY(${-90 * e}px)`; texto.style.visibility = s1 > .5 ? "hidden" : "visible";
    retrato.style.opacity = op; retrato.style.transform = `translateY(${e * 14}%) scale(${1 + e * .1})`;
    pared(mez3(SOL, PAPEL, suave(.3, .95, s1)));
    const f = retrato.getBoundingClientRect(), pw = f.width;
    const fr = fija.getBoundingClientRect(), Bx = fr.left + hueco.offsetLeft + hueco.offsetWidth / 2, By = tope + hueco.offsetTop + hueco.offsetHeight / 2;

    /* 3. La cámara atraviesa el anillo */
    const z3 = s3 * s3, esc = 1 + 13 * z3 * (.4 + .6 * s3), cen = suave(0, .6, s3);
    let x = mez(f.left + pw * .5, Bx, e), y = mez(f.top + f.height * .76, By, e), z = quieto ? 0 : 380 * Math.sin(Math.PI * e);
    if (s3 > 0) { x = W / 2 + (Bx - W / 2) * (1 - cen) / esc; y = H / 2 + (By - H / 2) * (1 - cen) / esc; z = cine.CAM * (1 - 1 / esc); }
    const RR = mez(pw * .47, R, e), rr = RR * mez(.085, .1, e);
    const gx = mez(1.27 + sy * .16 + Math.sin(seg * .7) * .03, Math.PI * 2 - sy * .3, e), gy = mez(sx * .15, sx * .45, e), gz = mez(-.2 + Math.sin(seg * .45) * .04, 0, e);
    const S = giro(gx, gy, gz), cosas = [];
    if (paso === 3) w += v.fuera * dt * .00022 * (quieto ? 0 : 1); else w += (Math.round(w / (Math.PI / 3)) * Math.PI / 3 - w) * k(420);
    cosas.push({ forma: 0, R: RR, r: rr, pos: [x, y, z], M: giro(gx, gy, gz, w + seg * mez(.3, .12, e)), color: AZUL, color2: CIELO, arco: .083, caos: mez(.008, .004 + v.caos * .1, e), t: seg, ocl: op, sombra: s3 > .3 ? 0 : mez(.6 * op, .2, e), sx: RR * .05, sy: RR * mez(.1, .13, e) });

    /* 2. La rueda */
    const ap = suave(H * .95, H * .3, vuelta.getBoundingClientRect().top) * (1 - suave(.0, .12, s3));
    rotulos.style.visibility = ap > .01 ? "visible" : "hidden";
    if (ap > .01) {
      const u = R / 200, en = p => { const q = por(S, p); return [x + q[0], y + q[1], z + q[2]]; };
      const tl = [R * 1.17 * v.fuera, -R * 1.17 * v.fuera, 0], tp = en(tl), rt = R * .23 * ap;
      cosas.push({ forma: 1, r: rt, pos: tp, M: giro(gx, gy, gz + v.fuera * 6.283), color: YEMA, sombra: .24, sx: rt * .25, sy: rt * .6 });
      rotular(rot[6], ...tp, ap);
      const rp = fs * 1.2 * ap;
      NOMBRES.forEach((_, i) => {
        const a = -Math.PI / 2 + i * Math.PI / 3 + w, d = DES[i], p = [R * Math.cos(a) + d[0] * u * v.caos, R * Math.sin(a) + d[1] * u * v.caos, rr * 1.15 + R * .1 * v.caos], c = en(p), g = d[2] * v.caos;
        cosas.push({ forma: 1, r: rp, largo: anchos[i] / 2 * ap - rp * .1, plano: .62, pos: c, M: giro(gx, gy, gz, g), color: TINTA, brillo: .55, sombra: .26, sx: rp * .3, sy: rp * .8, sombraAncho: 1.7 });
        rotular(rot[i], c[0], c[1], c[2] + rp * .62, ap, g);
        const rad = v.radio * ap;
        if (rad > .03) { const dx = p[0] - tl[0], dy = p[1] - tl[1], L = Math.hypot(dx, dy) / 2; cosas.push({ forma: 1, r: 2.6 * u * rad + .4, largo: L, pos: en([(p[0] + tl[0]) / 2, (p[1] + tl[1]) / 2, -rr * .2]), M: giro(gx, gy, gz, Math.atan2(dy, dx)), color: LOZA, brillo: 1.3, sombra: .14, sx: 3, sy: 9, sombraAncho: 2 });
          if (!quieto && v.radio > .5) { const q = (seg / 1.5 + i * .37) % 1; cosas.push({ forma: 1, r: 6.5 * u * rad, pos: en([mez(p[0], tl[0], q), mez(p[1], tl[1], q), 0]), M: S, color: AZUL }); } }
      });
      rotular(rot[7], x, y, z, suave(.5, 1, v.fuera) * ap);
    }
    if (s3 > 0) { const r = Math.max(RR * esc * suave(0, .28, s3), s3 > .9 ? Math.hypot(W, H) * .6 : 0); iris.style.transform = `translate(${W / 2 + (x - W / 2) * esc}px,${H / 2 + (y - H / 2) * esc}px) scale(${r / 500})`; }
    cine.dibujar(s3 < .995 ? cosas : [], guiaCosas, { piso: mez3(SOL, PAPEL, e), caja: [f.left, f.top, f.width, f.height] });
  };

  /* Giro, el guía: mismo material y mismo lienzo. Dos contextos 3D a la vez cuestan caro. */
  const guia = (t, grados, ix, iy, x, y, s) => {
    const seg = quieto ? 0 : t / 1000; x += s / 2; y += s / 2;
    guiaCosas = [
      { forma: 0, R: s * .385, r: s * .095, pos: [x, y, 0], M: giro(-iy * .5, ix * .5, 0, grados * Math.PI / 180), color: AZUL, color2: CIELO, arco: .083, caos: .008, t: seg, sombra: .3, sx: s * .03, sy: s * .1, sombraAncho: 1.7 },
      { forma: 1, r: s * .315, plano: .42, pos: [x, y, 0], M: giro(-iy * .4, ix * .4, 0), color: LOZA, brillo: .6 }
    ];
  };
  return { cuadro, guia };
};
