# Henderson Country Club — Website Design Document

**Project type:** Spec / portfolio build (branded to Henderson CC with permission; not a live client deliverable for this version)
**Stack:** Vanilla HTML / CSS / JS, no frontend frameworks. Vercel serverless functions for backend. Resend for email.
**Build target:** Hand off to VSCode + Claude extension for implementation.

---

## 1. Brand Facts (authoritative — use these everywhere)

- **Name:** Henderson Country Club
- **Location:** Henderson, Texas
- **Established:** 1932
- **Course:** 9 holes
- **Access:** Public (NOT private — do not use "private," "members-only retreat," etc. in public copy)
- **Tagline stack (under logo in hero):**
  1. Logo (centered)
  2. "Where the Fairways Meet the Pines"
  3. "Henderson, TX"
  4. "East Texas' Premier Golf Since 1932"
- **Amenities:** 9-hole course, full bar, restaurant/grill, event hosting (weddings, parties, corporate, tournaments, holiday events)

> Note: the loader splash previously said "Est. 1962 / private retreat." This is corrected to **1932 / public** throughout.

---

## 2. Visual Identity

### Palette — "Pebble Beach" coastal direction (balanced: green base, blue as signature)

| Role | Name | Hex |
|---|---|---|
| Primary deep | Ocean slate | `#1F3A4D` |
| Secondary | Cypress green | `#2E4A3C` |
| Signature | Pacific blue | `#3E6E8C` |
| Accent | Aged brass / muted gold | `#B8995A` |
| Light neutral | Limestone / warm sand | `#EDE7D8` |
| Foam | Off-white | `#F7F4EC` |
| Ink | Near-black text | `#16231C` |

Implement as CSS custom properties in `:root` so the whole site is rebrandable from one block.

```css
:root {
  --ocean-slate: #1F3A4D;
  --cypress: #2E4A3C;
  --pacific: #3E6E8C;
  --brass: #B8995A;
  --limestone: #EDE7D8;
  --foam: #F7F4EC;
  --ink: #16231C;
}
```

### Restaurant sub-brand (events page only)
Deep wine/burgundy palette for the restaurant section — a distinct "room," not a second site. **Keep type system, spacing rhythm, and motion identical**; only color shifts.

| Role | Hex |
|---|---|
| Wine deep | `#4A1C2A` |
| Burgundy | `#6E2B3D` |
| Warm accent | `#C99A5B` |
| Cream | `#F3E9DD` |

### Typography
- **Display / headings:** Playfair Display (400, 700; italic for emphasis)
- **Body / sub-labels:** Cormorant Garamond (400; italic)
- **Eyebrows / small caps:** letter-spaced uppercase Cormorant or a clean sans fallback
- Pairing reads as refined coastal-club. Do not introduce a third family.

### UI principles
Calm, minimalist, modern, clean. Augusta meets Pebble Beach meets pga.com. Generous whitespace, clear navigation, obvious points of interest. No clutter, no heavy borders, no drop shadows beyond functional.

### Motion language (consistent sitewide)
- **Scroll reveal:** fade + rise (opacity 0→1, translateY 20px→0) via IntersectionObserver. Nothing else.
- **No** bouncing, no playful spring, no hover-reveal-from-invisible — those read startup, not heritage club.
- **Hover states:** links get a brass underline that wipes in; buttons get a quiet background fill. Subtle and consistent.
- Respect `prefers-reduced-motion` everywhere (disable reveals + loader animation).

---

## 3. The Loader (LOCKED — canonical spec)

The signature intro: a splash hero fades in on white, holds, fades out, then white "lanes" are mowed away by golf carts to reveal the page hero beneath. ~8 seconds total on first load.

### Behavior
1. White lanes (one horizontal strip per row) cover the viewport.
2. Splash hero (logo/eyebrow/title/gold rule/subtitle) **fades in on the white**, holds, **fades out**.
3. The instant the splash is gone, carts drive left→right in a staggered cascade.
4. **Each cart mows away ONLY its own lane** — the white strip for that row is clipped in real time to the cart's front bumper. Rows clear independently (top lane green while lower lanes still white).
5. Carts are solid **foam-white, no shadow, no outline** — they read as the white peeling back in a cart silhouette as they cross into the revealed green.
6. All carts are **uniform** — identical scale, each seated so its wheels sit exactly on its lane's bottom edge (no jitter, no random scale).

