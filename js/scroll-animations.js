/* ============================================================
   ANIMACIONES AL HACER SCROLL — GSAP 3.12.5 + ScrollTrigger
   Interruptor: pon false para desactivar todo (la página queda
   estática y completa, con el sistema de siempre: animations.css + main.js).
   ============================================================ */
const ANIMACIONES_ACTIVAS = true;

(function () {
  'use strict';
  // Cualquier salida temprana también quita la pantalla de apertura (js/scenes.js)
  const FX = window.GPFx || null;
  const bail = () => { if (FX) FX.skipIntro(); };
  if (!ANIMACIONES_ACTIVAS) return bail();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return bail();   // todo visible, sin animar
  if (!window.gsap || !window.ScrollTrigger) return bail();                           // CDN caído: sin animaciones
  if (performance.now() > 6000) return bail();                                        // CDN llegó tarde: no re-animar

  const root = document.documentElement;
  const mobile = window.matchMedia('(max-width: 768px)').matches;
  const conn = navigator.connection || {};
  const lowEnd = !!conn.saveData ||
    (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
  const lite = mobile || lowEnd;
  const D = mobile ? 0.72 : 1;               // duraciones más cortas en celular

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const $  = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const touched = new Set();                 // para restaurar todo si algo falla
  const skip = new Set();                    // elementos .reveal-* que ya anima una función específica

  /* Anima elementos (desde -> hasta) al entrar en pantalla, una sola vez.
     El estado inicial oculto lo pone GSAP (inline), nunca el CSS. */
  const CLEAR = 'transform,opacity,willChange,filter,clipPath,transformOrigin';
  function reveal(targets, from, to, trigger, opts) {
    const els = gsap.utils.toArray(targets);
    if (!els.length) return null;
    opts = opts || {};
    els.forEach(e => { touched.add(e); e.style.transition = 'none'; });
    return gsap.fromTo(els, from, Object.assign({
      duration: 0.9 * D, ease: 'power3.out', overwrite: 'auto'
    }, to, {
      scrollTrigger: { trigger: trigger || els[0], start: opts.start || 'top 86%', once: true },
      onStart() { els.forEach(e => { e.style.willChange = 'transform, opacity'; }); },
      onComplete() {
        gsap.set(els, { clearProps: CLEAR });
        els.forEach(e => { e.style.transition = ''; });
      }
    }));
  }

  /* Título: por palabras (scenes.js); si está apagado, entrada simple */
  function heading(t, trigger) {
    if (!t) return;
    if (FX && FX.title(t, trigger)) return;
    const from = { y: 26, opacity: 0, scale: 0.94 };
    const to   = { y: 0, opacity: 1, scale: 1, duration: 1.1 * D, delay: 0.2 };
    if (!lite) { from.filter = 'blur(5px)'; to.filter = 'blur(0px)'; }   // desenfoque solo en escritorio
    reveal(t, from, to, trigger);
  }

  function header(sec) {
    const h = $('.section-header', sec);
    if (!h) return;
    skip.add(h);
    reveal($('.section-tag', h), { y: 18, opacity: 0 }, { y: 0, opacity: 1 }, h);
    heading($('.section-title', h), h);
    reveal($('.section-desc', h), { y: 18, opacity: 0 }, { y: 0, opacity: 1, delay: 0.45 }, h);
  }

  /* Dibuja los trazos de un SVG (stroke-dashoffset) */
  function drawStrokes(shapes, trigger, duration) {
    const items = shapes.filter(s => s.getTotalLength && s.getTotalLength() > 0);
    if (!items.length) return;
    items.forEach(s => {
      const len = Math.ceil(s.getTotalLength());
      s.style.strokeDasharray = len;
      s.style.strokeDashoffset = len;
      touched.add(s);
    });
    gsap.to(items, {
      strokeDashoffset: 0, duration: duration * D, ease: 'power2.inOut', stagger: 0.08,
      scrollTrigger: { trigger, start: 'top 86%', once: true },
      onComplete() { gsap.set(items, { clearProps: 'strokeDasharray,strokeDashoffset' }); }
    });
  }

  /* ---------- Portada ---------- */
  function hero() {
    const tag = $('#hero .hero-tag'), ttl = $('#hero .hero-title');
    const line = $('#hero .hero-heading-line'), script = $('#hero .hero-script');
    const sub = $('#hero .hero-subtitle'), act = $('#hero .hero-actions'), hint = $('#hero .hero-scroll-hint');
    if (!ttl) return;

    const glint = document.createElement('span');
    glint.className = 'hero-glint';
    glint.setAttribute('aria-hidden', 'true');
    glint.textContent = '✦';
    ttl.appendChild(glint);

    const all = [tag, line, script, sub, act, hint, glint].filter(Boolean);
    all.forEach(e => { touched.add(e); skip.add(e); e.style.transition = 'none'; });
    [ttl, tag, sub, act].forEach(e => { if (e) skip.add(e); });

    // Si hay pantalla de apertura, la entrada de la portada espera a que el sobre se abra
    const wait = !!(FX && FX.introPending());
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.1, paused: wait });
    if (wait) FX.whenOpen(() => tl.play());
    const sFrom = { y: 24, opacity: 0, scale: 0.94 }, sTo = { y: 0, opacity: 1, scale: 1, duration: 1.2 * D };
    if (!lite) { sFrom.filter = 'blur(6px)'; sTo.filter = 'blur(0px)'; }
    tl.fromTo(tag, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 * D }, 0.1)
      .fromTo(line, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1 * D }, 0.3)
      .fromTo(script, sFrom, sTo, 0.6 * D);
    if (script) {
      // destello que cruza la línea del script
      const w = ttl.clientWidth;
      glint.style.top = Math.round(script.offsetTop + script.offsetHeight / 2) + 'px';
      tl.fromTo(glint, { x: w * 0.12, opacity: 0, scale: 0.4, rotation: 0 },
        { x: w * 0.88, opacity: 1, scale: 1.1, rotation: 180, duration: 0.9 * D, ease: 'power1.inOut' }, 1.5 * D)
        .to(glint, { opacity: 0, scale: 0.3, duration: 0.35 * D, ease: 'power1.in' }, '>-0.25');
    }
    tl.fromTo(sub, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 * D }, 1.1 * D)
      .fromTo(act, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 * D }, '>-0.5')
      .fromTo(hint, { opacity: 0 }, { opacity: 1, duration: 0.8 * D }, '>-0.2');
    tl.eventCallback('onComplete', () => { all.forEach(x => { x.style.transition = ''; }); });
  }

  /* ---------- Secciones ---------- */
  function about() {
    const sec = $('.about-brief'); if (!sec) return;
    const txt = $('.about-text', sec), stats = $('.about-stats', sec);
    if (txt) {
      skip.add(txt);
      reveal($('.section-tag', txt), { y: 18, opacity: 0 }, { y: 0, opacity: 1 }, txt, { start: 'top 82%' });
      heading($('.section-title', txt), txt);
      reveal($('.about-text > p:not(.section-tag)', sec), { y: 20, opacity: 0 }, { y: 0, opacity: 1, delay: 0.5 }, txt, { start: 'top 82%' });
    }
    if (stats) {
      skip.add(stats);
      reveal($$('.stat-item', stats), { y: 40, opacity: 0, scale: 0.9 },
        { y: 0, opacity: 1, scale: 1, stagger: 0.14, duration: 0.9 * D, ease: 'back.out(1.5)', delay: 0.15 }, stats, { start: 'top 85%' });
    }
  }

  function servicios() {
    const sec = $('#servicios'); if (!sec) return;
    $$('.service-card', sec).forEach((card, i) => {
      skip.add(card);
      const sign = i % 2 ? 1 : -1;
      reveal(card, { y: 60, opacity: 0, rotation: 1.4 * sign, scale: 0.95 },
        { y: 0, opacity: 1, rotation: 0, scale: 1, duration: 1.05 * D, delay: (i % 2) * 0.12 }, card, { start: 'top 90%' });
      reveal($('.service-card-bg img', card), { scale: 1.18 }, { scale: 1, duration: 1.7 * D, ease: 'power2.out', delay: (i % 2) * 0.12 }, card, { start: 'top 90%' });
      reveal($$('.service-icon, h3, p, .card-actions', card), { y: 16, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.09, duration: 0.7 * D, delay: 0.3 + (i % 2) * 0.12 }, card, { start: 'top 88%' });
    });
  }

  function proceso() {
    const sec = $('#proceso'); if (!sec) return;
    header(sec);
    const steps = $$('.process-step', sec);
    steps.forEach((st, i) => {
      skip.add(st);
      reveal(st, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 * D, delay: mobile ? 0 : i * 0.12 }, st, { start: 'top 88%' });
      reveal($('.step-icon', st), { scale: 0.3, rotation: -40, opacity: 0 },
        { scale: 1, rotation: 0, opacity: 1, duration: 0.8 * D, ease: 'back.out(2)', delay: (mobile ? 0 : i * 0.12) + 0.2 }, st, { start: 'top 88%' });
    });
    reveal($$('.process-connector', sec), { scaleX: 0, opacity: 0, transformOrigin: '0% 50%' },
      { scaleX: 1, opacity: 1, duration: 0.8 * D, stagger: 0.18, delay: 0.5, ease: 'power2.out' }, $('.process-steps', sec), { start: 'top 80%' });
  }

  function contacto() {
    const sec = $('#contacto'); if (!sec) return;
    const inner = $('.cta-inner', sec);
    drawStrokes($$('.cta-strokes path', sec), sec, 2.4);
    if (inner) {
      skip.add(inner);
      reveal($('.section-tag', inner), { y: 18, opacity: 0 }, { y: 0, opacity: 1 }, inner, { start: 'top 82%' });
      heading($('.cta-title', inner), inner);
      reveal($('.cta-desc', inner), { y: 18, opacity: 0 }, { y: 0, opacity: 1, delay: 0.5 }, inner, { start: 'top 82%' });
      const btns = $$('.cta-actions .btn', inner);
      reveal(btns, { y: 22, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, stagger: 0.12, duration: 0.8 * D, delay: 0.6 }, inner, { start: 'top 82%' });
    }

    const wa = $('.btn-whatsapp', sec);
    if (!wa) return;
    ScrollTrigger.create({
      trigger: wa, start: 'top bottom', end: 'bottom top',
      onToggle: s => wa.classList.toggle('is-pulsing', s.isActive)
    });
    // Confeti al tocar el botón (no interfiere con el enlace)
    wa.addEventListener('click', e => {
      if (!(FX && FX.canConfetti)) return;
      const r = wa.getBoundingClientRect();
      FX.burst(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2, 'wa');
    });
  }

  function pie() {
    const f = $('.footer'); if (!f) return;
    const items = $$('.footer-inner > *, .footer-bottom', f);
    items.forEach(e => skip.add(e));
    reveal(items, { y: 18, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.15, duration: 0.9 * D }, f, { start: 'top 94%' });
  }

  /* Cualquier otro .reveal-* (p. ej. .process-express): mismo efecto que el CSS viejo, pero con GSAP */
  function resto() {
    const from = {
      'reveal-up': { y: 40 }, 'reveal-left': { x: -50 }, 'reveal-right': { x: 50 },
      'reveal-fade': {}, 'reveal-scale': { scale: 0.88 }
    };
    $$('.reveal-up, .reveal-left, .reveal-right, .reveal-fade, .reveal-scale').forEach(el => {
      if (skip.has(el) || el.closest('#hero') || el.closest('dialog')) return;
      const cls = Object.keys(from).find(k => el.classList.contains(k));
      const m = /delay-(\d)/.exec(el.className);
      reveal(el, Object.assign({ opacity: 0 }, from[cls]),
        { opacity: 1, x: 0, y: 0, scale: 1, delay: m ? m[1] * 0.12 : 0 }, el, { start: 'top 88%' });
    });
  }

  /* ---------- Arranque con red de seguridad ---------- */
  /* Recalcula ScrollTrigger (agrupado) tras cargar imágenes/fuentes y al girar o redimensionar.
     Los bloques de scenes.js usan gsap.matchMedia: se reconstruyen solos al cambiar la orientación. */
  let rt = 0;
  const queueRefresh = ms => { clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), ms || 150); };
  let lastW = innerWidth;
  const onSize = () => { if (innerWidth !== lastW) { lastW = innerWidth; queueRefresh(250); } };   // ignora la barra de URL del celular (solo cambia el alto)

  root.classList.add('anim-on');
  try {
    const ctx = { gsap, ScrollTrigger, mobile, lowEnd, lite, D, queueRefresh };
    if (FX) FX.init(ctx);                        // apertura (sobre), flip y confeti
    hero(); about(); servicios(); proceso(); contacto(); pie(); resto();
    if (FX) FX.scroll(ctx);                      // escena fijada, parallax, separadores, tarjetas con profundidad
    if (document.readyState === 'complete') queueRefresh(100);
    else window.addEventListener('load', () => queueRefresh(100), { once: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => queueRefresh(50));
    $$('img').forEach(i => { if (!i.complete) i.addEventListener('load', () => queueRefresh(200), { once: true }); });
    window.addEventListener('resize', onSize, { passive: true });
    window.addEventListener('orientationchange', () => setTimeout(onSize, 350), { passive: true });
  } catch (err) {
    // Si algo falla: se deshace todo y vuelve el sistema anterior (CSS), con todo visible.
    window.removeEventListener('resize', onSize);
    if (FX) { try { FX.destroy(); } catch (e) { /* ignora */ } }
    root.classList.remove('anim-on');
    ScrollTrigger.getAll().forEach(t => t.kill());
    gsap.globalTimeline.clear();
    touched.forEach(e => {
      gsap.set(e, { clearProps: CLEAR + ',strokeDasharray,strokeDashoffset' });
      e.style.transition = '';
    });
    $$('.hero-glint').forEach(e => e.remove());
    console.warn('[scroll-animations] desactivadas por error:', err);
  }
})();
