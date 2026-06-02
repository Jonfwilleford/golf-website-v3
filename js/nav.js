export function initNav() {
  const nav     = document.querySelector('.nav');
  const toggle  = document.querySelector('.nav-toggle');
  const drawer  = document.querySelector('.nav-drawer');
  const overlay = document.querySelector('.nav-overlay');

  if (!nav) return;

  // ── Scroll state ──────────────────────────────────────────────────────────
  const scrollObserverTarget = document.querySelector('.hero, .booking-hero, .events-hero, .contact-hero, .membership-hero');

  if (scrollObserverTarget) {
    const io = new IntersectionObserver(
      ([entry]) => nav.classList.toggle('scrolled', !entry.isIntersecting),
      { threshold: 0.1 }
    );
    io.observe(scrollObserverTarget);
  } else {
    nav.classList.add('scrolled');
  }

  // ── Mobile drawer ─────────────────────────────────────────────────────────
  if (!toggle || !drawer || !overlay) return;

  function openDrawer() {
    toggle.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    drawer.classList.add('open');
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  toggle.addEventListener('click', () => {
    const isOpen = drawer.classList.contains('open');
    isOpen ? closeDrawer() : openDrawer();
  });

  overlay.addEventListener('click', closeDrawer);

  drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', closeDrawer));

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) closeDrawer();
  });

  // ── Active link ───────────────────────────────────────────────────────────
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .nav-drawer a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
}