### Tunable constants (documented for the build)
```
// Motion
const ROWS = 4;            // number of lanes / carts
const DUR = 2600;          // ms for one cart to cross
const STAG = 380;          // ms stagger between rows
const CART_W = 156;        // cart render width (px)
const CART_H = 104;        // cart render height (px)
const WIPE_ANCHOR = 0.78;  // fraction of cart width where the wipe edge tracks (front bumper)
const WHEEL_BOTTOM = 327/350; // wheel-ground point in the SVG's own viewBox coords — seats carts on lane line

// Timeline
const FADE_IN = 800;       // splash fade-in (ms)
const HOLD = 3200;         // splash hold (ms)
const FADE_OUT = 600;      // splash fade-out (ms)
const DRIVE_START = FADE_IN + HOLD + FADE_OUT; // carts launch after splash gone (~4.6s)
// total ≈ DRIVE_START + (ROWS-1)*STAG + DUR ≈ 8.1s
```

### Palette hook
Cart color is a single constant for one-line rebrand:
```
const CART = '#F7F4EC'; // foam white
```
Splash hero green → ocean slate; page-hero gradient → coastal slate-to-cypress.

### Cart SVG (traced from reference, flipped to face right)
The cart is the user's hand-traced SVG, wrapped in `<g transform="translate(525,0) scale(-1,1)">` to face the direction of travel. Solid `CART` fill, no strokes/shadows/hubs. Use the simplified white version (single-disc wheels, no gold accents).

### Architecture notes for build
- Each lane is an independent absolutely-positioned `<div>` clipped via `clip-path: inset(0 0 0 Xpx)`.
- The page hero lives **beneath** the lanes (z-index lower) and is revealed — it is a *different* element from the splash hero (which is an overlay that fades).
- Carts positioned by: `top = laneBottom - (CART_H * scale * WHEEL_BOTTOM)`.
- Wipe edge per cart: `noseX = clamp(x + CART_W * scale * WIPE_ANCHOR, 0, viewportWidth)`.

### Performance & UX guardrails (REQUIRED in build)
- **`prefers-reduced-motion`:** skip the entire sequence, show the page immediately.
- **Once per session:** use `sessionStorage` flag so the full 8s intro plays only on first load; subsequent navigations show the page directly.
- **Page-to-page transitions:** use a lighter single-cart wipe (not the full 4-lane splash) so browsing stays quick. Reserve the full sequence for initial site load.

---

## 4. Navigation (consistent across all pages)

