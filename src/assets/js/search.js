(function () {
  "use strict";
  var indexPromise;
  var overlay = document.querySelector("[data-search-overlay]");
  var opener = document.querySelector("[data-search-open]");
  var modalInput = document.querySelector("[data-search-input]");
  var suggestions = document.querySelector("[data-search-suggestions]");
  var matches = document.querySelector("[data-search-matches]");

  function loadIndex() {
    if (!indexPromise) indexPromise = fetch("/search-index.json", { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error("Search index unavailable"); return r.json(); });
    return indexPromise;
  }
  function normalise(s) { return String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim(); }
  function score(item, query) {
    var q = normalise(query), title = normalise(item.title), desc = normalise(item.description), text = normalise(item.text);
    if (!q) return 0;
    var tokens = q.split(" ").filter(Boolean), points = 0;
    if (title === q) points += 120; else if (title.indexOf(q) === 0) points += 90; else if (title.indexOf(q) > -1) points += 65;
    if (desc.indexOf(q) > -1) points += 28;
    if (text.indexOf(q) > -1) points += 18;
    tokens.forEach(function (t) { if (title.indexOf(t) > -1) points += 12; else if (desc.indexOf(t) > -1) points += 6; else if (text.indexOf(t) > -1) points += 2; });
    return points;
  }
  function find(query, list) { return list.map(function (item) { return { item: item, score: score(item, query) }; }).filter(function (x) { return x.score > 0; }).sort(function (a, b) { return b.score - a.score || a.item.title.localeCompare(b.item.title); }).slice(0, 8).map(function (x) { return x.item; }); }
  function esc(s) { return String(s || "").replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
  function track(query, noResults) {
    if (typeof window.gtag !== "function") return;
    var safe = String(query || "").slice(0, 100).replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]").replace(/(?:\+?\d[\d .()\-]{7,}\d)/g, "[phone]");
    window.gtag("event", "search", { search_term: safe, content_type: "cca_website" });
    if (noResults) window.gtag("event", "cca_search_no_results", { search_term: safe, content_type: "cca_website" });
  }
  function open() {
    if (!overlay) { window.location.href = "/search/"; return; }
    overlay.hidden = false; document.documentElement.classList.add("search-open");
    if (modalInput) { modalInput.value = ""; modalInput.focus(); }
    if (matches) matches.hidden = true; if (suggestions) suggestions.hidden = false;
    loadIndex().catch(function () {});
  }
  function close() { if (!overlay) return; overlay.hidden = true; document.documentElement.classList.remove("search-open"); if (opener) opener.focus(); }
  if (opener) opener.addEventListener("click", open);
  if (overlay) {
    overlay.querySelectorAll("[data-search-close]").forEach(function (b) { b.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !overlay.hidden) close(); });
    overlay.addEventListener("click", function (e) { var p = e.target.closest("[data-search-prompt]"); if (p && modalInput) { modalInput.value = p.getAttribute("data-search-prompt"); modalInput.form.requestSubmit(); } });
  }
  if (modalInput) {
    var timer;
    modalInput.addEventListener("input", function () {
      clearTimeout(timer); var q = modalInput.value.trim();
      if (!q) { if (matches) matches.hidden = true; if (suggestions) suggestions.hidden = false; return; }
      timer = setTimeout(function () { loadIndex().then(function (list) { var found = find(q, list).slice(0, 5); if (suggestions) suggestions.hidden = true; if (!matches) return; matches.hidden = false; matches.innerHTML = found.length ? '<p class="search-dialog__label">Suggested results</p>' + found.map(function (x) { return '<a class="search-suggestion" href="' + esc(x.url) + '"><span><small>' + esc(x.kind) + '</small><strong>' + esc(x.title) + '</strong></span><span aria-hidden="true">↗</span></a>'; }).join("") + '<a class="search-suggestion search-suggestion--all" href="/search/?q=' + encodeURIComponent(q) + '">See all results for “' + esc(q) + '” <span aria-hidden="true">→</span></a>' : '<a class="search-suggestion" href="/search/?q=' + encodeURIComponent(q) + '">Search for “' + esc(q) + '” <span aria-hidden="true">→</span></a>'; }).catch(function () {}); }, 120);
    });
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-search-result]");
    if (!a || typeof window.gtag !== "function") return;
    var q = String(a.getAttribute("data-search-query") || "").slice(0, 100).replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]").replace(/(?:\+?\d[\d .()\-]{7,}\d)/g, "[phone]");
    window.gtag("event", "select_content", { content_type: "cca_search_result", item_id: a.getAttribute("href"), search_term: q });
  });

  var pageInput = document.querySelector("[data-search-page-input]");
  var results = document.querySelector("[data-search-results]");
  var status = document.querySelector("[data-search-status]");
  var empty = document.querySelector("[data-search-empty]");
  var popular = document.querySelector("[data-search-popular]");
  if (pageInput && results) {
    var params = new URLSearchParams(window.location.search), initial = params.get("q") || "";
    pageInput.value = initial;
    function renderPage(query, list) {
      results.innerHTML = ""; if (empty) empty.hidden = true;
      if (!query) { if (status) status.textContent = "Search the CCA website to find articles, resources and programmes."; if (popular) popular.hidden = false; return; }
      var found = find(query, list); track(query, !found.length);
      if (popular) popular.hidden = true;
      if (status) status.textContent = found.length ? found.length + (found.length === 1 ? " result" : " results") + " for “" + query + "”" : "No exact matches for “" + query + "”";
      if (!found.length) { if (empty) { empty.hidden = false; var link = empty.querySelector("[data-search-suggest]"); if (link) link.href = "mailto:hello@confidentcreatoracademy.com?subject=" + encodeURIComponent("Suggest a CCA topic: " + query) + "&body=" + encodeURIComponent("I searched the CCA website for: " + query + "\n\nI'd like to see content about this topic."); } return; }
      results.innerHTML = found.map(function (x) { return '<li class="search-result"><p class="search-result__kind">' + esc(x.kind) + '</p><h2><a href="' + esc(x.url) + '">' + esc(x.title) + '</a></h2><p>' + esc(x.description || "Explore this CCA page.") + '</p><a class="search-result__link" href="' + esc(x.url) + '">Read more <span aria-hidden="true">→</span></a></li>'; }).join("");
    }
    if (initial && status) status.textContent = "Searching the CCA library…";
    loadIndex().then(function (list) { renderPage(initial, list); }).catch(function () { if (status) status.textContent = "Search is temporarily unavailable. Please try again shortly."; });
    pageInput.addEventListener("change", function () { if (pageInput.form) pageInput.form.requestSubmit(); });
  }
})();
