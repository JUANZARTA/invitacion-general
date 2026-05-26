/* ============================================================
   MAIN.JS — Scroll reveals · Particles · Counters
   ============================================================ */

/* ── Scroll Reveal (IntersectionObserver) ─────────────────── */
(function initReveal() {
  const revealEls = document.querySelectorAll(
    '.reveal-up, .reveal-left, .reveal-right, .reveal-fade, .reveal-scale'
  );

  if (!revealEls.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach(el => observer.observe(el));
})();

/* ── Hero Particles ───────────────────────────────────────── */
(function initParticles() {
  const container = document.querySelector('.hero-petals');
  if (!container) return;

  const count  = 28;
  const colors = [
    'rgba(168, 196, 218, 0.50)',
    'rgba(120, 158, 195, 0.32)',
    'rgba(255, 255, 255, 0.16)',
    'rgba(90, 130, 168, 0.38)',
  ];

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';

    const size  = 2 + Math.random() * 5;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const dur   = 12 + Math.random() * 14;
    const delay = Math.random() * 16;
    const left  = Math.random() * 100;

    p.style.cssText = `
      left: ${left}%;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border-radius: 50%;
      animation-duration: ${dur}s;
      animation-delay: -${delay}s;
    `;
    container.appendChild(p);
  }
})();

/* ── Hero blobs (extra decorative circles) ────────────────── */
(function initBlobs() {
  const container = document.querySelector('.hero-blobs');
  if (!container) return;

  const blobs = [
    { size: 500, x: 15, y: 25, color: 'rgba(47, 95, 140, 0.16)', delay: 0 },
    { size: 380, x: 75, y: 60, color: 'rgba(120, 158, 195, 0.10)', delay: 3 },
    { size: 260, x: 50, y: 80, color: 'rgba(168, 200, 228, 0.10)', delay: 6 },
  ];

  blobs.forEach(b => {
    const el = document.createElement('div');
    el.className = 'hero-blob';
    el.style.cssText = `
      width: ${b.size}px; height: ${b.size}px;
      left: ${b.x}%; top: ${b.y}%;
      background: radial-gradient(circle, ${b.color} 0%, transparent 70%);
      animation-delay: -${b.delay}s;
      transform: translate(-50%, -50%);
    `;
    container.appendChild(el);
  });
})();

/* ── Stats Counter ────────────────────────────────────────── */
(function initCounters() {
  const statsSection = document.querySelector('.about-stats');
  if (!statsSection) return;

  function animateNumber(el) {
    const raw     = el.dataset.target || el.textContent.trim();
    const prefix  = raw.match(/^[^0-9]*/)?.[0] || '';
    const suffix  = raw.match(/[^0-9]*$/)?.[0] || '';
    const target  = parseInt(raw.replace(/[^0-9]/g, ''), 10);
    const dur     = 2000;
    const start   = performance.now();

    el.dataset.target = raw;

    function tick(now) {
      const progress = Math.min((now - start) / dur, 1);
      const ease     = 1 - Math.pow(1 - progress, 3);
      el.textContent = prefix + Math.floor(ease * target) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = raw;
    }

    requestAnimationFrame(tick);
  }

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.stat-number').forEach(animateNumber);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counterObserver.observe(statsSection);
})();

/* ── Plan card hover tilt ─────────────────────────────────── */
(function initTilt() {
  document.querySelectorAll('.plan-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const x      = (e.clientX - rect.left) / rect.width  - 0.5;
      const y      = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 4}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ── Modal system ─────────────────────────────────────────── */
(function initModals() {
  function openModal(id) {
    const m = document.getElementById(id);
    if (m) { m.showModal(); document.body.style.overflow = 'hidden'; }
  }
  function closeModal(m) {
    m.close(); document.body.style.overflow = '';
  }

  document.addEventListener('click', function(e) {
    // Open via data-open-modal attribute
    const opener = e.target.closest('[data-open-modal]');
    if (opener) { openModal(opener.dataset.openModal); return; }
    // Open via nav-link-modal buttons
    const navBtn = e.target.closest('[data-modal]');
    if (navBtn && navBtn.classList.contains('nav-link-modal')) { openModal(navBtn.dataset.modal); return; }
    // Close button
    if (e.target.closest('.modal-close')) { closeModal(e.target.closest('.service-modal')); return; }
    // Click on backdrop (outside modal-inner)
    if (e.target.matches('.service-modal')) { closeModal(e.target); }
  });

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      const open = document.querySelector('.service-modal[open]');
      if (open) { closeModal(open); }
    }
  });
})();

/* ── Gender toggle (Bautizo) ──────────────────────────────── */
(function initGenderToggle() {
  const modal = document.getElementById('modal-bautizo');
  if (!modal) return;

  modal.querySelectorAll('.gender-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const gender = btn.dataset.gender;
      modal.dataset.gender = gender;
      modal.querySelectorAll('.gender-btn').forEach(b => {
        const active = b === btn;
        b.classList.toggle('gender-btn--active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    });
  });

  modal.addEventListener('close', () => {
    modal.dataset.gender = 'nino';
    modal.querySelectorAll('.gender-btn').forEach(b => {
      const isNino = b.dataset.gender === 'nino';
      b.classList.toggle('gender-btn--active', isNino);
      b.setAttribute('aria-pressed', isNino ? 'true' : 'false');
    });
  });
})();

/* ── Lucide icons init ────────────────────────────────────── */
if (typeof lucide !== 'undefined') lucide.createIcons();

/* ── Smooth scroll for all anchor links ───────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    window.scrollTo({
      top: target.offsetTop - offset,
      behavior: 'smooth',
    });
  });
});
