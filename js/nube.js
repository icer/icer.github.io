/* La nube: miles de puntos de luz que pasan de una forma a otra. Sin librerías.
   Cada sección marca un lugar con data-nube="forma"; la nube va hacia el que está más al centro.
   Formas: orbe, polvo, globo, hoja, moneda, barras, silueta, visto. */
window.Nube = lienzo => {
  const gl = lienzo.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) return null;
  const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches, fino = matchMedia("(pointer:fine)").matches;
  const N = innerWidth < 800 ? 9000 : 20000, TAU = Math.PI * 2, HILOS = innerWidth < 800 ? 54 : 82, azar = Math.random;

  /* ---------- Formas: N puntos dentro de una caja de -1 a 1 ---------- */
  const llenar = f => { const a = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const p = f(i, i / N); a[i * 3] = p[0]; a[i * 3 + 1] = p[1]; a[i * 3 + 2] = p[2]; } return a; };
  /* dibuja en un lienzo chico y reparte los puntos según el brillo */
  const calco = (pinta, fondo) => {
    const L = 260, c = document.createElement("canvas"); c.width = c.height = L;
    const x = c.getContext("2d", { willReadFrequently: true }); x.translate(L / 2, L / 2); x.scale(L / 2, L / 2); x.lineCap = x.lineJoin = "round"; pinta(x);
    const d = x.getImageData(0, 0, L, L).data, s = []; let suma = 0;
    for (let i = 0; i < L * L; i++) { suma += d[i * 4] * d[i * 4 + 3] / 65025; s.push(suma); }
    return llenar(() => { const r = azar() * suma; let a = 0, b = s.length - 1; while (a < b) { const m = a + b >> 1; s[m] < r ? a = m + 1 : b = m; } const px = (a % L + azar()) / L * 2 - 1, py = (Math.floor(a / L) + azar()) / L * 2 - 1; return [px, py, fondo(px, py)]; });
  };
  const gris = v => `rgb(${v},${v},${v})`, caja = (x, a, b, c, d, r) => { x.beginPath(); x.roundRect(a, b, c, d, r); };
  const canto = e => () => (azar() < .5 ? -1 : 1) * e * (.72 + azar() * .28);
  const bola = (i, k) => { const y = 1 - 2 * k, r = Math.sqrt(1 - y * y), a = i * 2.399963; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  const TORSO = [[0, .175], [.07, .165], [.12, .19], [.16, .27], [.2, .385], [.245, .5], [.3, .605], [.37, .69], [.46, .745], [.58, .77], [.75, .765], [1.01, .74]];
  const FORMAS = {
    orbe: llenar((i, k) => { if (i % 14 === 0) { const p = bola(i, k), r = .5 + azar() * .62; return p.map(v => v * r); }
      const v = Math.round(azar() * HILOS) / HILOS, f = Math.PI * v, a = Math.round(azar() * HILOS * 2.6) / HILOS / 2.6 * TAU, q = Math.sin(f) * .84; return [Math.cos(a) * q, Math.cos(f) * .84, Math.sin(a) * q]; }),
    polvo: llenar(() => [(azar() * 2 - 1) * 2.6, (azar() * 2 - 1) * 1.5, (azar() * 2 - 1) * 1.1]),
    globo: calco(x => {
      x.fillStyle = gris(70); x.strokeStyle = gris(255); x.lineWidth = .035;
      x.beginPath(); x.moveTo(-.5, .42); x.lineTo(-.66, .86); x.lineTo(-.08, .42); x.fill(); x.stroke();
      caja(x, -.94, -.72, 1.88, 1.16, .34); x.fill(); x.stroke(); x.fillStyle = gris(255);
      for (const a of [-.42, 0, .42]) { x.beginPath(); x.arc(a, -.14, .115, 0, TAU); x.fill(); }
    }, canto(.17)),
    hoja: calco(x => {
      x.fillStyle = gris(42); x.strokeStyle = gris(255); x.lineWidth = .03; caja(x, -.68, -.94, 1.36, 1.88, .07); x.fill(); x.stroke();
      x.fillStyle = gris(235); for (const [a, b, c, h] of [[-.52, -.76, .5, .13], [-.52, -.42, 1.04, .05], [-.52, -.26, .82, .05], [-.52, -.1, .94, .05], [-.52, .06, .6, .05]]) x.fillRect(a, b, c, h);
      x.strokeRect(.02, .42, .5, .32);
    }, (x, y) => .16 * Math.sin(x * 1.7 + y * .9) + (azar() - .5) * .03),
    moneda: calco(x => {
      x.fillStyle = gris(48); x.strokeStyle = gris(255); x.lineWidth = .05; x.beginPath(); x.arc(0, 0, .92, 0, TAU); x.fill(); x.stroke();
      x.lineWidth = .02; x.beginPath(); x.arc(0, 0, .76, 0, TAU); x.stroke();
      x.fillStyle = gris(255); x.font = "600 1.16px Archivo,Arial,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("$", 0, .06);
    }, canto(.13)),
    barras: llenar(i => { const n = i % 4, h = [.5, .82, 1.12, 1.72][n], w = .17, cx = -.72 + n * .48, c = azar() * 3 | 0, u = azar() * 2 - 1, v = azar() * 2 - 1, y = .86 - azar() * h;
      return c === 0 ? [cx + u * w, .86 - h, v * w] : c === 1 ? [cx + u * w, y, v < 0 ? -w : w] : [cx + (v < 0 ? -w : w), y, u * w]; }),
    /* el personaje: cabeza y hombros en anillos de luz, sin rostro */
    silueta: llenar(i => {
      const a = azar() * TAU;
      if (i % 100 < 40) { const k = Math.round(azar() * 34) / 34, f = Math.PI * k, r = Math.sin(f); return [Math.cos(a) * r * (.3 - .035 * Math.cos(Math.PI - f)), -.52 - Math.cos(f) * .4, Math.sin(a) * r * .35]; }
      const k = Math.round(azar() ** 1.15 * 46) / 46; let j = 1; while (TORSO[j][0] < k) j++;
      const [k0, r0] = TORSO[j - 1], [k1, r1] = TORSO[j], r = r0 + (r1 - r0) * (k - k0) / (k1 - k0);
      const cae = k > .62 ? (k - .62) * azar() * .7 : 0;
      return [Math.cos(a) * r * (1 + cae * .3), -.18 + k * 1.02 + cae, Math.sin(a) * r * (k < .12 ? 1 : .46)];
    }),
    visto: calco(x => { x.strokeStyle = gris(255); x.lineWidth = .3; x.beginPath(); x.moveTo(-.66, .06); x.lineTo(-.18, .52); x.lineTo(.72, -.5); x.stroke(); }, canto(.15))
  };

  /* ---------- Dibujo ---------- */
  const VS = `attribute vec4 p; attribute vec2 s; uniform vec2 uTam,uEje; uniform float uDpr,uLuz; varying vec4 vC;
  void main(){ float k=900./(900.-clamp(p.z,-700.,700.)); vec2 c=uTam*.5+(p.xy-uTam*.5)*k;
    gl_Position=vec4(c/uTam*vec2(2.,-2.)+vec2(-1.,1.),0.,1.); gl_PointSize=(2.+s.y*2.3+p.w*1.6)*k*uDpr;
    float h=clamp((p.y-uEje.x)/uEje.y*.5+.5+(s.x-.5)*.3,0.,1.);
    vec3 a=vec3(1.,.80,.62),b=vec3(1.,.42,.33),d=vec3(.90,.20,.50);
    vec3 col=h<.45?mix(a,b,h/.45):mix(b,d,(h-.45)/.55); col=mix(col,vec3(.62,.86,1.),clamp(p.w,0.,1.));
    float f=clamp(.6+p.z*.0022,.14,1.); vC=vec4(col,min(1.,f*(.6+.55*s.y)*uLuz+p.w*.35)); }`;
  const FS = `precision mediump float; varying vec4 vC; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.06,d)*vC.a; gl_FragColor=vec4(vC.rgb*a,a*.2); }`;
  /* el resplandor que rodea a la nube, con grano fino para que el degradado no haga franjas */
  const VH = `attribute vec2 q; varying vec2 v; void main(){ v=q*vec2(.5,-.5)+.5; gl_Position=vec4(q,0.,1.); }`;
  const FH = `precision highp float; varying vec2 v; uniform vec2 uTam; uniform vec3 uHalo; uniform float uFza;
  void main(){ vec2 d=(v*uTam-uHalo.xy)/uHalo.z; float r=length(d); float g=exp(-r*r*.9)*.30+exp(-r*r*3.2)*.16; vec3 c=mix(vec3(.86,.20,.34),vec3(.62,.12,.42),smoothstep(-.7,.9,d.y))*g*uFza;
    c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.; gl_FragColor=vec4(max(c,0.),0.); }`;
  const programa = (v, f) => { const P = gl.createProgram();
    for (const [t, c] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, c); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(o)); return null; } gl.attachShader(P, o); }
    gl.linkProgram(P); return P; };
  const P = programa(VS, FS), Q = programa(VH, FH); if (!P || !Q) return null; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const U = n => gl.getUniformLocation(P, n), uTam = U("uTam"), uDpr = U("uDpr"), uLuz = U("uLuz"), uEje = U("uEje"), hTam = gl.getUniformLocation(Q, "uTam"), uHalo = gl.getUniformLocation(Q, "uHalo"), uFza = gl.getUniformLocation(Q, "uFza");
  const est = new Float32Array(N * 4), vel = new Float32Array(N * 3), fijo = new Float32Array(N * 2), rit = new Float32Array(N);
  for (let i = 0; i < N; i++) { fijo[i * 2] = azar(); fijo[i * 2 + 1] = azar() ** 2; rit[i] = 2.6 + azar() * 3.4; }
  const bE = gl.createBuffer(), bF = gl.createBuffer(), bQ = gl.createBuffer(), lp = gl.getAttribLocation(P, "p"), ls = gl.getAttribLocation(P, "s"), lq = gl.getAttribLocation(Q, "q");
  gl.bindBuffer(gl.ARRAY_BUFFER, bQ); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, bF); gl.bufferData(gl.ARRAY_BUFFER, fijo, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, bE); gl.bufferData(gl.ARRAY_BUFFER, est, gl.DYNAMIC_DRAW);

  let W = 1, H = 1, D = 1, mx = -9e3, my = -9e3, nx = 0, ny = 0, gx = 0, gy = 0, antes = 0, ys = scrollY, forma = "", F = FORMAS.orbe, luz = 0, hx = 0, hy = 0, hr = 0, hf = 0, onda = null, primera = true, lento = 0, baja = 0, n = N;
  const medir = () => { W = document.documentElement.clientWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, 2) * (baja > 1 ? .7 : 1); lienzo.width = W * D; lienzo.height = H * D; gl.viewport(0, 0, lienzo.width, lienzo.height); };
  medir(); addEventListener("resize", medir);
  if (fino) { addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; nx = mx / W - .5; ny = my / H - .5; }, { passive: true }); document.addEventListener("pointerleave", () => { mx = my = -9e3; nx = ny = 0; }); }
  const lugares = [...document.querySelectorAll("[data-nube]")];

  const saltarHalo = () => primera || quieto;
  const cuadro = t => {
    requestAnimationFrame(cuadro);
    const ms = Math.min(50, t - antes || 16); antes = t; const dt = ms / 1000, s = quieto ? 0 : t / 1000;
    if (t > 4000 && !baja) { lento = ms > 34 ? lento + 1 : Math.max(0, lento - 1); if (lento > 45 && baja < 2) { baja++; lento = 0; n = Math.round(N * (baja > 1 ? .38 : .62)); medir(); } }
    /* el lugar más cercano al centro manda */
    let L = null, m = 1e9;
    for (const e of lugares) { const r = e.getBoundingClientRect(); if (!r.width) continue; const d = Math.max(0, r.top - H * .5, H * .5 - r.bottom); if (d < m) { m = d; L = [e, r]; } }
    if (!L) return;
    const [e, r] = L, nueva = e.dataset.nube, polvo = nueva === "polvo", dy = scrollY - ys; ys = scrollY;
    const cx = r.left + r.width / 2, cy = polvo ? H / 2 : r.top + r.height / 2, R = polvo ? Math.max(W, H) * .42 : Math.min(r.width, r.height) / 2 * (+e.dataset.escala || 1);
    luz += ((+e.dataset.luz || 1) - luz) * (quieto ? 1 : 1 - Math.exp(-dt * 1.6));
    { const c = saltarHalo() ? 1 : 1 - Math.exp(-dt * 2.4); hy -= dy * (1 - c) * .9; hx += (cx - hx) * c; hy += (cy - hy) * c; hr += (R * (polvo ? 1 : 1.25) - hr) * c; hf += ((polvo ? .45 : 1) * (+e.dataset.luz || 1) - hf) * c; }
    if (nueva !== forma) {
      forma = nueva; F = FORMAS[forma] || FORMAS.orbe;
      if (!primera && !quieto) for (let i = 0; i < N; i++) { const a = azar() * TAU, f = azar() * R * .55; vel[i * 3] += Math.cos(a) * f; vel[i * 3 + 1] += Math.sin(a) * f; vel[i * 3 + 2] += (azar() - .5) * R * .6; }
    }
    gx += (ny * .5 - gx) * (1 - Math.exp(-dt * 1.7)); gy += (nx * .9 - gy) * (1 - Math.exp(-dt * 1.7));
    const ry = (forma === "orbe" ? s * .16 : Math.sin(s * .42) * .34 - .16) + gy, rx = gx + Math.sin(s * .3) * .07;
    const cyr = Math.cos(ry), syr = Math.sin(ry), cxr = Math.cos(rx), sxr = Math.sin(rx), orbe = forma === "orbe", radio = Math.min(170, W * .16), saltar = primera || quieto;
    if (onda && (onda.r += dt * onda.v) > Math.max(W, H) * 1.1) onda = null;
    for (let i = 0, a = 0, b = 0; i < n; i++, a += 3, b += 4) {
      let x = F[a], y = F[a + 1], z = F[a + 2];
      if (orbe) { const q = 1 + .13 * Math.sin(x * 3.4 + s * .8) * Math.cos(y * 3.1 - s * .6) + .08 * Math.sin(z * 5.2 + y * 2.4 + s * 1.1) + .025 * Math.sin(s * .9); x *= q; y *= q; z *= q; }
      else if (polvo) { x += .05 * Math.sin(s * .3 + i); y += .05 * Math.cos(s * .24 + i * 1.7); }
      const x1 = x * cyr + z * syr, z1 = z * cyr - x * syr, tx = cx + x1 * R, ty = cy + (y * cxr - z1 * sxr) * R, tz = (y * sxr + z1 * cxr) * R;
      if (saltar) { est[b] = tx; est[b + 1] = ty; est[b + 2] = tz; est[b + 3] = 0; continue; }
      est[b + 1] -= dy * (polvo ? .35 : .9);
      const w = rit[i], w2 = w * w, am = 2 * w;
      let ax = (tx - est[b]) * w2 - vel[a] * am, ay = (ty - est[b + 1]) * w2 - vel[a + 1] * am; const az = (tz - est[b + 2]) * w2 - vel[a + 2] * am;
      const ex = est[b] - mx, ey = est[b + 1] - my, d2 = ex * ex + ey * ey;
      if (d2 < radio * radio) { const d = Math.sqrt(d2) + .01, f = (1 - d / radio) ** 2 * 3000; ax += ex / d * f; ay += ey / d * f; }
      if (onda) { const ox = est[b] - onda.x, oy = est[b + 1] - onda.y, d = Math.sqrt(ox * ox + oy * oy) + .01; if (Math.abs(d - onda.r) < 46) { ax += ox / d * 3400; ay += oy / d * 3400; est[b + 3] = 1; } }
      vel[a] += ax * dt; vel[a + 1] += ay * dt; vel[a + 2] += az * dt;
      est[b] += vel[a] * dt; est[b + 1] += vel[a + 1] * dt; est[b + 2] += vel[a + 2] * dt; est[b + 3] *= Math.exp(-dt * .9);
    }
    primera = false;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(Q); gl.bindBuffer(gl.ARRAY_BUFFER, bQ); gl.enableVertexAttribArray(lq); gl.vertexAttribPointer(lq, 2, gl.FLOAT, false, 0, 0); gl.uniform2f(hTam, W, H); gl.uniform3f(uHalo, hx, hy, hr); gl.uniform1f(uFza, hf); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, bF); gl.enableVertexAttribArray(ls); gl.vertexAttribPointer(ls, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, bE); gl.bufferSubData(gl.ARRAY_BUFFER, 0, est.subarray(0, n * 4)); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 4, gl.FLOAT, false, 0, 0);
    gl.uniform2f(uTam, W, H); gl.uniform2f(uEje, cy, R); gl.uniform1f(uDpr, D); gl.uniform1f(uLuz, luz); gl.drawArrays(gl.POINTS, 0, n);
  };
  requestAnimationFrame(cuadro);
  /* si el equipo no da abasto, primero bajan los puntos: el movimiento sigue fluido */
  /* pulso: cuando tú apruebas, la nube entera se entera */
  return { pulso(x, y) { if (!quieto) onda = { x, y, r: 0, v: Math.max(W, H) * .75 }; } };
};
