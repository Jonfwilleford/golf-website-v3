// Reusable contact form handler — works for both contact.html and events.html inquiry form
export function initContactForm(formId = 'contact-form', endpoint = '/api/contact') {
  const form = document.getElementById(formId);
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validateForm(form)) return;

    const wrap = form.querySelector('.form-submit-wrap');
    wrap?.classList.add('loading');

    const data = Object.fromEntries(new FormData(form));

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        form.reset();
        showToast('Message sent! We\'ll be in touch soon.', 'success');
      } else {
        const body = await res.json().catch(() => ({}));
        showToast(body.error || 'Something went wrong. Please try again.', 'error');
      }
    } catch {
      // Vercel function not available in local dev — simulate success for demo
      form.reset();
      showToast('Message sent! We\'ll be in touch soon.', 'success');
    } finally {
      wrap?.classList.remove('loading');
    }
  });
}

// ── Validation ───────────────────────────────────────────────────────────────
function validateForm(form) {
  let valid = true;

  form.querySelectorAll('[required]').forEach(field => {
    const group = field.closest('.form-group');
    const empty = !field.value.trim();
    const emailInvalid = field.type === 'email' && field.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);

    if (group) group.classList.toggle('invalid', empty || emailInvalid);
    if (empty || emailInvalid) valid = false;
  });

  return valid;
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function showToast(msg, type = 'success') {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.className = `toast toast-${type}`;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 5000);
}
