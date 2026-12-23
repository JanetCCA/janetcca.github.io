// Confident Creator Academy: what we count, and nothing more.
// Sends page names, button names and step names to Google Analytics. Never names, emails, phone numbers,
// messages or form answers. The full list of events is in docs/search-and-measurement.md.
// Nothing is counted until the visitor accepts cookies (consent.js then announces "cca:measuring").
(function () {
  "use strict";
  var begun = false;
  if (typeof window.gtag === "function") begin(); else window.addEventListener("cca:measuring", begin);
  function begin() {
  if (begun) return;
  begun = true;
  var B = document.body, path = location.pathname;
  function send(name, data) { var o = {}, k; for (k in data) if (data[k]) o[k] = String(data[k]).slice(0, 100); window.gtag("event", name, o); }

  // Articles: which one was opened, and how far it was read.
  var slug = B.getAttribute("data-article");
  if (slug) {
    var art = { article_slug: slug, article_type: B.getAttribute("data-kind"), article_series: B.getAttribute("data-series"), article_focus: B.getAttribute("data-pillar"), article_category: B.getAttribute("data-category") };
    send("article_view", art);
    var prose = document.querySelector(".prose"), marks = [25, 50, 75, 100], wait = false;
    var measure = function () {
      wait = false;
      if (!prose || !marks.length) return;
      var r = prose.getBoundingClientRect(), seen = (window.innerHeight - r.top) / r.height * 100;
      while (marks.length && seen >= marks[0]) {
        var o = {}, k; for (k in art) o[k] = art[k];
        o.percent_read = marks.shift();
        send("article_progress", o);
      }
    };
    // Counting starts at the first scroll, so opening a short article is not counted as reading it.
    window.addEventListener("scroll", function () { if (!wait) { wait = true; requestAnimationFrame(measure); } }, { passive: true });
  }

  // Offers: a service or programme page was opened.
  var offer = path.match(/^\/(work|learn)\/([a-z0-9-]+)\/$/);
  if (offer) send("offer_view", { offer_id: offer[2], offer_type: offer[1] === "work" ? "service" : "learning" });

  function area(el) {
    if (el.closest(".site-head")) return "menu";
    if (el.closest(".site-foot")) return "footer";
    if (el.closest(".prose")) return "article_body";
    if (el.closest(".related, .series-more")) return "related";
    if (el.closest(".offers-block")) return "offer_box";
    if (el.closest(".page-top")) return "page_top";
    return "page";
  }

  // Clicks.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    var where = area(a), inside = u.host === location.host && /^https?:$/.test(u.protocol);
    var method = u.protocol === "mailto:" ? "email" : u.protocol === "tel:" ? "phone" : /(^|\.)(wa\.link|wa\.me|whatsapp\.com)$/.test(u.host) ? "whatsapp" : /(^|\.)calendly\.com$/.test(u.host) ? "booking" : "";
    if (method && !a.closest(".share")) send("contact_click", { contact_method: method, link_area: where });
    if (/^(expertise|masterclass)\.confidentcreatoracademy\.com$/.test(u.host)) send("registration_click", { offer_id: u.host.split(".")[0], link_area: where });
    if (a.classList.contains("btn")) send("cta_click", { cta_label: a.textContent.replace(/\S+@\S+/g, "email").replace(/\s+/g, " ").trim(), cta_target: inside ? u.pathname : method || u.host, link_area: where });
    var c = inside && u.pathname !== path && u.pathname.match(/^\/(blog|case-studies|resources|work|learn)\/[a-z0-9-]/);
    if (c) send("content_click", { content_group_name: c[1], content_path: u.pathname, link_area: where });
  });

  // Forms (Tally). We learn only that the form was started or sent, never what was written.
  var frame = document.querySelector(".tally-frame");
  if (frame) {
    var name = path === "/waitlist/" ? "waitlist" : "enquiry", started = false, sent = false;
    var topic = (new URLSearchParams(location.search).get(name === "waitlist" ? "offer" : "type") || "").replace(/[^a-z0-9-]/gi, "");
    var start = function () { if (!started) { started = true; send("enquiry_start", { form_name: name, form_topic: topic }); } };
    window.addEventListener("blur", function () { setTimeout(function () { if (document.activeElement === frame) start(); }, 0); });
    window.addEventListener("message", function (e) {
      if (e.origin !== "https://tally.so" || sent) return;
      var d = e.data; try { if (typeof d === "string") d = JSON.parse(d); } catch (x) { return; }
      if (!d || d.event !== "Tally.FormSubmitted") return;
      sent = true; start();
      send(name === "waitlist" ? "waitlist_signup" : "generate_lead", { form_name: name, form_topic: topic });
    });
  }
  }
})();
