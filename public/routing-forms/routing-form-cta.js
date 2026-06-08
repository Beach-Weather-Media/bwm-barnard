/**
 * Barnard Inc — Routing Form CTA Dispatcher
 * ──────────────────────────────────────────────────────────────────────────
 * Bridges Routing Statement CTAs (inside a Webflow CMS collection list) to the
 * RoutingForm component. Does two things:
 *
 *   1. On init, walks every `[data-routing="statements-list"]` element on the
 *      page and auto-numbers the situation CTAs inside it. Each CTA must have
 *      a `data-routing` attribute that starts with `situation-` (e.g.
 *      `data-routing="situation-"` — the script appends the index suffix).
 *      Numbering follows DOM order, which mirrors the CMS collection's sort.
 *
 *   2. On click (capture phase), reads the numeric suffix from the CTA's
 *      `data-routing` attribute and dispatches a `barnard:routing-form`
 *      CustomEvent with `{ detail: { situationIndex: N } }`. The component
 *      listens for this event and renders Step 1 for that situation.
 *
 * SETUP (in Webflow):
 *   • Add this script to Project Settings > Custom Code > Footer Code.
 *   • On each Routing Statement CMS collection list, add a custom attribute:
 *       Name:  data-routing
 *       Value: statements-list
 *   • On each Routing Statement CTA inside that list, add:
 *       Name:  data-routing
 *       Value: situation-
 *     (the trailing hyphen is intentional — the script appends the index)
 *   • Your drawer-open logic runs alongside this — same click handler or
 *     separate, doesn't matter, both will fire.
 */

(function () {
  if (typeof document === 'undefined') return;

  /* ─── Init: number every situation CTA by DOM order within its list ─── */
  function numberSituations() {
    var lists = document.querySelectorAll('[data-routing="statements-list"]');
    var totalNumbered = 0;
    lists.forEach(function (list) {
      var ctas = list.querySelectorAll('[data-routing^="situation-"]');
      ctas.forEach(function (cta, index) {
        cta.setAttribute('data-routing', 'situation-' + index);
        totalNumbered++;
      });
    });
    return { lists: lists.length, ctas: totalNumbered };
  }

  /* Run init now if the DOM is already parsed; otherwise wait for it.
     Footer scripts usually load after DOMContentLoaded, but this is safe
     either way. */
  function init() {
    var result = numberSituations();
    console.log(
      '[Routing Form CTA] ✓ — running (' +
        result.lists +
        ' statements-list' +
        (result.lists === 1 ? '' : 's') +
        ', ' +
        result.ctas +
        ' CTA' +
        (result.ctas === 1 ? '' : 's') +
        ' numbered)',
    );
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* ─── Click dispatcher (capture phase) ───
     Capture so we run before any nested anchor navigation. If the CTA is or
     contains an `<a href="#">`, we preventDefault to stop the page jumping. */
  document.addEventListener(
    'click',
    function (e) {
      var target = e.target;
      if (!target || typeof target.closest !== 'function') return;

      var cta = target.closest('[data-routing^="situation-"]');
      if (!cta) return;

      var attr = cta.getAttribute('data-routing') || '';
      var suffix = attr.slice('situation-'.length);
      var index = parseInt(suffix, 10);
      if (isNaN(index) || index < 0) {
        console.warn(
          '[Routing Form CTA] ✗ — CTA found but index unresolved (data-routing="' +
            attr +
            '"). Did init run?',
        );
        return;
      }

      var anchor = cta.tagName === 'A' ? cta : cta.querySelector('a[href="#"]');
      if (anchor && anchor.getAttribute('href') === '#') {
        e.preventDefault();
      }

      document.dispatchEvent(
        new CustomEvent('barnard:routing-form', {
          detail: { situationIndex: index },
        }),
      );

      console.log('[Routing Form CTA] ✓ — dispatched situationIndex', index);
    },
    true,
  );
})();
