// Confident Creator Academy — small page behaviours. No frameworks, nothing tracked.
(function () {
  "use strict";

  // Mobile menu
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close" : "Menu";
      document.documentElement.classList.toggle("menu-open", open);
    };
    toggle.addEventListener("click", function () { setOpen(!nav.classList.contains("is-open")); });
    var closeBtn = nav.querySelector("[data-nav-close]");
    if (closeBtn) closeBtn.addEventListener("click", function () { setOpen(false); toggle.focus(); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); toggle.focus(); }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 820 && nav.classList.contains("is-open")) setOpen(false);
    });
  }

  // Dropdowns in the main menu. A mouse opens them on hover (CSS); taps, clicks and the keyboard use the button.
  var groups = Array.prototype.slice.call(document.querySelectorAll("[data-nav-group]"));
  var shutGroups = function (but) { groups.forEach(function (g) { if (g !== but) { g.classList.remove("is-open"); g.querySelector(".nav__more").setAttribute("aria-expanded", "false"); } }); };
  groups.forEach(function (g) {
    var b = g.querySelector(".nav__more");
    b.addEventListener("click", function (e) {
      e.stopPropagation(); var on = !g.classList.contains("is-open"); shutGroups(g);
      g.classList.toggle("is-open", on); b.setAttribute("aria-expanded", String(on));
    });
    g.addEventListener("keydown", function (e) { if (e.key === "Escape" && g.classList.contains("is-open")) { shutGroups(); b.focus(); } });
    g.addEventListener("focusout", function (e) { if (e.relatedTarget && !g.contains(e.relatedTarget)) shutGroups(); });
  });
  if (groups.length) document.addEventListener("click", function (e) { if (!e.target.closest("[data-nav-group]")) shutGroups(); });

  // "Edit this page" appears only in a browser that is signed in to the editor.
  try {
    if (localStorage.getItem("sveltia-cms.user")) {
      var fab = document.querySelector("[data-edit-link]");
      if (fab) fab.hidden = false;
    }
  } catch (e) { /* storage unavailable: no edit button */ }

  // Resource filters
  var filters = document.querySelector("[data-filters]");
  var list = document.querySelector("[data-filter-list]");
  if (filters && list) {
    filters.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-kind]");
      if (!b) return;
      var kind = b.getAttribute("data-kind");
      filters.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      list.querySelectorAll("li[data-kind]").forEach(function (li) {
        li.hidden = !!kind && li.getAttribute("data-kind") !== kind;
      });
    });
  }

  // Sessions that have finished since the site was last built drop off the list.
  var sessions = document.querySelector("[data-sessions]");
  if (sessions) {
    var now = Date.now(), left = 0;
    sessions.querySelectorAll("[data-starts]").forEach(function (row) {
      var t = Date.parse(row.getAttribute("data-starts"));
      var over = !isNaN(t) && t + 3 * 3600e3 < now;
      row.hidden = over;
      if (!over) left++;
    });
    if (!left) {
      sessions.hidden = true;
      var empty = document.querySelector("[data-sessions-empty]");
      if (empty) empty.hidden = false;
    }
  }
})();

// Light / dark toggle. The page starts in the visitor's system setting; a choice made here is remembered.
(function () {
  "use strict";
  var root = document.documentElement;
  var btn = document.querySelector("[data-theme-toggle]");
  function label() {
    if (!btn) return;
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    btn.setAttribute("aria-label", "Switch to " + next + " mode");
    btn.setAttribute("title", "Switch to " + next + " mode");
  }
  label();
  if (btn) {
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("cca-theme", next); } catch (e) { /* not remembered */ }
      label();
    });
  }

  // Back to top: appears once the visitor has scrolled down.
  var top = document.querySelector("[data-to-top]");
  if (top) {
    var onScroll = function () { top.classList.toggle("is-visible", window.scrollY > 600); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    top.addEventListener("click", function (e) {
      e.preventDefault();
      var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      var main = document.getElementById("main");
      if (main) { main.setAttribute("tabindex", "-1"); main.focus({ preventScroll: true }); }
    });
  }

  // Counts down to a real deadline from the programme's own details, then removes itself.
  document.querySelectorAll("[data-until]").forEach(function (box) {
    var end = Date.parse(box.getAttribute("data-until")), t = 0;
    function draw() {
      var left = Math.floor((end - Date.now()) / 1000), offer = box.closest("[data-offer]");
      if (!(left > 0)) { clearInterval(t); if (offer) offer.hidden = true; else box.hidden = true; return; }
      var clock = box.querySelector("[data-clock]"), parts = [[Math.floor(left / 86400), "days"], [Math.floor(left / 3600) % 24, "hours"], [Math.floor(left / 60) % 60, "min"], [left % 60, "sec"]];
      if (!clock.children.length) clock.innerHTML = parts.map(function (x) { return "<span><b><i></i></b>" + x[1] + "</span>"; }).join("");
      // Only a number that changed is replaced, so only that one flips.
      clock.querySelectorAll("b").forEach(function (b, i) { var v = ("0" + parts[i][0]).slice(-2); if (b.textContent !== v) b.innerHTML = "<i>" + v + "</i>"; });
    }
    draw(); t = setInterval(draw, 1000);
  });
})();
