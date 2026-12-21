/* CCA loop carousel: continuous GPU-composited loop with drag support and no scroll reset. */
(function () {
  'use strict';
  var selector = '[data-cca-carousel]';
  function init(carousel) {
    if (carousel.dataset.ccaCarouselReady === '1') return;
    var track = carousel.querySelector('.clinic-carousel__track, [data-cca-carousel-track]');
    if (!track) return;
    carousel.dataset.ccaCarouselReady = '1';
    var originals = Array.prototype.slice.call(track.children).filter(function (el) { return !el.hasAttribute('data-cca-clone'); });
    if (originals.length < 2) { carousel.dataset.looping = 'false'; return; }
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var clones = [], cycleWidth = 0, base = 0, position = 0, copies = 0;
    var raf = 0, last = 0, speed = 24, dragging = false, startX = 0, startPosition = 0, moved = false, pointerId = null;
    var resizeObserver = null, resizeTimer = 0;
    function clearClones() { clones.forEach(function (node) { node.remove(); }); clones = []; }
    function measure() {
      var style = window.getComputedStyle(track);
      var gap = parseFloat(style.columnGap || style.gap) || 0;
      return originals.reduce(function (sum, node) { return sum + node.getBoundingClientRect().width; }, 0) + gap * originals.length;
    }
    function cloneGroup() {
      var frag = document.createDocumentFragment();
      originals.forEach(function (original) {
        var clone = original.cloneNode(true);
        clone.setAttribute('data-cca-clone', '');
        clone.setAttribute('aria-hidden', 'true');
        clone.setAttribute('inert', '');
        clone.querySelectorAll('a,button,[tabindex]').forEach(function (node) { node.setAttribute('tabindex', '-1'); });
        clone.querySelectorAll('img').forEach(function (img) { img.alt = ''; img.loading = 'eager'; img.decoding = 'async'; });
        clones.push(clone);
        frag.appendChild(clone);
      });
      return frag;
    }
    function paint() { track.style.transform = 'translate3d(' + (-position).toFixed(3) + 'px,0,0)'; }
    function wrap() {
      if (!cycleWidth) return;
      while (position < base) position += cycleWidth;
      while (position >= base + cycleWidth) position -= cycleWidth;
    }
    function build(preserve) {
      var oldCycle = cycleWidth, oldPhase = oldCycle ? (position - base) / oldCycle : 0;
      clearClones();
      cycleWidth = measure();
      if (!cycleWidth || !isFinite(cycleWidth)) { carousel.dataset.looping = 'false'; return; }
      copies = Math.max(2, Math.ceil(carousel.clientWidth / cycleWidth) + 1);
      var before = document.createDocumentFragment();
      for (var i = 0; i < copies; i++) before.appendChild(cloneGroup());
      track.insertBefore(before, track.firstChild);
      for (var j = 0; j < copies + 1; j++) track.appendChild(cloneGroup());
      base = copies * cycleWidth;
      position = preserve && oldCycle ? base + Math.max(0, Math.min(.999, oldPhase)) * cycleWidth : base;
      wrap(); paint();
      carousel.dataset.looping = reduce ? 'static' : 'true';
    }
    function tick(now) {
      if (!last) last = now;
      var dt = Math.min(50, now - last); last = now;
      if (!reduce && !dragging && !document.hidden && !carousel.matches(':hover') && !carousel.contains(document.activeElement)) {
        position += speed * dt / 1000;
        if (position >= base + cycleWidth) position -= cycleWidth;
        paint();
      }
      raf = requestAnimationFrame(tick);
    }
    function start() { if (!raf && !reduce) { last = 0; raf = requestAnimationFrame(tick); } }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    function down(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true; moved = false; startX = e.clientX; startPosition = position; pointerId = e.pointerId;
      carousel.classList.add('is-dragging');
      if (carousel.setPointerCapture) { try { carousel.setPointerCapture(pointerId); } catch (_) {} }
    }
    function move(e) {
      if (!dragging || e.pointerId !== pointerId) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 5) moved = true;
      if (moved) { position = startPosition - dx; wrap(); paint(); }
    }
    function up() {
      if (!dragging) return;
      dragging = false; pointerId = null; carousel.classList.remove('is-dragging');
      if (moved) setTimeout(function () { moved = false; }, 0);
    }
    carousel.addEventListener('pointerdown', down);
    carousel.addEventListener('pointermove', move);
    carousel.addEventListener('pointerup', up);
    carousel.addEventListener('pointercancel', up);
    carousel.addEventListener('lostpointercapture', up);
    carousel.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    carousel.addEventListener('mouseenter', function () { carousel.dataset.paused = 'true'; });
    carousel.addEventListener('mouseleave', function () { carousel.dataset.paused = 'false'; });
    carousel.addEventListener('focusin', function () { carousel.dataset.paused = 'true'; });
    carousel.addEventListener('focusout', function () { carousel.dataset.paused = 'false'; });
    carousel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { position += e.key === 'ArrowRight' ? 280 : -280; wrap(); paint(); }
    });
    build(false);
    carousel.dataset.lastWidth = String(carousel.clientWidth);
    if (!reduce) start();
    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          var next = measure();
          if (Math.abs(next - cycleWidth) > 1 || Math.abs(carousel.clientWidth - (carousel.dataset.lastWidth || 0)) > 1) {
            carousel.dataset.lastWidth = String(carousel.clientWidth);
            build(true);
          }
        }, 120);
      });
      resizeObserver.observe(carousel);
      resizeObserver.observe(originals[0]);
    } else window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(function () { build(true); }, 160); });
    document.addEventListener('visibilitychange', function () { last = 0; });
  }
  function boot() { document.querySelectorAll(selector).forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