- **Static on load**, no background, "clipped" to the bottom of its box (sits flush at the hero's lower edge).
- **On scroll past the hero:** a subtle transparent/frosted background fades in (e.g. `rgba(247,244,236,0.85)` + slight blur) so links stay legible over content.
- Same nav markup on every page. Links: Home, The Course (or section), Tee Times, Events, Membership, Contact.
- Active page indicated with a brass underline.
- Mobile: right-sliding drawer with body scroll lock.

---

## 5. Page-by-Page Plan

### `index.html` — Home

**A. Hero (full-viewport course image)**
- Full-bleed background photo of the course.
- Centered: logo → "Where the Fairways Meet the Pines" → "Henderson, TX" → "East Texas' Premier Golf Since 1932".
- Primary CTA: **Book a Tee Time**.
- This is the hero revealed by the loader on first load.

**B. Legacy / About section**
- **Layout: asymmetric side-by-side** (recommended over background-text-overlay — cleaner, on-brand, no muddy scrims).
- One editorial photo on one side; whitespace + short, captivating prose on the other.
- Thin brass rule + small-caps eyebrow.
- Motion: fade-and-rise on scroll.
- CTAs at the end of the section: **Book Now** and **Contact Now**.

**C. "More Info" amenities band**
- Quiet 3–4 tile band: Weddings · Parties · Full Bar · Restaurant.
- Each tile links deeper (events page / menu modal).
- Does real SEO + conversion work (people search "Henderson TX wedding venue" / "restaurant near me" far more than "golf"). Do not bury.

**D. Footer**
- Contact essentials, hours, address, social, quick links.

---

### `booking.html` — Tee Times

**Two versions documented:**

**(1) Shipped-to-Henderson version:** Square hosted booking **iframe** embed. This is the deployed, working product for a course on Square's free/standard plan. Simple, maintainable, zero extra cost.

**(2) Portfolio / teaser version (the "imagined" native flow):** a fully designed, working native multi-step UI:
```
Select time slot  →  Select # of players  →  Walking or cart  →  Summary  →  Confirm
```
- Driven by a **`mockAvailability`** module (local JS array of slots) so the whole interaction works and feels native — it just isn't talking to a live Square calendar yet.
- Serverless endpoints **scaffolded and stubbed**:
  - `/api/availability` — returns mock slots now; real Square `SearchAvailability` call commented in.
  - `/api/book` — returns mock confirmation now; real Square `CreateBooking` call commented in.
- Confirmation email via Resend from the serverless function (same pattern as contact form).

**Disclaimer block on the page** explaining the native flow requires Square Appointments Plus/Premium + seller-level OAuth — sets client expectations and doubles as an upsell path.

**Why native can't be pure static (build note):** Square's access token must never touch the browser. `SearchAvailability` and `CreateBooking` run server-side (Vercel functions hold the token). The Bookings API models bookings as *services (CatalogItemVariation) + team members*; for golf, model a tee time as a "service" (e.g. "9 Holes"). Seller-level booking requires the seller on a paid Appointments plan. (Verified against Square Bookings API docs, version 2026-01-22.)

- Page also includes extra **Contact CTAs** (call pro shop, etc.).

---

### `events.html` — Restaurant & Events

**A. Restaurant section (full-window, deep wine/burgundy sub-brand)**
- Distinct warmer identity; same type system + spacing + motion, only color shifts.
- **Menu CTA → modal offering both:** "View Menu (PDF)" and "Order Online" (Toast / their ordering platform link).
- Modal is accessible (focus trap, Esc to close, click-outside to close). No `position: fixed` issues — build as in-flow overlay.

**B. Events section (back in coastal palette)**
- Full coverage of event types: **Weddings, Private Parties, Corporate / Meetings, Tournaments / Golf Outings, Holiday Events.**
- For each: guest limits, what's included, full-bar mention.
- **Booking/inquiry:** form (Vercel `/api/contact.js` + Resend) **+ downloadable events packet PDF**.

---

### `membership.html` — Membership

**v1 scope: TBD — recommend "Designed portal teaser (fake dashboard mockup)"** to show range without the big auth build. (Confirm before building — see Open Items.)

- **Membership details:** tiers, what's included, pricing structure, public-course framing (memberships as perks, not gated access).
- **Members portal teaser:** a designed (non-functional) dashboard mockup showing dues payment + billing history — demonstrates the vision without building real auth/payments in v1.
- **Golfer ranking / leaderboard: TBD** (confirm — see Open Items). If included, simple static leaderboard with mock data for "competitiveness" flavor.

> Build reality note: a real members portal = authentication + stored billing + recurring payments. That's a large, security-sensitive build (out of scope for a v1 mockup). The teaser dashboard communicates the same value at a fraction of the effort and risk.

---

### `contact.html` — Contact

- Contact details: phone, email, address, hours.
- **Google Maps embed** (iframe).
- Contact form (Vercel `/api/contact.js` + Resend — standard stack below).

---

## 6. Standard Contact Form Stack (reusable)

Vercel serverless function (`/api/contact.js`) + Resend for email. **No Formspree.**
Includes: client-side validation, loading spinner, toast notifications, `replyTo` trick, and an auto-confirmation email to the submitter.

---

## 7. File Structure

```
/
├── index.html
├── booking.html
├── events.html
├── membership.html
├── contact.html
├── /css
│   ├── variables.css      (palette + type custom properties)
│   ├── base.css           (reset, typography, layout primitives)
│   ├── nav.css
│   ├── loader.css
│   └── pages/...
├── /js
│   ├── loader.js          (canonical loader — constants at top)
│   ├── nav.js             (scroll background, mobile drawer)
│   ├── reveal.js          (IntersectionObserver fade-rise)
│   ├── booking.js         (native flow + mockAvailability)
│   └── menu-modal.js
├── /api
│   ├── contact.js         (Resend)
│   ├── availability.js    (stub → Square SearchAvailability)
│   └── book.js            (stub → Square CreateBooking)
├── /assets
│   ├── /img
│   ├── cart.svg
│   ├── menu.pdf
│   └── events-packet.pdf
└── design.md
```

---

## 8. Build Phasing

1. **Foundation:** variables.css, base.css, nav (static + scroll states), loader (drop in locked spec).
2. **Home:** hero → legacy/about (side-by-side + reveal) → amenities band → footer.
3. **Contact:** form + Resend + Maps embed (proves the serverless pattern early).
4. **Events:** restaurant sub-brand section + menu modal → events section + inquiry form + packet PDF.
5. **Booking:** native multi-step UI on mock data + stubbed serverless endpoints + disclaimer. (Iframe version as the shippable alternate.)
6. **Membership:** details + portal teaser mockup (+ optional leaderboard).
7. **Polish:** reduced-motion, once-per-session loader, mobile passes, PageSpeed.

---

## 9. Open Items (confirm before/while building)

- **Membership v1 scope** — confirm "designed portal teaser" vs. application-form-only vs. static info.
- **Golfer leaderboard** — in for v1 (static mock) or skip?
- **Course photography** — sourcing real/placeholder course images for hero + about.
- **Restaurant ordering platform** — confirm Toast vs. other (affects "Order Online" modal link).
- **Logo asset** — final logo file for hero + loader splash.
