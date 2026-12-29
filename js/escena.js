/* Taller 3D mínimo, sin librerías. Dos formas (aro y cápsula), un material de laca
   con luces de estudio y borde tornasolado. Trabaja en píxeles de pantalla:
   x a la derecha, y hacia abajo, z hacia quien mira. */
window.Escena = (lienzo, CAM = 1400) => {
  const gl = lienzo.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) return null;

  const VS = `
  attribute vec2 a; uniform vec2 uTam; uniform vec3 uPos; uniform mat3 uM; uniform float uForma,uR,ur,uLargo,uPlano,uCaos,uT,uGordo; uniform vec2 uCorre;
  uniform float uCam; varying vec3 vN,vP; varying float vU; varying vec3 vL;
  vec3 aro(float u,float v){
    float o=uCaos*(.55*sin(2.*u+uT*.5)+.4*sin(3.*u-uT*.37+1.)+.22*sin(5.*u+uT*.6));
    float R=uR*(1.+o), g=ur*uGordo*(1.+uCaos*1.6*sin(3.*u+uT*.45+2.));
    float z=uR*uCaos*.9*sin(2.*u-uT*.4+.6);
    return vec3((R+g*cos(v))*cos(u),(R+g*cos(v))*sin(u),z+g*sin(v));
  }
  void main(){
    float u=a.x*6.2831853; vec3 p,n; vU=a.x;
    if(uForma<.5){
      float v=a.y*6.2831853,e=.012; p=aro(u,v);
      n=normalize(cross(aro(u+e,v)-p,aro(u,v+e*4.)-p));
    }else{
      float v=(a.y-.5)*3.1415926; vec3 s=vec3(sin(v),cos(v)*cos(u),cos(v)*sin(u));
      p=s*ur*uGordo; p.x+=sign(s.x)*uLargo; p.z*=uPlano; n=normalize(vec3(s.xy,s.z/uPlano));
    }
    vL=p; vN=uM*n; vec3 w=uM*p+uPos; w.xy+=uCorre; vP=w;
    float k=1.-w.z/uCam;
    gl_Position=vec4((w.xy-uTam*.5)*vec2(2.,-2.)/uTam,-w.z/20000.,k);
  }`;
  const FS = `
  precision highp float;
  varying vec3 vN,vP,vL; varying float vU;
  uniform vec2 uTam; uniform vec3 uColor,uColor2,uPiso; uniform float uCam,uSombra,uArco,uAlfa,uDpr,uOcl,uBrillo; uniform vec4 uCaja; uniform sampler2D uFoto;
  float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float caja(vec2 p,vec2 t,float s){vec2 q=smoothstep(t+s,t-s,abs(p));return q.x*q.y;}
  float luz(vec3 d){
    float up=-d.y;
    float b=mix(.22,.8,smoothstep(-.7,.9,up));
    b*=1.-.75*smoothstep(.16,.0,abs(up+.05));
    vec3 k=normalize(vec3(-.5,-.72,.5)),x=normalize(cross(vec3(0,1,0),k)),y=cross(k,x); float f=dot(d,k);
    if(f>.05) b+=3.4*caja(vec2(dot(d,x),dot(d,y))/f,vec2(.62,.3),.07);
    b+=1.5*smoothstep(.09,.03,abs(d.x-.82))*smoothstep(.75,.35,abs(up-.1))*smoothstep(.0,.25,d.z);
    b+=.5*smoothstep(.05,.02,abs(d.x+.9))*smoothstep(.6,.2,abs(up));
    return b;
  }
  void main(){
    vec3 V=normalize(vec3(uTam*.5,uCam)-vP),N=normalize(vN);
    float nv=dot(N,V); if(nv<0.){N=-N;nv=-nv;}
    vec2 px=vec2(gl_FragCoord.x/uDpr,uTam.y-gl_FragCoord.y/uDpr);
    float foto=0.; if(uOcl>0.){vec2 q=(px-uCaja.xy)/uCaja.zw; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) foto=texture2D(uFoto,q).a*uOcl;}
    if(uSombra>0.){
      float s=pow(nv,2.4)*uSombra*uAlfa;
      if(uOcl>0.) s*=foto*smoothstep(-10.,40.,vP.z);
      gl_FragColor=vec4(mix(vec3(.05,.07,.16),uPiso*vec3(.42,.36,.3),.45)*s,s); return;
    }
    /* piel de naranja de la laca: ondas baratas en vez de ruido */
    vec3 g=vL*.085; N=normalize(N+.011*sin(g.yzx*1.9+sin(g.zxy*2.7)*1.6)+.004*sin(vL.zxy*.9+sin(vL.yzx*.63)*2.));
    nv=max(dot(N,V),0.);
    vec3 R=reflect(-V,N);
    vec3 e=vec3(luz(normalize(R+vec3(.035,.02,0.))),luz(R),luz(normalize(R-vec3(.035,.02,0.))));
    vec3 col=uColor;
    if(uArco>0.){float d=abs(fract(vU+.5)-.5);col=mix(uColor2,uColor,smoothstep(uArco-.002,uArco+.002,d));}
    col=pow(col,vec3(2.2));
    float dif=clamp(dot(N,normalize(vec3(-.45,-.75,.6)))*.5+.5,0.,1.); dif*=dif;
    float reb=clamp(N.y*.5+.5,0.,1.);
    vec3 c=col*(.16+1.15*dif)+col*pow(uPiso,vec3(2.2))*reb*.42;
    float F=.045+.955*pow(1.-nv,5.);
    vec3 film=.5+.5*cos(6.2831853*(nv*1.5+vec3(0.,.33,.67)));
    c+=e*(F+.05*uBrillo)*uBrillo+film*e*pow(1.-nv,2.2)*.2*uBrillo;
    c=c/(1.+c*.18); c=pow(max(c,0.),vec3(.4545));
    c+=(h(vec3(px,1.))-.5)*.025;
    float al=uAlfa; if(uOcl>0.&&vP.z<0.) al*=1.-foto;
    gl_FragColor=vec4(clamp(c,0.,1.)*al,al);
  }`;
  const comp = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(o)); return o; };
  const P = gl.createProgram();
  gl.attachShader(P, comp(gl.VERTEX_SHADER, VS)); gl.attachShader(P, comp(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P);
  if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return null;
  gl.useProgram(P);
  const U = {}; for (let i = 0, n = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); i < n; i++) { const x = gl.getActiveUniform(P, i).name; U[x] = gl.getUniformLocation(P, x); }

  const malla = (nu, nv) => {
    const p = [], x = [], w = nv + 1;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) p.push(i / nu, j / nv);
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const k = i * w + j; x.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
    const vb = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(p), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(x), gl.STATIC_DRAW);
    return { vb, ib, n: x.length };
  };
  const M = [malla(220, 40), malla(40, 31)], loc = gl.getAttribLocation(P, "a");
  gl.enableVertexAttribArray(loc);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let W = 1, H = 1, D = 1, hayFoto = false;
  const f = (k, v) => U[k] && gl.uniform1f(U[k], v);
  const uno = (o, sombra) => {
    const m = M[o.forma]; gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
    f("uForma", o.forma); f("uR", o.R || 0); f("ur", o.r); f("uLargo", o.largo || 0); f("uPlano", sombra ? 1 : o.plano || 1); f("uCaos", o.caos || 0); f("uT", o.t || 0);
    f("uArco", o.arco || 0); f("uAlfa", o.alfa ?? 1); f("uBrillo", o.brillo ?? 1); f("uOcl", hayFoto && o.ocl || 0);
    f("uSombra", sombra ? o.sombra : 0); f("uGordo", sombra ? (o.sombraAncho || 2.3) : 1);
    gl.uniform2f(U.uCorre, sombra ? (o.sx ?? 14) : 0, sombra ? (o.sy ?? 34) : 0);
    gl.uniform3fv(U.uPos, o.pos); gl.uniformMatrix3fv(U.uM, false, o.M); gl.uniform3fv(U.uColor, o.color); gl.uniform3fv(U.uColor2, o.color2 || o.color);
    gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
  };
  return {
    tam(w, h, dpr) { W = w; H = h; D = dpr; lienzo.width = Math.round(w * dpr); lienzo.height = Math.round(h * dpr); gl.viewport(0, 0, lienzo.width, lienzo.height); },
    foto(img) {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      hayFoto = true;
    },
    limpiar() { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); },
    dibujar(cosas, encima, { piso = [1, 1, 1], caja = [0, 0, 1, 1] } = {}) {
      this.limpiar();
      gl.uniform2f(U.uTam, W, H); f("uCam", CAM); f("uDpr", D); gl.uniform3fv(U.uPiso, piso); gl.uniform4fv(U.uCaja, caja);
      for (const capa of [cosas, encima]) {
        if (!capa.length) continue;
        gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.depthMask(false); gl.disable(gl.DEPTH_TEST); for (const o of capa) if (o.sombra) uno(o, true);
        gl.depthMask(true); gl.enable(gl.DEPTH_TEST); for (const o of capa) uno(o, false);
      }
    },
    CAM
  };
};
/* Rotaciones: matriz 3x3 por columnas, orden Z propio -> X -> Y -> Z final */
window.Escena.giro = (rx, ry, rz, propio = 0) => {
  const m = (a, b) => { const o = []; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]; return o; };
  const X = a => [1, 0, 0, 0, Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a)], Y = a => [Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a)], Z = a => [Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  return m(Z(rz), m(Y(ry), m(X(rx), Z(propio))));
};
window.Escena.por = (m, p) => [0, 1, 2].map(r => m[r] * p[0] + m[3 + r] * p[1] + m[6 + r] * p[2]);
window.Escena.rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
