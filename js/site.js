/* Iván Cervantes — interacciones
   Vanilla, sin dependencias. Todo se apaga con prefers-reduced-motion. */
(() => {
  'use strict';
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- 1. luz que sigue el puntero ---------- */
  if (!quieto && matchMedia('(pointer:fine)').matches) {
    const glow = $('.glow');
    addEventListener('pointermove', e => {
      glow.style.setProperty('--mx', e.clientX + 'px');
      glow.style.setProperty('--my', e.clientY + 'px');
    }, { passive: true });
  }

  /* ---------- 2. barra de progreso (respaldo si no hay scroll-driven) ---------- */
  if (!CSS.supports('animation-timeline', 'scroll()')) {
    const barra = $('.progreso');
    const pintar = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      barra.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    addEventListener('scroll', pintar, { passive: true });
    addEventListener('resize', pintar);
    pintar();
  }

  /* ---------- 3. revelados al entrar ---------- */
  const obs = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); obs.unobserve(e.target); } });
  }, { threshold: .18, rootMargin: '0px 0px -8% 0px' });
  $$('[data-rev]').forEach(el => obs.observe(el));

  /* ---------- 4. manifiesto: palabra por palabra ---------- */
  const bloque = $('[data-palabras]');
  if (bloque) {
    const palabras = bloque.textContent.trim().split(/\s+/);
    bloque.textContent = '';
    palabras.forEach(p => {
      const s = document.createElement('span');
      s.className = 'p';
      s.textContent = p + ' ';
      bloque.appendChild(s);
    });
    const spans = $$('.p', bloque);
    const pintarPalabras = () => {
      const r = bloque.getBoundingClientRect();
      const avance = (innerHeight * .82 - r.top) / (r.height + innerHeight * .34);
      const corte = Math.round(Math.min(Math.max(avance, 0), 1) * spans.length);
      spans.forEach((s, i) => s.classList.toggle('on', i < corte));
    };
    addEventListener('scroll', pintarPalabras, { passive: true });
    pintarPalabras();
  }

  /* ---------- 5. pipeline: el paso se enciende con el relato ---------- */
  const relatos = $$('.relato');
  const pasos   = $$('.paso');
  const avance  = $('.terminal__barra-progreso i');
  const chico   = matchMedia('(max-width:900px)').matches;

  const marcar = n => {
    pasos.forEach(p => p.classList.toggle('on', +p.dataset.paso <= n));
    if (avance) avance.style.width = (n / pasos.length * 100) + '%';
  };

  if (chico && pasos.length) {
    /* en movil no hay sticky: la terminal se ejecuta sola al entrar en pantalla */
    const term = $('.terminal');
    const obsTerm = new IntersectionObserver(es => {
      es.forEach(e => {
        if (!e.isIntersecting) return;
        obsTerm.unobserve(e.target);
        if (quieto) { marcar(pasos.length); return; }
        pasos.forEach((_, i) => setTimeout(() => marcar(i + 1), 420 * (i + 1)));
      });
    }, { threshold: .35 });
    if (term) obsTerm.observe(term);
  } else if (relatos.length && pasos.length) {
    const obsRelato = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) marcar(+e.target.dataset.activa); });
    }, { threshold: .5, rootMargin: '-20% 0px -30% 0px' });
    relatos.forEach(r => obsRelato.observe(r));
  }

  /* ---------- 6. contadores ---------- */
  const obsNum = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, fin = +el.dataset.contar, suf = el.dataset.suf || '';
      obsNum.unobserve(el);
      if (quieto) { el.textContent = fin + suf; return; }
      const t0 = performance.now(), dur = 1400;
      const paso = t => {
        const k = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))) + suf;
        if (k < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    });
  }, { threshold: .6 });
  $$('[data-contar]').forEach(el => obsNum.observe(el));

  /* ---------- 7. carril horizontal atado al scroll ---------- */
  const trabajo = $('.trabajo'), carril = $('.carril');
  if (trabajo && carril && !quieto) {
    const mover = () => {
      const r = trabajo.getBoundingClientRect();
      const total = trabajo.offsetHeight - innerHeight;
      const k = Math.min(Math.max(-r.top / total, 0), 1);
      const recorrido = carril.scrollWidth - innerWidth + 40;
      carril.style.transform = `translate3d(${-k * Math.max(recorrido, 0)}px,0,0)`;
    };
    addEventListener('scroll', mover, { passive: true });
    addEventListener('resize', mover);
    mover();
  }

  /* ---------- 8. foco de luz en las celdas ---------- */
  if (!quieto && matchMedia('(pointer:fine)').matches) {
    $$('.celda').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--cx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--cy', (e.clientY - r.top) + 'px');
      }, { passive: true });
    });
  }

  /* ---------- 9. barra superior que se esconde al bajar ---------- */
  const tope = $('.tope');
  let ultimo = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    tope.style.transform = (y > ultimo && y > 200) ? 'translateY(-100%)' : 'translateY(0)';
    tope.style.transition = 'transform .45s cubic-bezier(.22,1,.36,1)';
    ultimo = y;
  }, { passive: true });
})();
