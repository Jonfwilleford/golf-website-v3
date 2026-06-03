// ── Tunable constants ───────────────────────────────────────────────────────
const ROWS         = 4;
const DUR          = 2600;       // ms for one cart to cross
const STAG         = 380;        // ms stagger between rows
const CART_W       = 156;        // cart render width px
const CART_H       = 104;        // cart render height px
const WIPE_ANCHOR  = 0.78;       // fraction of cart width where wipe edge tracks (front bumper)
const WHEEL_BOTTOM = 327 / 350;  // wheel-ground point in SVG viewBox coords

const FADE_IN     = 800;
const HOLD        = 1700;   // logo hold — was 3200
const FADE_OUT    = 600;
const DRIVE_START = FADE_IN + HOLD + FADE_OUT;

// Sub-load cart speed (no splash, scaled to run ~2s faster than first-load carts)
const DUR_SUB  = 1200;  // was 2600
const STAG_SUB = 180;   // was 380

const CART_COLOR = '#F7F4EC';    // foam white — one-line rebrand

// ── Cart SVG (exact hand-traced reference, flipped right via transform) ──────
function cartSVG() {
  const C = CART_COLOR;
  return `<svg width="${CART_W}" height="${CART_H}" viewBox="0 0 525 350" xmlns="http://www.w3.org/2000/svg">
    <g transform="translate(525,0) scale(-1,1)">
      <path d="M182 75 Q185 58 202 58 L352 58 Q368 58 372 75 L372 78 Q372 91 358 91 L196 91 Q182 91 182 78 Z" fill="${C}"/>
      <line x1="215" y1="91" x2="190" y2="225" stroke="${C}" stroke-width="6"/>
      <line x1="340" y1="91" x2="340" y2="170" stroke="${C}" stroke-width="6"/>
      <line x1="355" y1="91" x2="355" y2="170" stroke="${C}" stroke-width="6"/>
      <path d="M138 250 Q138 205 185 205 L215 205 L240 290 L165 290 Q138 290 138 250 Z" fill="${C}"/>
      <rect x="125" y="265" width="22" height="20" rx="4" fill="${C}"/>
      <line x1="215" y1="175" x2="180" y2="215" stroke="${C}" stroke-width="6"/>
      <rect x="165" y="195" width="42" height="14" rx="7" transform="rotate(40 186 202)" fill="${C}"/>
      <rect x="275" y="190" width="90" height="36" rx="12" fill="${C}"/>
      <rect x="336" y="140" width="28" height="90" rx="10" transform="skewX(-8)" fill="${C}"/>
      <path d="M255 225 L385 225 Q405 225 405 245 L405 285 L245 285 Z" fill="${C}"/>
      <rect x="225" y="285" width="150" height="10" fill="${C}"/>
      <circle cx="170" cy="285" r="42" fill="${C}"/>
      <circle cx="335" cy="285" r="42" fill="${C}"/>
      <rect x="395" y="280" width="22" height="15" rx="3" fill="${C}"/>
    </g>
  </svg>`;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isFirstLoad() {
  if (sessionStorage.getItem('hcc_loaded')) return false;
  sessionStorage.setItem('hcc_loaded', '1');
  return true;
}

function buildLanes(loaderEl, w, h) {
  const rowH    = h / ROWS;
  let lanesEl   = loaderEl.querySelector('#loader-lanes');
  if (!lanesEl) {
    lanesEl = document.createElement('div');
    lanesEl.id = 'loader-lanes';
    lanesEl.style.cssText = 'position:absolute;inset:0;z-index:5;pointer-events:none';
    loaderEl.appendChild(lanesEl);
  }

  const lanes = [];
  for (let i = 0; i < ROWS; i++) {
    const lane = document.createElement('div');
    lane.style.cssText = `
      position: absolute;
      left: 0; right: 0;
      top: ${i * rowH}px;
      height: ${Math.ceil(rowH + 1)}px;
      background: var(--foam);
      z-index: 5;
      transition: opacity 120ms ease;
    `;
    lanesEl.appendChild(lane);
    lanes.push(lane);
  }
  return { lanes, rowH };
}

function driveCarts(loaderEl, lanes, rowH, w, dur = DUR, stag = STAG) {
  const startX = -CART_W - 20;
  const endX   = w + 60;
  const dist   = endX - startX;

  const carts = lanes.map((lane, i) => {
    const cart = document.createElement('div');
    cart.style.cssText = 'position: absolute; z-index: 6; will-change: transform;';
    cart.innerHTML = cartSVG();

    const laneBottom = (i + 1) * rowH;
    const wheelY     = CART_H * WHEEL_BOTTOM;
    cart.style.top  = `${laneBottom - wheelY}px`;
    cart.style.left = '0px';
    cart.style.transform = `translateX(${startX}px)`;

    loaderEl.appendChild(cart);
    return { el: cart, lane, delay: i * stag };
  });

  const total = (ROWS - 1) * stag + dur;
  let start = null;

  function frame(ts) {
    if (!start) start = ts;
    const t = ts - start;

    carts.forEach(c => {
      const ct    = Math.min(Math.max((t - c.delay) / dur, 0), 1);
      const x     = startX + dist * ct;
      const noseX = Math.max(0, Math.min(x + CART_W * WIPE_ANCHOR, w));

      c.el.style.transform  = `translateX(${x}px)`;
      c.lane.style.clipPath = `inset(0 0 0 ${noseX}px)`;

      if (ct >= 1) c.lane.style.opacity = '0';
    });

    if (t < total) {
      requestAnimationFrame(frame);
    } else {
      loaderEl.style.transition = 'opacity 200ms ease';
      loaderEl.style.opacity    = '0';
      setTimeout(() => {
        loaderEl.remove();
        document.body.style.overflow = '';
        document.body.style.paddingRight = '';
      }, 200);
    }
  }

  requestAnimationFrame(frame);
}

// ── Main entry point ──────────────────────────────────────────────────────────
export function initLoader() {
  if (prefersReducedMotion()) return;

  const first = isFirstLoad();

  let loaderEl = document.getElementById('loader');

  // Pages without the loader HTML get a minimal injected overlay
  if (!loaderEl) {
    if (first) return;
    loaderEl = document.createElement('div');
    loaderEl.id = 'loader';
    loaderEl.style.cssText = 'position:fixed;inset:0;z-index:1000;pointer-events:all;';
    document.body.prepend(loaderEl);
  }

  loaderEl.style.pointerEvents = 'all';

  // Compensate for scrollbar width so restoring overflow doesn't shift layout
  const scrollbarW = window.innerWidth - document.documentElement.clientWidth;
  document.body.style.paddingRight = `${scrollbarW}px`;
  document.body.style.overflow = 'hidden';

  const w = window.innerWidth;
  const h = window.innerHeight;
  const { lanes, rowH } = buildLanes(loaderEl, w, h);

  if (first) {
    const splash = document.getElementById('loader-splash');

    splash.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: FADE_IN, fill: 'forwards', easing: 'ease-out' }
    );

    setTimeout(() => {
      splash.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: FADE_OUT, fill: 'forwards', easing: 'ease-in' }
      );
    }, FADE_IN + HOLD);

    setTimeout(() => driveCarts(loaderEl, lanes, rowH, w), DRIVE_START);
  } else {
    driveCarts(loaderEl, lanes, rowH, w, DUR_SUB, STAG_SUB);
  }
}
