/* ============================================================
   NAV.JS — Navbar behavior + mobile menu
   ============================================================ */

(function () {
  const navbar    = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.querySelector('.nav-links');
  const overlay   = document.querySelector('.nav-overlay');

  // ── Scroll: add/remove .scrolled class ───────────────────
  function handleScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // ── Mobile menu toggle ────────────────────────────────────
  function openMenu() {
    navToggle.classList.add('active');
    navLinks.classList.add('open');
    overlay?.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    navToggle.classList.remove('active');
    navLinks.classList.remove('open');
    overlay?.classList.remove('visible');
    document.body.style.overflow = '';
  }

  navToggle?.addEventListener('click', () => {
    navLinks.classList.contains('open') ? closeMenu() : openMenu();
  });

  overlay?.addEventListener('click', closeMenu);

  // Close on link click
  navLinks?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // ── Active section highlight ──────────────────────────────
  const sections   = Array.from(document.querySelectorAll('section[id]'));
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));

  function highlightActive() {
    const scrollMid = window.scrollY + window.innerHeight / 3;
    let current = null;

    sections.forEach(section => {
      if (section.offsetTop <= scrollMid) current = section.id;
    });

    navAnchors.forEach(anchor => {
      anchor.classList.toggle(
        'active',
        anchor.getAttribute('href') === `#${current}`
      );
    });
  }

  window.addEventListener('scroll', highlightActive, { passive: true });
})();
