// Plain-language definitions. The first time a term appears on a page it gets a small
// asterisk: tap it (or hover, on a computer) to see what the word means. Nothing is tracked.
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
  var SKIP = "a, button, code, h1, h2, h3, h4, figcaption, .gl, [data-no-gloss]";
  var roots = document.querySelectorAll(".prose p, .prose li, .lead, .article__dek");
  if (!roots.length) return;
  var used = {};
  var idn = 0;

  function escRe(t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function makeGloss(label, title, text) {
    var wrap = document.createElement("span");
    wrap.className = "gl";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gl__btn";
    btn.setAttribute("aria-label", "What does " + title + " mean?");
    btn.setAttribute("aria-expanded", "false");
    btn.textContent = "*";
    var bubble = document.createElement("span");
    bubble.className = "gl__bubble";
    bubble.id = "gl-" + (++idn);
    bubble.setAttribute("role", "tooltip");
    bubble.innerHTML = "<strong></strong>";
    bubble.querySelector("strong").textContent = title;
    bubble.appendChild(document.createTextNode(text));
    btn.setAttribute("aria-describedby", bubble.id);
    wrap.appendChild(document.createTextNode(label));
    wrap.appendChild(btn);
    wrap.appendChild(bubble);
    return wrap;
  }

  roots.forEach(function (root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      if (!node.parentNode || (node.parentNode.closest && node.parentNode.closest(SKIP))) return;
      TERMS.forEach(function (t) {
        if (used[t[0]]) return;
        var re = new RegExp("(^|[^A-Za-z])(" + escRe(t[0]) + ")(?![A-Za-z])");
        var m = re.exec(node.textContent);
        if (!m) return;
        if (node.parentNode.closest && node.parentNode.closest(SKIP)) return;
        var start = m.index + m[1].length;
        var after = node.splitText(start + m[2].length);
        var hit = node.splitText(start);
        used[t[0]] = true;
        hit.parentNode.replaceChild(makeGloss(hit.textContent, t[1], t[2]), hit);
        node = after;
      });
    });
  });

  function closeAll(except) {
    document.querySelectorAll(".gl.is-open").forEach(function (g) {
      if (g === except) return;
      g.classList.remove("is-open");
      var b = g.querySelector(".gl__btn");
      if (b) b.setAttribute("aria-expanded", "false");
    });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".gl__btn");
    if (b) {
      e.preventDefault();
      var g = b.parentNode;
      var open = !g.classList.contains("is-open");
      closeAll(g);
      g.classList.toggle("is-open", open);
      b.setAttribute("aria-expanded", open ? "true" : "false");
      return;
    }
    if (!(e.target.closest && e.target.closest(".gl__bubble"))) closeAll(null);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(null); });
})();
