/* CCA loop carousel: seamless, gap-aware three-copy loop with touch/drag support. */
(function () {
  'use strict';
  var selectors = '[data-cca-carousel]';
  function init(carousel) {
    if (carousel.dataset.ccaCarouselReady === '1') return;
    var track = carousel.querySelector('.clinic-carousel__track, [data-cca-carousel-track]');
    if (!track) return;
    carousel.dataset.ccaCarouselReady = '1';
    var originals = Array.prototype.slice.call(track.children).filter(function (el) { return !el.hasAttribute('data-cca-clone'); });
    var clones = [], cycleWidth = 0, looping = false, raf = 0, last = 0, pauseUntil = 0, dragging = false, startX = 0, startScroll = 0, moved = false;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var speed = 27;
    function removeClones() { clones.forEach(function (el) { el.remove(); }); clones = []; }
    function measureCycle() {
      var style = getComputedStyle(track);
      var gap = parseFloat(style.columnGap) || parseFloat(style.gap) || 0;
      return originals.reduce(function (sum, el) { return sum + el.getBoundingClientRect().width; }, 0) + gap * originals.length;
    }
    function cloneSet() {
      var frag = document.createDocumentFragment();
      originals.forEach(function (el) {
        var clone = el.cloneNode(true);
        clone.setAttribute('data-cca-clone', '');
        clone.setAttribute('aria-hidden', 'true');
        clone.setAttribute('inert', '');
        clone.querySelectorAll('a,button,[tabindex]').forEach(function (node) { node.setAttribute('tabindex', '-1'); });
        clone.querySelectorAll('img').forEach(function (img) { img.alt = ''; });
        frag.appendChild(clone); clones.push(clone);
      });
      return frag;
    }
    function makeClones() {
      removeClones();
      cycleWidth = measureCycle();
      looping = !reduce && originals.length > 1 && cycleWidth > 0;
      carousel.dataset.looping = looping ? 'true' : 'false';
      if (!looping) { carousel.scrollLeft = 0; return; }
      var copies = Math.max(1, Math.ceil(carousel.clientWidth / cycleWidth) + 1);
      var before = document.createDocumentFragment();
      for (var i = 0; i < copies; i++) before.appendChild(cloneSet());
      track.insertBefore(before, track.firstChild);
      for (var j = 0; j < copies; j++) track.appendChild(cloneSet());
      carousel.scrollLeft = cycleWidth;
    }
    function normalise() {
      if (!looping || dragging) return;
      var x = carousel.scrollLeft;
      if (x < cycleWidth) carousel.scrollLeft = x + cycleWidth;
      else if (x >= cycleWidth * 2) carousel.scrollLeft = x - cycleWidth;
    }
    function pause(ms) { pauseUntil = performance.now() + (ms || 1400); }
    function tick(now) {
      if (!last) last = now;
      var dt = Math.min(50, now - last); last = now;
      if (looping && !dragging && now >= pauseUntil && !document.hidden) {
        carousel.scrollLeft += speed * dt / 1000;
        if (carousel.scrollLeft >= cycleWidth * 2) carousel.scrollLeft -= cycleWidth;
      }
      raf = requestAnimationFrame(tick);
    }
    function start() { if (!raf && !reduce) { last = 0; raf = requestAnimationFrame(tick); } }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    carousel.addEventListener('scroll', normalise, { passive: true });
    carousel.addEventListener('mouseenter', function () { pause(1200); });
    carousel.addEventListener('mouseleave', function () { pause(350); });
    carousel.addEventListener('focusin', function () { pause(2200); });
    carousel.addEventListener('wheel', function () { pause(1300); }, { passive: true });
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
    function endDrag() { if (!dragging) return; dragging = false; carousel.classList.remove('is-dragging'); normalise(); pause(1000); }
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
