/* ── Routing Form Popout ── routing-form-popout.js ─────────────────────── */
(function () {
  'use strict';

  const WRAP = '[data-popout="routing-form-wrap"]';
  const OVERLAY = '[data-popout="routing-form-overlay"]';
  const ELEMENT = '[data-popout="routing-form-element"]';
  const CLOSE = '[data-close="routing-form-popout"]';
  const PRESERVE = '[data-scroll="preserve"]';
  const OPEN_BTN = '.is-routing-form-cta';

  const wrap = document.querySelector(WRAP);
  const overlay = document.querySelector(OVERLAY);
  const element = document.querySelector(ELEMENT);
  const closes = document.querySelectorAll(CLOSE);
  const opens = document.querySelectorAll(OPEN_BTN);

  if (!wrap || !overlay || !element) {
    console.log(
      '[Routing Form Popout] ✗ — one or more required elements not found. Check data-popout attributes.',
    );
    return;
  }

  console.log('[Routing Form Popout] ✓ — running');

  /* ── Scroll lock / unlock ───────────────────────────────────────────── */
  function lockScroll() {
    document.body.style.overflow = 'hidden';

    // Ensure the preserved element retains its own scroll
    const preserved = document.querySelector(PRESERVE);
    if (preserved) {
      preserved.style.overflowY = 'auto';
    }
  }

  function unlockScroll() {
    document.body.style.overflow = '';
  }

  /* ── Timeline ───────────────────────────────────────────────────────── */
  const tl = gsap.timeline({
    paused: true,
    onStart: lockScroll,
    onReverseComplete: unlockScroll,
  });

  tl
    // 1. Instantly show the wrapper AND override the Webflow CSS transform at t=0
    .set(wrap, { display: 'block', x: '0%' }, 0)

    // 2. Fade overlay in, starting 0.35s later
    .fromTo(
      overlay,
      { opacity: 0 },
      { opacity: 1, duration: 1, ease: 'power3.inOut' },
      0.35,
    )

    // 3. Slide panel in from the right, starting 0.35s after overlay
    .fromTo(
      element,
      { x: '100%' },
      { x: '0%', duration: 1, ease: 'power3.inOut' },
      0.7,
    );

  /* ── Open / close ───────────────────────────────────────────────────── */
  function openPopout() {
    tl.play();
  }

  function closePopout() {
    tl.reverse();
  }

  // Attach event listeners to the open buttons
  opens.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      openPopout();
    });
  });

  closes.forEach(function (btn) {
    btn.addEventListener('click', closePopout);
  });

  window.openRoutingFormPopout = openPopout;
})();
