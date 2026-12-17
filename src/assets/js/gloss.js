// Plain-language definitions. The first time a term appears on a page it gets a soft dotted
// underline. Tap it (or hover on a computer) and a small card explains it. Nothing is tracked.
(function () {
  "use strict";
  var TERMS = [
    ["ROAS", "ROAS (return on ad spend)", "For every KSh 1 spent on ads, how many shillings came back in sales. A 6.00x ROAS means KSh 6 came back for each KSh 1."],
    ["cost per lead", "Cost per lead", "What one enquiry or sign-up cost. Total ad spend divided by the number of leads."],
    ["leads", "Lead", "A person who has shown real interest, usually by enquiring, signing up or sharing their details."],
    ["impressions", "Impressions", "How many times a post or advert appeared on someone's screen. One person can count more than once."],
    ["reach", "Reach", "How many different people saw a post or advert at least once."],
    ["engagement", "Engagement", "Things people do with your content, such as liking, commenting, saving or sharing it."],
    ["retargeting", "Retargeting", "Showing your adverts again to people who already visited your page or showed interest, so they remember you."],
    ["pixel", "Tracking pixel", "A small piece of code on your website that tells the ad platform when someone takes an action, such as buying."],
    ["conversion", "Conversion", "When someone does what you hoped for, such as buying, booking or enquiring."],
    ["funnel", "Funnel", "The steps a stranger takes on the way to becoming a client: noticing you, trusting you, then buying."],
    ["positioning", "Positioning", "How clearly people understand what you do, who it is for, and why it matters to them."],
    ["authority", "Authority", "Being the person people trust first for your kind of expertise."],
    ["organic", "Organic", "Reach you earn without paying for adverts."],
    ["paid social", "Paid social", "Paying to show adverts on social media apps such as Facebook, Instagram and LinkedIn."],
    ["Meta", "Meta", "The company that owns Facebook, Instagram and WhatsApp. Its ad tools are used to run paid adverts on those apps."],
    ["SEO", "SEO (search engine optimisation)", "Making your website and content easy for Google and other search engines to find and understand."],
    ["algorithm", "Algorithm", "The rules a platform uses to decide which posts people see, and in what order."],
    ["analytics", "Analytics", "The numbers a platform gives you about what people saw, clicked and did."],
    ["personal brand", "Personal brand", "What people think of when they hear your name: what you are known for and how you come across."],
    ["discoverable", "Discoverable", "Easy for the right people to find you when they search or scroll."]
  ];
  var SKIP = "a, button, code, h1, h2, h3, h4, figcaption, aside, .gl, [data-no-gloss]";
  var roots = document.querySelectorAll(".prose > p, .prose > ul li, .prose > ol li");
  if (!roots.length) return;
  var used = {};
  function escRe(t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  roots.forEach(function (root) {
    if (root.closest(SKIP)) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      TERMS.forEach(function (t) {
        if (used[t[0]] || !node.parentNode || node.parentNode.closest(SKIP)) return;
        var m = new RegExp("(^|[^A-Za-z])(" + escRe(t[0]) + ")(?![A-Za-z])").exec(node.textContent);
        if (!m) return;
        var start = m.index + m[1].length;
        var after = node.splitText(start + m[2].length);
        var hit = node.splitText(start);
        used[t[0]] = true;
        var w = document.createElement("span");
        w.className = "gl";
        w.tabIndex = 0;
        w.setAttribute("role", "button");
        w.setAttribute("aria-label", hit.textContent + ": tap for a plain explanation");
        w.dataset.title = t[1];
        w.dataset.text = t[2];
        w.textContent = hit.textContent;
        hit.parentNode.replaceChild(w, hit);
        node = after;
      });
    });
  });
  if (!document.querySelector(".gl")) return;

  // One card for the whole page, placed next to the tapped word.
  var card = document.createElement("div");
  card.className = "gl-card";
  card.hidden = true;
  card.setAttribute("role", "tooltip");
  card.innerHTML = '<p class="gl-card__t"></p><p class="gl-card__d"></p>';
  document.body.appendChild(card);
  var current = null;

  function place(el) {
    var r = el.getBoundingClientRect();
    var vw = document.documentElement.clientWidth;
    var cw = Math.min(320, vw - 32);
    card.style.width = cw + "px";
    var left = Math.max(16, Math.min(vw - cw - 16, r.left + r.width / 2 - cw / 2));
    card.style.left = left + "px";
    var ch = card.offsetHeight;
    var below = r.bottom + 10;
    var top = (below + ch > window.innerHeight - 12 && r.top - ch - 10 > 12) ? r.top - ch - 10 : below;
    card.style.top = top + "px";
  }
  function show(el) {
    current = el;
    card.querySelector(".gl-card__t").textContent = el.dataset.title;
    card.querySelector(".gl-card__d").textContent = el.dataset.text;
    card.hidden = false;
    place(el);
    el.setAttribute("aria-expanded", "true");
  }
  function hide() {
    if (current) current.setAttribute("aria-expanded", "false");
    current = null;
    card.hidden = true;
  }
  document.addEventListener("click", function (e) {
    var g = e.target.closest && e.target.closest(".gl");
    if (g) { e.preventDefault(); if (current === g) hide(); else show(g); return; }
    if (!(e.target.closest && e.target.closest(".gl-card"))) hide();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") hide();
    if ((e.key === "Enter" || e.key === " ") && document.activeElement && document.activeElement.classList.contains("gl")) { e.preventDefault(); show(document.activeElement); }
  });
  if (window.matchMedia("(hover: hover)").matches) {
    document.addEventListener("mouseover", function (e) { var g = e.target.closest && e.target.closest(".gl"); if (g && g !== current) show(g); });
    document.addEventListener("mouseout", function (e) { var g = e.target.closest && e.target.closest(".gl"); if (g && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".gl"))) hide(); });
  }
  window.addEventListener("scroll", hide, { passive: true });
  window.addEventListener("resize", hide);
})();
