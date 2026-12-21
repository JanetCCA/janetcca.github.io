/* CCA loop carousel: continuous only when the complete set does not fit. */
(function () {
  'use strict';
  var selectors = '[data-cca-carousel]';
  function init(carousel) {
    if (carousel.dataset.ccaCarouselReady === '1') return;
    var track = carousel.querySelector('.clinic-carousel__track, [data-cca-carousel-track]');
    if (!track) return;
    carousel.dataset.ccaCarouselReady = '1';
    var originals = Array.prototype.slice.call(track.children).filter(function (el) { return !el.hasAttribute('data-cca-clone'); });
    var clones = [], baseWidth = 0, looping = false, raf = 0, last = 0, pauseUntil = 0, dragging = false, startX = 0, startScroll = 0, moved = false;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var speed = 27; // pixels per second: calm, but visibly moving
    function removeClones() { clones.forEach(function (el) { el.remove(); }); clones = []; }
    function measureBase() {
      var gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 0;
      return originals.reduce(function (sum, el) { return sum + el.getBoundingClientRect().width; }, 0) + Math.max(0, originals.length - 1) * gap;
    }
    function makeClones() {
      removeClones();
      originals.forEach(function (el) { el.removeAttribute('data-cca-original'); });
      baseWidth = measureBase();
      var viewport = carousel.clientWidth;
      looping = !reduce && originals.length > 1 && baseWidth > viewport + 2;
      carousel.dataset.looping = looping ? 'true' : 'false';
      if (!looping) { carousel.scrollLeft = 0; return; }
      var count = Math.max(1, Math.ceil(viewport / baseWidth));
      for (var i = 0; i < count; i++) {
        originals.forEach(function (el) {
          var clone = el.cloneNode(true);
          clone.setAttribute('data-cca-clone', '');
          clone.setAttribute('aria-hidden', 'true');
          clone.setAttribute('inert', '');
          clone.querySelectorAll('a,button,[tabindex]').forEach(function (node) { node.setAttribute('tabindex', '-1'); });
          clone.querySelectorAll('img').forEach(function (img) { img.alt = ''; });
          track.appendChild(clone); clones.push(clone);
        });
      }
      carousel.scrollLeft = 0;
    }
    function pause(ms) { pauseUntil = performance.now() + (ms || 1400); }
    function tick(now) {
      if (!last) last = now;
      var dt = Math.min(50, now - last); last = now;
      if (looping && !dragging && now >= pauseUntil && !document.hidden) {
        carousel.scrollLeft += speed * dt / 1000;
        if (carousel.scrollLeft >= baseWidth) carousel.scrollLeft -= baseWidth;
      }
      raf = requestAnimationFrame(tick);
    }
    function start() { if (!raf && !reduce) { last = 0; raf = requestAnimationFrame(tick); } }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    carousel.addEventListener('mouseenter', function () { pause(1200); });
    carousel.addEventListener('mouseleave', function () { pause(350); });
    carousel.addEventListener('focusin', function () { pause(2200); });
    carousel.addEventListener('scroll', function () { pause(1300); }, { passive: true });
    carousel.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true; moved = false; startX = e.clientX; startScroll = carousel.scrollLeft; pause(2200);
      carousel.classList.add('is-dragging');
      if (e.pointerType === 'mouse' && carousel.setPointerCapture) { try { carousel.setPointerCapture(e.pointerId); } catch (_) {} }
    });
    carousel.addEventListener('pointermove', function (e) {
      if (!dragging || e.pointerType !== 'mouse') return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 5) moved = true;
      if (moved) carousel.scrollLeft = startScroll - dx;
    });
    function endDrag() { dragging = false; carousel.classList.remove('is-dragging'); pause(1000); }
    carousel.addEventListener('pointerup', endDrag);
    carousel.addEventListener('pointercancel', endDrag);
    carousel.addEventListener('lostpointercapture', endDrag);
    carousel.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    carousel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { carousel.scrollBy({ left: e.key === 'ArrowRight' ? 300 : -300, behavior: reduce ? 'auto' : 'smooth' }); pause(1600); }
    });
    makeClones();
    if (looping) start();
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(function () { var wasLooping = looping; makeClones(); if (looping) start(); else if (wasLooping) stop(); });
      ro.observe(carousel);
    } else window.addEventListener('resize', function () { var wasLooping = looping; makeClones(); if (looping) start(); else if (wasLooping) stop(); });
    document.addEventListener('visibilitychange', function () { last = 0; });
  }
  function boot() { document.querySelectorAll(selectors).forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
