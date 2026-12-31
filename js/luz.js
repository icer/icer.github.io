/* La nube de luz. Miles de puntos que respiran como esfera, estallan en galaxia y se juntan en un cerebro.
   Sin librerías. Cada lugar de la página la llama con data-nube="forma"; manda el que está más al centro.
   Formas: esfera, galaxia, cerebro, polvo, globo, hoja, moneda, barras, silueta, visto.
   data-escala: tamaño. data-luz: brillo de los puntos. data-fondo: fuerza de la aurora. */
window.Nube = lienzo => {
  let calma = matchMedia("(prefers-reduced-motion:reduce)").matches;
  try { if (localStorage.getItem("animar") === "1") calma = false; } catch (e) {}
  Nube.calma = calma;
  const gl = lienzo.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const N = innerWidth < 800 ? 12000 : 28000, SUELTOS = 26, TAU = Math.PI * 2, azar = Math.random, lim = (v, a, b) => Math.min(b, Math.max(a, v));
  const campana = () => (azar() + azar() + azar() - 1.5) / 1.5;

  /* ---------- Formas: N puntos en una caja de -1 a 1; y crece hacia abajo ---------- */
  const llenar = f => { const a = new Float32Array(N * 3); for (let i = 0; i < N; i++) a.set(f(i, i / N), i * 3); return a; };
  const calco = (pinta, fondo) => {
    const L = 260, c = document.createElement("canvas"); c.width = c.height = L;
    const x = c.getContext("2d", { willReadFrequently: true }); x.translate(L / 2, L / 2); x.scale(L / 2, L / 2); x.lineCap = x.lineJoin = "round"; pinta(x);
    const d = x.getImageData(0, 0, L, L).data, s = []; let suma = 0;
    for (let i = 0; i < L * L; i++) { suma += d[i * 4] * d[i * 4 + 3] / 65025; s.push(suma); }
    return llenar(() => { const r = azar() * suma; let a = 0, b = s.length - 1; while (a < b) { const m = a + b >> 1; s[m] < r ? a = m + 1 : b = m; } const px = (a % L + azar()) / L * 2 - 1, py = (Math.floor(a / L) + azar()) / L * 2 - 1; return [px, py, fondo(px, py)]; });
  };
  const gris = v => `rgb(${v},${v},${v})`, canto = e => () => (azar() < .5 ? -1 : 1) * e * (.72 + azar() * .28);
  const caja = (x, a, b, c, d, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + c, b, a + c, b + d, r); x.arcTo(a + c, b + d, a, b + d, r); x.arcTo(a, b + d, a, b, r); x.arcTo(a, b, a + c, b, r); x.closePath(); };
  const dir = () => { const y = azar() * 2 - 1, r = Math.sqrt(1 - y * y), a = azar() * TAU; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  const TORSO = [[0, .175], [.07, .165], [.12, .19], [.16, .27], [.2, .385], [.245, .5], [.3, .605], [.37, .69], [.46, .745], [.58, .77], [.75, .765], [1.01, .74]];
  /* malla de puntos en hileras curvas; se rehace si cambia la cantidad */
  const malla = c => llenar(i => { const y = 1 - 2 * ((i % c) + .5) / c, r = Math.sqrt(1 - y * y), a = i * 2.399963229; return [Math.cos(a) * r * .84, y * .84, Math.sin(a) * r * .84]; });
  /* cada forma se calcula recién cuando hace falta, o de a una con la página ya andando */
  const HACER = {
    esfera: () => malla(N),
    polvo: () => llenar(() => [(azar() * 2 - 1) * 1.35, (azar() * 2 - 1) * 1.05, (azar() * 2 - 1) * .7]),
    galaxia: () => llenar(i => {
      const c = i % 100;
      if (c < 17) { const d = dir(), r = .27 * azar() ** 1.4; return [d[0] * r, d[1] * r * .72, d[2] * r]; }
      if (c < 66) { const t = azar() ** .85, r = .17 + .86 * t, a = (i % 2) * Math.PI + t * 6.1, g = .012 + .03 * t; return [Math.cos(a) * r + campana() * g, campana() * .014, Math.sin(a) * r + campana() * g]; }
      const r = Math.sqrt(azar()) * 1.3, a = azar() * TAU; return [Math.cos(a) * r, campana() * .06, Math.sin(a) * r];
    }),
    cerebro: () => llenar(i => {
      const c = i % 100, l = i % 2 ? 1 : -1;
      if (c < 5) { const d = dir(), r = .1 * azar() ** 1.6; return [d[0] * r, d[1] * r, d[2] * r]; }
      if (c < 86) for (let n = 0; n < 40; n++) {
        const d = dir(), sien = c >= 73; let x, y, z;
        if (sien) { x = .2 + d[0] * .5; y = .29 + d[1] * .2 - (x - .2) * .12; z = .33 + d[2] * .2; }
        else { x = d[0] * .93; y = d[1] * (d[1] > 0 ? .4 : .66) - .06 + .1 * x * x; z = .24 + d[2] * .4; if (z < .025) z = .025; }
        /* pliegues: los puntos se juntan en las líneas de los surcos */
        const p = Math.sin(7.4 * x + 3 * Math.sin(3.3 * y + l) + 2.1 * Math.sin(5 * z + 2 * x)) * Math.cos(6.8 * y + 2.7 * Math.sin(3.9 * x + 1.1 * l) + 3 * z), m = Math.abs(p);
        if (azar() > .13 + .87 * (1 - m) ** 5) continue;
        const e = 1 + .07 * m; return [x * e, y * e, z * e * l];
      }
      if (c < 95) { const d = dir(), y = Math.round(d[1] * 9) / 9, r = Math.sqrt(Math.max(0, 1 - y * y)), h = Math.hypot(d[0], d[2]) || 1; return [-.6 + d[0] / h * r * .31, .44 + y * .21, d[2] / h * r * .4]; }
      const t = azar(), a = azar() * TAU, r = .115 - .045 * t; return [-.2 - .12 * t + Math.cos(a) * r, .3 + t * .66, Math.sin(a) * r];
    }),
    globo: () => calco(x => {
      x.fillStyle = gris(70); x.strokeStyle = gris(255); x.lineWidth = .035;
      x.beginPath(); x.moveTo(-.5, .42); x.lineTo(-.66, .86); x.lineTo(-.08, .42); x.fill(); x.stroke();
      caja(x, -.94, -.72, 1.88, 1.16, .34); x.fill(); x.stroke(); x.fillStyle = gris(255);
      for (const a of [-.42, 0, .42]) { x.beginPath(); x.arc(a, -.14, .115, 0, TAU); x.fill(); }
    }, canto(.17)),
    hoja: () => calco(x => {
      x.fillStyle = gris(42); x.strokeStyle = gris(255); x.lineWidth = .03; caja(x, -.68, -.94, 1.36, 1.88, .05); x.fill(); x.stroke();
      x.fillStyle = gris(235); for (const [a, b, c, h] of [[-.52, -.76, .5, .13], [-.52, -.42, 1.04, .05], [-.52, -.26, .82, .05], [-.52, -.1, .94, .05], [-.52, .06, .6, .05]]) x.fillRect(a, b, c, h);
      x.strokeRect(.02, .42, .5, .32);
    }, (x, y) => .16 * Math.sin(x * 1.7 + y * .9) + (azar() - .5) * .03),
    moneda: () => calco(x => {
      x.fillStyle = gris(48); x.strokeStyle = gris(255); x.lineWidth = .05; x.beginPath(); x.arc(0, 0, .92, 0, TAU); x.fill(); x.stroke();
      x.lineWidth = .02; x.beginPath(); x.arc(0, 0, .76, 0, TAU); x.stroke();
      x.fillStyle = gris(255); x.font = "500 1.16px Urbanist,Arial,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("$", 0, .06);
    }, canto(.13)),
    barras: () => llenar(i => { const n = i % 4, h = [.5, .82, 1.12, 1.72][n], w = .17, cx = -.72 + n * .48, c = azar() * 3 | 0, u = azar() * 2 - 1, v = azar() * 2 - 1, y = .86 - azar() * h;
      return c === 0 ? [cx + u * w, .86 - h, v * w] : c === 1 ? [cx + u * w, y, v < 0 ? -w : w] : [cx + (v < 0 ? -w : w), y, u * w]; }),
    /* el personaje: cabeza y hombros en anillos de luz, sin rostro */
    silueta: () => llenar(i => {
      const a = azar() * TAU;
      if (i % 100 < 40) { const f = Math.PI * Math.round(azar() * 34) / 34, r = Math.sin(f); return [Math.cos(a) * r * (.3 + .035 * Math.cos(f)), -.52 - Math.cos(f) * .4, Math.sin(a) * r * .35]; }
      const k = Math.round(azar() ** 1.15 * 46) / 46; let j = 1; while (TORSO[j][0] < k) j++;
      const [k0, r0] = TORSO[j - 1], [k1, r1] = TORSO[j], r = r0 + (r1 - r0) * (k - k0) / (k1 - k0), cae = k > .62 ? (k - .62) * azar() * .7 : 0;
      return [Math.cos(a) * r * (1 + cae * .3), -.18 + k * 1.02 + cae, Math.sin(a) * r * (k < .12 ? 1 : .46)];
    }),
    visto: () => calco(x => { x.strokeStyle = gris(255); x.lineWidth = .3; x.beginPath(); x.moveTo(-.66, .06); x.lineTo(-.18, .52); x.lineTo(.72, -.5); x.stroke(); }, canto(.15))
  }, FORMAS = {}, dar = f => FORMAS[f] || (FORMAS[f] = (HACER[f] || HACER.esfera)());
  Object.keys(HACER).forEach((f, i) => setTimeout(dar, 1200 + i * 160, f));

  /* ---------- Dibujo ---------- */
  const VS = `attribute vec4 p; attribute vec2 s; uniform vec2 uTam; uniform vec3 uEje; uniform float uDpr,uLuz,uHueco,uGal; varying vec4 vC;
  void main(){ float k=900./(900.-clamp(p.z,-700.,700.)); vec2 c=uTam*.5+(p.xy-uTam*.5)*k; gl_Position=vec4(c/uTam*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
    if(s.y>2.){ gl_PointSize=(5.+s.x*9.)*uDpr; vC=vec4(.62,.52,1.,.42); return; }
    vec2 n=(p.xy-uEje.xy)/uEje.z; float r=length(n);
    gl_PointSize=(2.4+s.y*1.1+uHueco*(.75-s.y*.7)+p.w*1.5)*k*uDpr;
    float h=clamp(mix(n.y*.62+.5+n.x*.1+(s.x-.5)*.1,1.-clamp(length(n*vec2(1.,2.4))*.86,0.,1.),uGal),0.,1.);
    vec3 a=vec3(.36,1.,.70),b=vec3(.32,.66,1.),d=vec3(.50,.36,1.);
    vec3 col=h<.5?mix(a,b,h*2.):mix(b,d,h*2.-1.); col=mix(col,vec3(.93,.52,1.),clamp(n.x*.9-.45,0.,.65)*(1.-uGal)); col+=uGal*h*h*.25; col=mix(col,vec3(1.),clamp(p.w,0.,1.)*.8);
    float f=clamp(.62+p.z*.002,.16,1.)*mix(1.,.07+1.15*smoothstep(.2,.74,r),uHueco); vC=vec4(col,min(1.,f*(mix(.72,1.15,uHueco)+.45*s.y)*uLuz+p.w*.35)); }`;
  const FS = `precision mediump float; varying vec4 vC; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.08,d)*vC.a; gl_FragColor=vec4(vC.rgb*a,a*.25); }`;
  /* la aurora: seda verde agua arriba a la izquierda y azul abajo a la derecha, con grano para que no haga franjas.
     El lienzo es opaco: Safari descarta la luz sumada sobre transparencia. */
  const VH = `attribute vec2 q; varying vec2 v; void main(){ v=q*vec2(.5,-.5)+.5; gl_Position=vec4(q,0.,1.); }`;
  const FH = `precision highp float; varying vec2 v; uniform vec2 uTam; uniform vec3 uHalo; uniform float uFza,uT;
  void main(){ float an=clamp(uTam.x/uTam.y,.6,1.6); vec2 u=v+vec2(.05*sin(v.y*5.+uT*.21),.06*sin(v.x*4.-uT*.17));
    float a=smoothstep(.95,0.,length((u-vec2(.08,-.04))*vec2(1.15*an*.7,1.7))), b=smoothstep(1.,0.,length((u-vec2(1.04,1.06))*vec2(1.*an*.7,1.5)));
    float s1=.5+.5*sin(dot(u,vec2(5.,-8.))+1.9*sin(u.x*2.6+uT*.23)+uT*.19), s2=.5+.5*sin(dot(u,vec2(-3.4,7.))+1.7*sin(u.y*3.1-uT*.2)-uT*.16);
    vec3 c=vec3(.10,.40,.40)*a*(.25+.75*s1)+vec3(.16,.14,.44)*a*(1.-s1)*.6+mix(vec3(.05,.33,.36),vec3(.36,.72,.98),b*b)*b*(.3+.7*s2);
    vec2 d=(v*uTam-uHalo.xy)/uHalo.z; float r=length(d); c=c*uFza+mix(vec3(.05,.30,.28),vec3(.16,.13,.42),smoothstep(-.6,.7,d.y))*exp(-r*r*1.5)*.34*min(1.,uFza+.35);
    c+=vec3(.002,.004,.008)+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.; gl_FragColor=vec4(max(c,0.),1.); }`;
  const est = new Float32Array(N * 4), vel = new Float32Array(N * 3), fijo = new Float32Array(N * 2), rit = new Float32Array(N);
  for (let i = 0; i < N; i++) { fijo[i * 2] = azar(); fijo[i * 2 + 1] = i < SUELTOS ? 4 : azar() ** 2; rit[i] = 3.5 + azar() * 3; }
  let P, Q, u, bE, bF, bQ, lp, ls, lq, viva = false;
  const montar = () => {
    const programa = (v, f) => { const G = gl.createProgram();
      for (const [t, c] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, c); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(o)); return null; } gl.attachShader(G, o); }
      gl.linkProgram(G); return G; };
    P = programa(VS, FS); Q = programa(VH, FH); if (!P || !Q) return false;
    u = {}; for (const n of ["uTam", "uEje", "uDpr", "uLuz", "uHueco", "uGal"]) u[n] = gl.getUniformLocation(P, n); for (const n of ["uTam", "uHalo", "uFza", "uT"]) u["h" + n] = gl.getUniformLocation(Q, n);
    lp = gl.getAttribLocation(P, "p"); ls = gl.getAttribLocation(P, "s"); lq = gl.getAttribLocation(Q, "q");
    bE = gl.createBuffer(); bF = gl.createBuffer(); bQ = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bQ); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, bF); gl.bufferData(gl.ARRAY_BUFFER, fijo, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, bE); gl.bufferData(gl.ARRAY_BUFFER, est, gl.DYNAMIC_DRAW);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return viva = true;
  };
  if (!montar()) return null;
  /* el iPhone puede soltar el lienzo al cambiar de app: se vuelve a armar solo */
  lienzo.addEventListener("webglcontextlost", e => { e.preventDefault(); viva = false; });
  lienzo.addEventListener("webglcontextrestored", () => { montar(); medir(); });

  let W = 1, H = 1, D = 1, mx = -9e3, my = -9e3, nx = 0, ny = 0, gx = 0, gy = 0, antes = 0, ys = scrollY, forma = "", F = dar("esfera"), luz = 0, hx = 0, hy = 0, hr = 1, fza = 0, hueco = 1, gal = 0, abre = 0, brio = 0, empuje = 0, onda = null, primera = true, lento = 0, baja = 0, n = N, reloj = 0, lugar = null, cyA = 0;
  const medir = () => { W = document.documentElement.clientWidth; H = lienzo.clientHeight || innerHeight; D = Math.min(devicePixelRatio || 1, 2) * (baja > 1 ? .7 : 1); lienzo.width = W * D; lienzo.height = H * D; gl.viewport(0, 0, lienzo.width, lienzo.height); };
  medir(); addEventListener("resize", medir);
  const mira = (x, y) => { if (calma) return; if (mx > -1e3) empuje += Math.hypot(x - mx, y - my) * .0016; mx = x; my = y; nx = mx / W - .5; ny = my / H - .5; };
  const suelta = () => { mx = my = -9e3; nx = ny = 0; };
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") mira(e.clientX, e.clientY); }, { passive: true }); document.addEventListener("pointerleave", suelta);
  for (const t of ["touchstart", "touchmove"]) addEventListener(t, e => mira(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  for (const t of ["touchend", "touchcancel"]) addEventListener(t, suelta, { passive: true });
  const lugares = [...document.querySelectorAll("[data-nube]")];

  const cuadro = t => {
    requestAnimationFrame(cuadro); if (!viva) return;
    const ms = Math.min(50, t - antes || 16); antes = t; const dt = ms / 1000; reloj += dt * (calma ? .35 : 1); const s = reloj, va = v => 1 - Math.exp(-dt * v);
    if (t > 4000 && baja < 2) { lento = ms > 36 ? lento + 1 : Math.max(0, lento - 1); if (lento > 45) { baja++; lento = 0; n = Math.round(N * (baja > 1 ? .38 : .62)); FORMAS.esfera = malla(n); F = dar(forma); medir(); } }
    let L = null, m = 1e9;
    for (const e of lugares) { const r = e.getBoundingClientRect(); if (!r.width) continue; const d = Math.max(0, r.top - H * .5, H * .5 - r.bottom); if (d < m) { m = d; L = [e, r]; } }
    if (!L) return;
    const [e, r] = L, nueva = e.dataset.nube, polvo = nueva === "polvo", dy = scrollY - ys; ys = scrollY;
    const RP = Math.max(W, H) * .55, cx = r.left + r.width / 2, cy = polvo ? H / 2 : r.top + r.height / 2, R = polvo ? RP : Math.min(r.width, r.height) / 2 * (+e.dataset.escala || 1);
    /* la nube acompaña al lugar que la llama: en una sección fija no se mueve aunque la página baje */
    const dl = e === lugar && !polvo ? cy - cyA : 0; lugar = e; cyA = cy;
    if (nueva !== forma) { forma = nueva; F = dar(forma); if (!primera) { abre = 1; if (calma) luz = 0; } }
    abre *= Math.exp(-dt * 2); const q0 = calma ? 0 : lim((abre - .24) / .6, 0, 1), mez = q0 * q0 * (3 - 2 * q0), saltar = primera || calma;
    if (!calma) empuje += Math.min(60, Math.abs(dy)) * .0022; empuje = Math.min(1.4, empuje * Math.exp(-dt * 2.4)); brio += (empuje - brio) * va(4);
    const c = saltar ? 1 : va(3); hx += (cx - hx) * c; hy += dl; hy += (cy - hy) * c; hr += (R - hr) * c;
    luz += ((+e.dataset.luz || 1) - luz) * va(1.7); fza += ((+e.dataset.fondo || .34) - fza) * (primera ? 1 : va(1.6));
    hueco += ((forma === "esfera" ? 1 : 0) - hueco) * (saltar ? 1 : va(2.4)); gal += ((forma === "galaxia" ? 1 : 0) - gal) * (saltar ? 1 : va(2.4));
    gx += (ny * .55 - gx) * va(1.8); gy += (nx * 1 - gy) * va(1.8);
    const esf = forma === "esfera", gx0 = forma === "galaxia", ry = (esf ? s * .13 : gx0 ? -s * .24 : forma === "cerebro" ? .42 + Math.sin(s * .36) * .42 : Math.sin(s * .42) * .34 - .16) + gy, rx = gx * (gx0 ? .22 : 1) + (gx0 ? .27 : forma === "cerebro" ? .1 : 0) + Math.sin(s * .3) * .06;
    const cyr = Math.cos(ry), syr = Math.sin(ry), cxr = Math.cos(rx), sxr = Math.sin(rx), radio = Math.min(170, W * .2), A = 1 + brio * 1.1, POL = dar("polvo");
    if (onda && (onda.r += dt * onda.v) > Math.max(W, H) * 1.1) onda = null;
    for (let i = 0, a = 0, b = 0; i < n; i++, a += 3, b += 4) {
      let x = F[a], y = F[a + 1], z = F[a + 2], tx, ty, tz;
      if (i < SUELTOS || polvo) { x = POL[a] + .04 * Math.sin(s * .3 + i); y = POL[a + 1] + .04 * Math.cos(s * .24 + i * 1.7); tx = W / 2 + x * RP; ty = H / 2 + y * RP; tz = POL[a + 2] * RP * .5; }
      else {
        if (esf) { const q = 1 + A * (.075 * Math.sin(5.2 * x + 1.7 * Math.sin(3.6 * y + s * .5) + s * .62) + .07 * Math.sin(6.6 * y + 2 * Math.sin(3.4 * z - s * .42) - s * .5) + .045 * Math.sin(10.5 * z + 5 * x + 1.4 * Math.sin(4 * y + s * .7) + s * .8)); x *= q; y *= q; z *= q; }
        else if (forma === "cerebro" && i % 100 < 5) { const q = 1 + .5 * Math.max(0, Math.sin(s * 2.1)) + brio; x *= q; y *= q; z *= q; }
        const x1 = x * cyr + z * syr, z1 = z * cyr - x * syr; tx = cx + x1 * R; ty = cy + (y * cxr - z1 * sxr) * R; tz = (y * sxr + z1 * cxr) * R;
        if (mez > 0) { tx += (W / 2 + POL[a] * RP - tx) * mez; ty += (H / 2 + POL[a + 1] * RP - ty) * mez; tz += (POL[a + 2] * RP - tz) * mez; }
      }
      if (saltar) { est[b] = tx; est[b + 1] = ty; est[b + 2] = tz; if (onda === null) est[b + 3] = 0; continue; }
      est[b + 1] += i < SUELTOS || polvo ? -dy * .3 : dl * .94;
      const w = rit[i], w2 = w * w, am = 2 * w;
      let ax = (tx - est[b]) * w2 - vel[a] * am, ay = (ty - est[b + 1]) * w2 - vel[a + 1] * am; const az = (tz - est[b + 2]) * w2 - vel[a + 2] * am;
      const ex = est[b] - mx, ey = est[b + 1] - my, d2 = ex * ex + ey * ey;
      if (d2 < radio * radio) { const d = Math.sqrt(d2) + .01, f = (1 - d / radio) ** 2 * 3000; ax += ex / d * f; ay += ey / d * f; }
      if (onda) { const ox = est[b] - onda.x, oy = est[b + 1] - onda.y, d = Math.sqrt(ox * ox + oy * oy) + .01; if (Math.abs(d - onda.r) < 46) { ax += ox / d * 2600 * onda.f; ay += oy / d * 2600 * onda.f; est[b + 3] = onda.f; } }
      vel[a] += ax * dt; vel[a + 1] += ay * dt; vel[a + 2] += az * dt;
      est[b] += vel[a] * dt; est[b + 1] += vel[a + 1] * dt; est[b + 2] += vel[a + 2] * dt; est[b + 3] *= Math.exp(-dt * 1.3);
    }
    primera = false;
    gl.useProgram(Q); gl.bindBuffer(gl.ARRAY_BUFFER, bQ); gl.enableVertexAttribArray(lq); gl.vertexAttribPointer(lq, 2, gl.FLOAT, false, 0, 0); gl.uniform2f(u.huTam, W, H); gl.uniform3f(u.huHalo, hx, hy, hr); gl.uniform1f(u.huFza, fza); gl.uniform1f(u.huT, s); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, bF); gl.enableVertexAttribArray(ls); gl.vertexAttribPointer(ls, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, bE); gl.bufferSubData(gl.ARRAY_BUFFER, 0, est.subarray(0, n * 4)); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 4, gl.FLOAT, false, 0, 0);
    gl.uniform2f(u.uTam, W, H); gl.uniform3f(u.uEje, hx, hy, hr); gl.uniform1f(u.uDpr, D); gl.uniform1f(u.uLuz, luz); gl.uniform1f(u.uHueco, hueco); gl.uniform1f(u.uGal, gal); gl.drawArrays(gl.POINTS, 0, n);
  };
  requestAnimationFrame(cuadro);
  /* pulso: una onda de luz recorre la nube. fuerza 1 cuando tú apruebas; menos mientras piensa */
  return { pulso(x, y, f = 1) { if (!calma) onda = { x, y, r: 0, v: Math.max(W, H) * .75, f }; }, centro: () => [hx, hy] };
};
