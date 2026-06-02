export function initMenuModal() {
  const backdrop = document.getElementById('menu-modal');
  if (!backdrop) return;

  const modal     = backdrop.querySelector('.modal');
  const closeBtn  = backdrop.querySelector('.modal-close');
  const triggers  = document.querySelectorAll('[data-modal="menu"]');

  function open() {
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    closeBtn.focus();
    document.body.style.overflow = 'hidden';
  }

  function close() {
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    // Return focus to last trigger
    if (lastTrigger) lastTrigger.focus();
  }

  let lastTrigger = null;

  triggers.forEach(t => {
    t.addEventListener('click', e => {
      e.preventDefault();
      lastTrigger = t;
      open();
    });
  });

  closeBtn.addEventListener('click', close);

  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) close();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) close();
  });

  // Focus trap
  modal.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const focusable = Array.from(modal.querySelectorAll(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ));
    const first = focusable[0];
    const last  = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
}
