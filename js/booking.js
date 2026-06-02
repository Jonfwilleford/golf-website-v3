// ── Mock availability data ──────────────────────────────────────────────────
const mockAvailability = {
  '2026-06-06': ['7:00 AM','7:20 AM','7:40 AM','8:00 AM','8:40 AM','9:20 AM','10:00 AM','10:40 AM','11:20 AM','1:00 PM','1:40 PM','2:20 PM','3:00 PM','4:00 PM'],
  '2026-06-07': ['7:00 AM','7:20 AM','8:00 AM','9:00 AM','10:00 AM','11:00 AM','1:00 PM','2:00 PM','3:30 PM'],
  '2026-06-08': ['7:40 AM','8:20 AM','9:00 AM','9:40 AM','11:00 AM','12:00 PM','2:00 PM','3:00 PM','4:30 PM'],
};

// ── State ───────────────────────────────────────────────────────────────────
const state = {
  date:      null,
  time:      null,
  players:   2,
  transport: 'cart',
};

const PRICES = { cart: 22, walking: 14 };

// ── Init ────────────────────────────────────────────────────────────────────
export function initBooking() {
  const form = document.getElementById('booking-flow');
  if (!form) return;

  setupSteps();
  setupDatePicker();
  setupPlayerSelector();
  setupTransport();
  setupConfirm();
}

// ── Steps ────────────────────────────────────────────────────────────────────
function setupSteps() {
  document.querySelectorAll('.step-tab').forEach((tab, i) => {
    tab.addEventListener('click', () => goToStep(i + 1));
  });

  document.querySelectorAll('[data-next-step]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = parseInt(btn.dataset.nextStep, 10);
      if (validateStep(currentStep())) goToStep(target);
    });
  });

  document.querySelectorAll('[data-prev-step]').forEach(btn => {
    btn.addEventListener('click', () => {
      goToStep(parseInt(btn.dataset.prevStep, 10));
    });
  });
}

function currentStep() {
  const active = document.querySelector('.step-tab.active');
  return active ? parseInt(active.dataset.step, 10) : 1;
}

function goToStep(n) {
  document.querySelectorAll('.step-tab').forEach((tab, i) => {
    tab.classList.toggle('active', i + 1 === n);
    tab.classList.toggle('done', i + 1 < n);
  });
  document.querySelectorAll('.step-panel').forEach((panel, i) => {
    panel.classList.toggle('active', i + 1 === n);
  });
}

function validateStep(n) {
  if (n === 1 && (!state.date || !state.time)) {
    showToast('Please select a date and time slot.', 'error');
    return false;
  }
  return true;
}

// ── Date picker + slot loader ────────────────────────────────────────────────
function setupDatePicker() {
  const input = document.getElementById('tee-date');
  if (!input) return;

  const today = new Date().toISOString().split('T')[0];
  input.min = today;
  input.value = today;
  state.date = today;
  renderSlots(today);

  input.addEventListener('change', () => {
    state.date = input.value;
    state.time = null;
    renderSlots(input.value);
  });
}

function renderSlots(date) {
  const grid = document.getElementById('slot-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const slots = mockAvailability[date] || generateFallbackSlots();

  slots.forEach(time => {
    const btn = document.createElement('button');
    btn.className = 'slot-btn';
    btn.type = 'button';
    btn.textContent = time;
    btn.addEventListener('click', () => {
      grid.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      state.time = time;
    });
    grid.appendChild(btn);
  });
}

function generateFallbackSlots() {
  const slots = [];
  for (let h = 7; h <= 16; h++) {
    slots.push(`${h <= 12 ? h : h - 12}:00 ${h < 12 ? 'AM' : 'PM'}`);
    if (h < 16) slots.push(`${h <= 12 ? h : h - 12}:30 ${h < 12 ? 'AM' : 'PM'}`);
  }
  return slots;
}

// ── Player selector ──────────────────────────────────────────────────────────
function setupPlayerSelector() {
  const display = document.getElementById('player-count');
  const dec     = document.getElementById('player-dec');
  const inc     = document.getElementById('player-inc');
  if (!display) return;

  function update() {
    display.textContent = state.players;
    if (dec) dec.disabled = state.players <= 1;
    if (inc) inc.disabled = state.players >= 4;
  }

  dec?.addEventListener('click', () => { if (state.players > 1) { state.players--; update(); } });
  inc?.addEventListener('click', () => { if (state.players < 4) { state.players++; update(); } });

  update();
}

// ── Transport ─────────────────────────────────────────────────────────────────
function setupTransport() {
  document.querySelectorAll('.transport-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.transport-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      state.transport = card.dataset.transport;
    });
  });

  const defaultCard = document.querySelector('.transport-card[data-transport="cart"]');
  defaultCard?.classList.add('selected');
}

// ── Summary + Confirm ─────────────────────────────────────────────────────────
function setupConfirm() {
  const confirmBtn = document.getElementById('confirm-booking');
  if (!confirmBtn) return;

  document.querySelector('[data-next-step="4"]')?.addEventListener('click', renderSummary);
  confirmBtn.addEventListener('click', submitBooking);
}

function renderSummary() {
  const rows = document.querySelectorAll('[data-summary]');
  const pricePerPlayer = PRICES[state.transport] || PRICES.cart;
  const total = pricePerPlayer * state.players;

  rows.forEach(row => {
    const key = row.dataset.summary;
    const map = {
      date:      state.date,
      time:      state.time,
      players:   `${state.players} player${state.players > 1 ? 's' : ''}`,
      transport: state.transport === 'cart' ? 'Golf Cart' : 'Walking',
      price:     `$${pricePerPlayer}/player`,
      total:     `$${total}`,
    };
    if (map[key] !== undefined) row.textContent = map[key];
  });
}

async function submitBooking() {
  const btn = document.getElementById('confirm-booking');
  btn.disabled = true;
  btn.textContent = 'Confirming…';

  try {
    const res = await fetch('/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date:      state.date,
        time:      state.time,
        players:   state.players,
        transport: state.transport,
      }),
    });

    // In mock mode the endpoint returns 200 with a confirmation ID
    goToStep(5);
    const conf = document.getElementById('confirmation-id');
    if (conf) conf.textContent = `HCC-${Date.now().toString(36).toUpperCase()}`;
  } catch {
    // Vercel function not running locally — still show confirmation for demo
    goToStep(5);
    const conf = document.getElementById('confirmation-id');
    if (conf) conf.textContent = `HCC-${Date.now().toString(36).toUpperCase()}`;
  }
}

// ── Toast helper ─────────────────────────────────────────────────────────────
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
  setTimeout(() => toast.classList.remove('show'), 4000);
}
