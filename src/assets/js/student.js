// CCA student dashboard (/dashboard/ and /account/).
// Everything shown comes from one database call, student_portal(), which returns only what this person may see.
(function () {
  "use strict";
  var API = "https://ooffjecrfouhrlttonft.supabase.co", KEY = "sb_publishable_K_32ngC-3_0HFFkRdzMVIA_qmb2w7wh";
  var app = document.getElementById("app");
  if (!app) return;
  if (!window.supabase) { app.innerHTML = '<p class="sd-wait">We could not open your dashboard. Please check your connection and refresh the page.</p>'; return; }
  var sb = window.supabase.createClient(API, KEY, { auth: { flowType: "implicit", persistSession: true, detectSessionInUrl: true } });
  var WA = "https://wa.me/254768550050", MAIL = "hello@confidentcreatoracademy.com", TZ = "Africa/Nairobi";
  var hashErr = /error_description=([^&]+)/.exec(location.hash), viewAs = new URLSearchParams(location.search).get("as");
  var D = null, me = null, shell = false, tab = {};

  // ── small helpers ──
  function h(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function url(u) { return /^(https:\/\/|\/(?!\/))/.test(u || "") ? h(u) : "#"; }
  function kes(n) { return "KES " + Number(n || 0).toLocaleString("en-KE"); }
  function when(d, o) { return new Intl.DateTimeFormat("en-GB", Object.assign({ timeZone: TZ }, o)).format(new Date(d)); }
  function dayOf(d) { return when(d, { day: "numeric", month: "short", year: "numeric" }); }
  function longDay(d) { return when(d, { weekday: "long", day: "numeric", month: "long" }); }
  function time(d) { return when(d, { hour: "numeric", minute: "2-digit", hour12: true }).replace(/\s?([ap])m/i, function (m, a) { return " " + a.toUpperCase() + "M"; }); }
  function key(d) { return when(d, { year: "numeric", month: "2-digit", day: "2-digit" }); }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
  function names(t) { var i = String(t || "").indexOf(":"); return i > 0 ? [t.slice(0, i).trim(), t.slice(i + 1).trim()] : [t || "Programme", ""]; }
  var P = {
    home: '<path d="M4 11.2 12 4.5l8 6.7V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>', prog: '<path d="M12 6.8C10.2 5.4 7.6 5 4 5v13c3.6 0 6.2.4 8 1.8 1.800-1.400 4.400-1.800 8-1.800V5c-3.600 0-6.200.4-8 1.800zM12 6.800v13"/>',
    live: '<rect x="3.500" y="6.500" width="11.500" height="11" rx="2.500"/><path d="m15 10.500 5.500-3v9l-5.500-3"/>', bell: '<path d="M6.500 16.500V11a5.500 5.500 0 0 1 11 0v5.500l1.500 1.500H5zM10 20.500h4"/>',
    cert: '<circle cx="12" cy="9.500" r="5.500"/><path d="m8.800 14.200-1.300 6.300 4.500-2.500 4.500 2.500-1.300-6.300"/>', set: '<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20c1-4 4-6 7.500-6s6.500 2 7.500 6"/>',
    help: '<circle cx="12" cy="12" r="8.500"/><path d="M9.600 9.600a2.500 2.500 0 1 1 3.600 2.200c-.8.400-1.200.9-1.200 1.900M12 16.700v.1"/>', more: '<path d="M5.500 12h.01M12 12h.01M18.500 12h.01" stroke-width="3.200"/>',
    out: '<path d="M14 4.500H6.500a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1H14M10.500 12H20m-3-3.500 3.500 3.500-3.500 3.500"/>', site: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5.500 5 11.500 0 17-5-5.500-5-11.500 0-17z"/>',
    client: '<rect x="4" y="7.500" width="16" height="11.500" rx="2"/><path d="M9 7.500V5h6v2.500M4 12.500h16"/>', moon: '<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4 7 7 0 0 0 20 14.500z"/>',
    replay: '<circle cx="12" cy="12" r="8.500"/><path d="m10 8.700 5.300 3.300-5.300 3.300z"/>', workbook: '<path d="M6 4h9.500L19 7.500V20H6zM9 11h7M9 14.500h7"/>', template: '<path d="M4.500 5h15v14h-15zM4.500 9.500h15M10 9.500V19"/>',
    bonus: '<path d="M4.500 10h15v9.500h-15zM3.500 7h17v3h-17zM12 7v12.500M12 7c-5-.5-5-4 -2.500-4C11 3 12 5 12 7c0-2 1-4 2.500-4C17 3 17 6.500 12 7z"/>', community: '<path d="M4 19.500 5.200 16A7.800 7.800 0 1 1 8 18.600z"/>', link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>'
  };
  function ico(n) { return '<svg class="sd-ico" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || P.link) + "</svg>"; }
  function logo() { return '<img class="on-light" src="' + h(app.dataset.logoLight) + '" alt="Confident Creator Academy" width="459" height="164"><img class="on-dark" src="' + h(app.dataset.logoDark) + '" alt="Confident Creator Academy" width="459" height="164">'; }
  function empty(t, p, btn) { return '<div class="sd-empty"><h3>' + t + "</h3><p>" + p + "</p>" + (btn || "") + "</div>"; }
  function call(body, token) {
    return fetch(API + "/functions/v1/student-auth", { method: "POST", headers: Object.assign({ "content-type": "application/json", apikey: KEY }, token ? { authorization: "Bearer " + token } : {}), body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (b) { if (!r.ok) throw new Error(b.error || "Something went wrong. Please try again."); return b; }); },
        function () { throw new Error("We could not connect. Please check your internet and try again."); });
  }
  function busy(b, t) { if (t) { b.dataset.t = b.textContent; b.textContent = t; b.disabled = true; } else { b.textContent = b.dataset.t || b.textContent; b.disabled = false; } }
  function note(box, t, bad) { box.innerHTML = t ? '<p class="sd-msg' + (bad ? " is-bad" : "") + '" role="' + (bad ? "alert" : "status") + '">' + h(t) + "</p>" : ""; }

  // ── sign in ──
  function door(msg, bad) {
    shell = false; D = null;
    app.innerHTML = '<div class="sd-door"><div class="sd-door__art"><a href="/"><img src="' + h(app.dataset.logoDark) + '" alt="Confident Creator Academy" width="459" height="164"></a><div><h1>Your CCA classroom.</h1><p>Your programmes, live sessions, replays, workbooks and certificates. One account, for everything you learn with us.</p></div><span></span></div>' +
      '<div class="sd-door__form"><div data-box></div></div></div>';
    stepEmail(); if (msg) note(app.querySelector("[data-note]"), msg, bad);
  }
  function stepEmail(val) {
    var b = app.querySelector("[data-box]");
    b.innerHTML = '<h2>Sign in</h2><p class="sd-mute">Use the email you paid with. New here? This creates your account too.</p><form class="sd-form"><div data-note></div><label>Email address<input type="email" name="email" required autocomplete="email" inputmode="email" value="' + h(val) + '"></label><button class="sd-btn" type="submit">Email me a code</button></form>' +
      '<p class="sd-or">or</p><button class="sd-btn sd-btn--line" type="button" data-google>Continue with Google</button><p class="sd-row"><button class="sd-link" type="button" data-pass>Use a password instead</button></p><p class="sd-mute sd-small">Trouble signing in? <a href="' + WA + "?text=" + encodeURIComponent("Hi Janet, I need help signing in to my CCA student dashboard.") + '" target="_blank" rel="noopener">WhatsApp us</a></p>';
    var f = b.querySelector("form"), n = b.querySelector("[data-note]");
    f.onsubmit = function (e) { e.preventDefault(); sendCode(f.email.value.trim().toLowerCase(), f.querySelector("button"), n); };
    b.querySelector("[data-google]").onclick = function () { sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + "/account/" } }).then(function (r) { if (r.error) note(n, "Google sign-in did not open. Please use an email code.", true); }); };
    b.querySelector("[data-pass]").onclick = function () { stepPassword(f.email.value); };
  }
  function sendCode(email, btn, n) {
    if (!email) return;
    busy(btn, "Sending…"); note(n, "");
    call({ action: "sign-in", email: email }).then(function (r) {
      if (!r.fallback) { stepCode(email); return; }
      return sb.auth.signInWithOtp({ email: email, options: { emailRedirectTo: location.origin + "/account/" } }).then(function (x) {
        if (x.error) throw new Error("We could not send your sign-in email. Please continue with Google, or WhatsApp us.");
        app.querySelector("[data-box]").innerHTML = '<h2>Check your inbox</h2><p>We sent a sign-in link to <b>' + h(email) + "</b>. Open it on this device. Check spam if it does not arrive.</p>";
      });
    }).catch(function (e) { busy(btn); note(n, e.message, true); });
  }
  function stepCode(email) {
    var b = app.querySelector("[data-box]");
    b.innerHTML = '<h2>Enter your code</h2><p>We sent a code to <b>' + h(email) + '</b>. Check spam if it does not arrive.</p><form class="sd-form"><div data-note></div><label>Code from the email<input class="is-code" name="code" required inputmode="numeric" autocomplete="one-time-code" maxlength="10"></label><button class="sd-btn" type="submit">Open my dashboard</button></form><p class="sd-row"><button class="sd-link" type="button" data-again>Send a new code</button><button class="sd-link" type="button" data-back>Use another email</button></p>';
    var f = b.querySelector("form"), n = b.querySelector("[data-note]"), btn = f.querySelector("button"); f.code.focus();
    f.onsubmit = function (e) { e.preventDefault(); busy(btn, "Checking…"); sb.auth.verifyOtp({ email: email, token: f.code.value.replace(/\D/g, ""), type: "email" }).then(function (r) { if (r.error) { busy(btn); note(n, "That code did not work. Please check it, or ask for a new one.", true); f.code.select(); } }); };
    b.querySelector("[data-again]").onclick = function (e) { sendCode(email, e.target, n); };
    b.querySelector("[data-back]").onclick = function () { stepEmail(email); };
  }
  function stepPassword(val) {
    var b = app.querySelector("[data-box]");
    b.innerHTML = '<h2>Use your password</h2><p class="sd-mute">Only if you already set one in Settings. Forgotten it? An email code always works.</p><form class="sd-form"><div data-note></div><label>Email address<input type="email" name="email" required autocomplete="username" value="' + h(val) + '"></label><label>Password<input type="password" name="pw" required autocomplete="current-password"></label><button class="sd-btn" type="submit">Sign in</button></form><p class="sd-row"><button class="sd-link" type="button" data-back>Email me a code instead</button></p>';
    var f = b.querySelector("form"), btn = f.querySelector("button");
    f.onsubmit = function (e) { e.preventDefault(); busy(btn, "Signing in…"); sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.pw.value }).then(function (r) { if (r.error) { busy(btn); note(b.querySelector("[data-note]"), "That email and password do not match. You can use an email code instead.", true); } }); };
    b.querySelector("[data-back]").onclick = function () { stepEmail(f.email.value); };
  }

  // ── what the pages need to know ──
  function now() { return Date.now(); }
  function sessions() {
    var out = []; D.programmes.forEach(function (p) { p.sessions.forEach(function (s) { out.push(Object.assign({ p: p }, s)); }); });
    return out.sort(function (a, b) { return new Date(a.starts_at) - new Date(b.starts_at); });
  }
  function state(s) { var t = now(); return s.status === "cancelled" ? "cancelled" : t > +new Date(s.ends_at) ? "past" : t >= +new Date(s.starts_at) - 15 * 60000 ? "live" : "next"; }
  function upcoming() { return sessions().filter(function (s) { var x = state(s); return x === "live" || x === "next"; }); }
  function seen() { try { return +localStorage.getItem("cca-seen") || 0; } catch (e) { return 0; } }
  function unread() { return D.announcements.filter(function (a) { return +new Date(a.published_at) > seen(); }).length; }
  function first() { return ((D.student.full_name || "").trim().split(/\s+/)[0]) || ""; }
  function wa(t) { return WA + "?text=" + encodeURIComponent("Hi Janet, I need help with my CCA dashboard.\nName: " + (D.student.full_name || "") + "\nEmail: " + ((D.emails[0] || {}).email || "") + "\n\n" + (t || "My question: ")); }

  // ── frame ──
  var NAV = [["", "Home", "home"], ["programmes", "My programmes", "prog"], ["sessions", "Live sessions", "live"], ["announcements", "Announcements", "bell"], ["certificates", "Certificates", "cert"]];
  var NAV2 = [["settings", "Settings", "set"], ["help", "Help", "help"]];
  function item(n) { return '<a href="#/' + n[0] + '" data-nav="' + n[0] + '">' + ico(n[2]) + "<span>" + n[1] + "</span>" + (n[0] === "announcements" ? '<span class="sd-count" data-unread hidden></span>' : "") + "</a>"; }
  function extra() { return (D.client_records.length ? item(["client", "Client record", "client"]) : "") + NAV2.map(item).join("") + '<a href="/">' + ico("site") + "<span>CCA website</span></a>" + '<button type="button" data-mode>' + ico("moon") + "<span>Light or dark</span></button>" + '<button type="button" data-out>' + ico("out") + "<span>Sign out</span></button>"; }
  function frame() {
    app.innerHTML = '<aside class="sd-side"><a class="sd-logo" href="#/">' + logo() + '</a><nav class="sd-nav" aria-label="Student">' + NAV.map(item).join("") + '<div class="sd-sep"></div>' + extra() + '</nav><p class="sd-who"><b data-who></b><span data-mail></span></p></aside>' +
      '<header class="sd-top"><a class="sd-logo" href="#/">' + logo() + '</a><a class="sd-iconbtn" href="#/announcements" aria-label="Announcements">' + ico("bell") + '<span class="sd-count" data-unread hidden></span></a><a class="sd-iconbtn" href="#/settings" aria-label="Settings">' + ico("set") + "</a></header>" +
      '<main class="sd-main"><div class="sd-view" tabindex="-1"></div></main>' +
      '<nav class="sd-bottom" aria-label="Student">' + [["", "Home", "home"], ["programmes", "Programmes", "prog"], ["sessions", "Sessions", "live"], ["certificates", "Certificates", "cert"]].map(item).join("") + '<button type="button" data-more>' + ico("more") + "<span>More</span></button></nav>";
    shell = true;
  }
  function sheet() {
    var s = document.createElement("div"); s.className = "sd-sheet"; s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true"); s.setAttribute("aria-label", "More");
    s.innerHTML = '<div><header><h2>More</h2><button class="sd-link" type="button" data-shut>Close</button></header><nav class="sd-nav">' + item(NAV[3]) + extra() + "</nav></div>";
    app.appendChild(s); marks(); s.querySelector("[data-shut]").focus();
    function shut() { s.remove(); document.removeEventListener("keydown", esc); } function esc(e) { if (e.key === "Escape") shut(); }
    document.addEventListener("keydown", esc);
    s.onclick = function (e) { if (e.target === s || e.target.closest("[data-shut],a,button")) shut(); };
  }
  function marks() {
    var r = route()[0], n = unread();
    app.querySelectorAll("[data-nav]").forEach(function (a) { if (a.dataset.nav === r) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    app.querySelectorAll("[data-unread]").forEach(function (b) { b.textContent = n; b.hidden = !n; });
    var w = app.querySelector("[data-who]"); if (w) { w.textContent = D.student.full_name || "Student"; app.querySelector("[data-mail]").textContent = D.preview ? "Preview" : me; }
  }

  // ── pieces ──
  function sessionCard(s, showProg) {
    var st = state(s), go = "";
    if (st === "live" || st === "next") go = s.meet_url ? '<a class="sd-btn' + (st === "live" ? "" : " sd-btn--line") + '" href="' + url(s.meet_url) + '" target="_blank" rel="noopener">' + (st === "live" ? "Join now" : "Google Meet link") + "</a>" : '<span class="sd-mute sd-small">Joining link coming soon</span>';
    if (st === "past") go = s.replay_url ? '<a class="sd-btn sd-btn--line" href="' + url(s.replay_url) + '" target="_blank" rel="noopener">Watch replay</a>' : '<span class="sd-mute sd-small">Replay coming soon</span>';
    return '<article class="sd-card sd-ses"><div class="sd-date">' + when(s.starts_at, { weekday: "short" }) + "<b>" + when(s.starts_at, { day: "numeric" }) + "</b>" + when(s.starts_at, { month: "short" }) + "</div><div>" +
      (st === "live" ? '<span class="sd-tag is-good">Happening now</span>' : st === "cancelled" ? '<span class="sd-tag is-warn">Cancelled</span>' : key(s.starts_at) === key(now()) && st === "next" ? '<span class="sd-tag is-good">Today</span>' : "") +
      "<h3>" + h(s.title) + '</h3><p class="sd-mute">' + time(s.starts_at) + " to " + time(s.ends_at) + " EAT" + (showProg ? " · " + h(names(s.p.title)[0]) : "") + "</p>" + (s.description ? '<p class="sd-mute sd-small">' + h(s.description) + "</p>" : "") + '</div><div class="sd-ses__go">' + go + "</div></article>";
  }
  var RES = { replay: "Watch", workbook: "Open workbook", template: "Open template", bonus: "Open bonuses", community: "Join on WhatsApp", link: "Open" };
  function resCard(r) { return '<article class="sd-card sd-res">' + ico(r.kind) + "<div><h3>" + h(r.title) + "</h3>" + (r.description ? '<p class="sd-mute sd-small">' + h(r.description) + "</p>" : "") + "</div>" + (r.file_path ? '<button class="sd-btn sd-btn--line" type="button" data-file="' + h(r.file_path) + '">Download</button>' : '<a class="sd-btn sd-btn--line" href="' + url(r.url) + '" target="_blank" rel="noopener">' + (RES[r.kind] || "Open") + "</a>") + "</article>"; }
  function player(u) {
    var m; try { var x = new URL(u), host = x.hostname.replace(/^(www|m)\./, ""); var list = x.searchParams.get("list"), v = x.searchParams.get("v") || (host === "youtu.be" ? x.pathname.slice(1) : (/^\/(?:live|embed)\/([\w-]+)/.exec(x.pathname) || [])[1]);
      if (host !== "youtube.com" && host !== "youtu.be") return ""; if (v && /^[\w-]+$/.test(v)) m = v + (list ? "?list=" + encodeURIComponent(list) : ""); else if (list) m = "videoseries?list=" + encodeURIComponent(list); } catch (e) { return ""; }
    return m ? '<div class="sd-video"><iframe src="https://www.youtube-nocookie.com/embed/' + m + '" title="Recording" loading="lazy" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>' : "";
  }
  function annCard(a, isNew) { return '<article class="sd-card sd-ann' + (isNew ? " is-new" : "") + '"><span class="sd-tag">' + h(a.programme ? names(a.programme)[0] : "From CCA") + "</span> " + (isNew ? '<span class="sd-tag is-good">New</span> ' : "") + (a.pinned ? '<span class="sd-tag is-warn">Important</span> ' : "") + '<span class="sd-mute sd-small">' + dayOf(a.published_at) + "</span><h3>" + h(a.title) + '</h3><p class="sd-body">' + h(a.body) + "</p>" + (a.link ? '<p class="sd-row"><a class="sd-btn sd-btn--line" href="' + url(a.link) + '"' + (/^\//.test(a.link) ? "" : ' target="_blank" rel="noopener"') + ">" + h(a.link_label || "Open") + "</a></p>" : "") + "</article>"; }
  function balance(p) {
    if (!(p.balance > 0)) return "";
    var pct = p.total_fee ? Math.min(100, Math.round(p.amount_paid / p.total_fee * 100)) : 0;
    return '<div class="sd-card"><h3>Your payment plan</h3><div class="sd-meter" role="img" aria-label="' + pct + ' percent paid"><span style="width:' + pct + '%"></span></div><p>' + kes(p.amount_paid) + " paid of " + kes(p.total_fee) + ". <b>" + kes(p.balance) + " left" + (p.balance_due_at ? ", due " + longDay(p.balance_due_at) + ", " + time(p.balance_due_at) + " EAT" : "") + '.</b></p><p class="sd-row"><a class="sd-btn" target="_blank" rel="noopener" href="' + (p.balance_url ? url(p.balance_url) : wa("I would like to pay my balance for " + names(p.title)[0] + ".")) + '">' + (p.balance_url ? "Pay my balance" : "Ask how to pay") + "</a></p></div>";
  }
  function progCard(p) {
    var n = names(p.title), d = p.starts_on ? when(p.starts_on, { day: "numeric", month: "short" }) + (p.ends_on ? " to " + dayOf(p.ends_on) : "") : p.status === "recordings" ? "Recorded, watch any time" : "";
    var tag = !p.open ? '<span class="sd-tag is-warn">Payment not confirmed yet</span>' : p.balance > 0 ? '<span class="sd-tag is-warn">' + kes(p.balance) + " left to pay</span>" : { upcoming: '<span class="sd-tag">Starting soon</span>', live: '<span class="sd-tag is-good">In progress</span>', completed: '<span class="sd-tag">Completed</span>', recordings: '<span class="sd-tag is-good">Ready to watch</span>' }[p.status] || "";
    return '<article class="sd-card sd-prog"><div class="sd-cover"><div><b>' + h(n[0]) + "</b><small>" + h(d) + '</small></div><img src="' + h(app.dataset.logoDark) + '" alt="" loading="lazy"></div><div class="sd-prog__in">' + tag + (n[1] ? "<h3>" + h(n[1]) + "</h3>" : "") + '<p class="sd-mute">' + h(p.summary || "") + "</p>" +
      (p.open ? '<a class="sd-btn" href="#/programmes/' + h(p.slug) + '">Open programme</a>' : '<a class="sd-btn sd-btn--line" target="_blank" rel="noopener" href="' + wa("I registered for " + n[0] + " and would like to check my payment.") + '">Check my payment</a>') + "</div></article>";
  }

  // ── pages ──
  var pages = {
    "": function () {
      var up = upcoming(), hr = +when(now(), { hour: "numeric", hour12: false }) % 24, hi = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening", open = D.programmes.filter(function (p) { return p.open; }), owe = open.filter(function (p) { return p.balance > 0; })[0], n = "", s = up[0];
      var today = s && (state(s) === "live" || key(s.starts_at) === key(now()));
      var rec = open.map(function (p) { return { p: p, r: p.resources.filter(function (r) { return r.kind === "replay"; })[0] }; }).filter(function (x) { return x.r; })[0];
      function card(k, t, d, b) { return '<section class="sd-card sd-next"><p>' + k + "</p><h2>" + t + "</h2><p>" + d + '</p><div class="sd-row">' + b + "</div></section>"; }
      function open1(p, l) { return '<a class="sd-btn" href="#/programmes/' + h(p.slug) + '">' + l + "</a>"; }
      if (today) n = card(state(s) === "live" ? "Happening now" : "Today", h(s.title), time(s.starts_at) + " to " + time(s.ends_at) + " EAT", (s.meet_url ? '<a class="sd-btn" target="_blank" rel="noopener" href="' + url(s.meet_url) + '">Join on Google Meet</a>' : "<p>Your joining link will appear here.</p>") + '<a class="sd-btn sd-btn--line" href="#/programmes/' + h(s.p.slug) + '">Open programme</a>');
      else if (s) n = card("Your next session", h(s.title), longDay(s.starts_at) + ", " + time(s.starts_at) + " EAT", open1(s.p, "Open programme") + '<a class="sd-btn sd-btn--line" href="#/sessions">See all sessions</a>');
      else if (rec) n = card("Ready when you are", h(rec.r.title), h(rec.r.description || "Pick up where you left off."), open1(rec.p, "Start watching"));
      else if (open[0]) n = card("Your programme", h(names(open[0].title)[0]), h(open[0].summary || ""), open1(open[0], "Open programme"));
      return title((hi + (first() ? ", " + h(first()) : "")) + ".", open.length ? "Here is what is happening in your CCA account." : "Welcome to CCA.") +
        '<div class="sd-facts"><a href="#/programmes"><b>' + open.length + "</b>" + (open.length === 1 ? "Programme" : "Programmes") + '</a><a href="#/sessions"><b>' + up.length + "</b>Upcoming " + (up.length === 1 ? "session" : "sessions") + '</a><a href="#/certificates"><b>' + D.certificates.length + "</b>" + (D.certificates.length === 1 ? "Certificate" : "Certificates") + "</a></div>" +
        '<div class="sd-stack">' + n + (owe ? balance(owe) : "") + "</div>" +
        (D.programmes.length ? '<section class="sd-section"><div class="sd-head"><h2>My programmes</h2>' + (D.programmes.length > 2 ? '<a href="#/programmes">See all</a>' : "") + '</div><div class="sd-progs">' + D.programmes.slice(0, 2).map(progCard).join("") + "</div></section>" : none()) +
        '<section class="sd-section"><div class="sd-head"><h2>Latest announcements</h2>' + (D.announcements.length > 2 ? '<a href="#/announcements">See all</a>' : "") + '</div><div class="sd-stack">' + (D.announcements.length ? D.announcements.slice(0, 2).map(function (a) { return annCard(a, +new Date(a.published_at) > seen()); }).join("") : '<p class="sd-mute">Nothing new right now. Updates about your programmes will appear here.</p>') + "</div></section>";
    },
    programmes: function (slug) {
      if (!slug) return title("My programmes", "Everything you have joined with CCA, in one place.") + (D.programmes.length ? '<div class="sd-progs">' + D.programmes.map(progCard).join("") + "</div>" : none());
      var p = D.programmes.filter(function (x) { return x.slug === slug && x.open; })[0];
      if (!p) return title("Programme not found", "It may belong to another email address.") + none();
      var n = names(p.title), t = tab[slug] || "overview", R = p.resources, rep = R.filter(function (r) { return r.kind === "replay"; }), com = R.filter(function (r) { return r.kind === "community"; }), dl = R.filter(function (r) { return r.kind !== "replay" && r.kind !== "community"; });
      var S = p.sessions.map(function (s) { return Object.assign({ p: p }, s); }), nxt = S.filter(function (s) { var x = state(s); return x === "live" || x === "next"; }), body = "";
      var tabs = [["overview", "Overview"]].concat(S.length ? [["sessions", "Sessions"]] : [], [["replays", "Replays"], ["resources", "Resources"], ["community", "Community"]]);
      if (t === "sessions") body = S.map(function (s) { return sessionCard(s); }).join("");
      else if (t === "replays") { var past = S.filter(function (s) { return s.replay_url; }); body = rep.map(function (r) { return player(r.url) + resCard(r); }).join("") + past.map(function (s) { return player(s.replay_url) + sessionCard(s); }).join("") || empty("No replays yet", "Each replay appears here after its live session."); }
      else if (t === "resources") body = dl.map(resCard).join("") || empty("No resources yet", "Your workbook and templates will appear here.");
      else if (t === "community") body = com.map(resCard).join("") || empty("Community link coming soon", "Your WhatsApp invitation will appear here.");
      else body = balance(p) + (nxt[0] ? "<h2>Next session</h2>" + sessionCard(nxt[0]) : "") + (!nxt[0] && rep[0] ? player(rep[0].url) + resCard(rep[0]) : "") + '<div class="sd-card"><h3>What is inside</h3><ul class="sd-list sd-list--go">' +
        (S.length ? li(plural(S.length, "live session"), "sessions", "See all") : "") + li(rep.length || S.some(function (s) { return s.replay_url; }) ? "Replays ready to watch" : "Replays appear after each session", "replays", "Open") + li(dl.length ? plural(dl.length, "resource") : "Workbook and templates coming soon", "resources", "Open") + li(com.length ? "WhatsApp community" : "Community link coming soon", "community", "Open") + "</ul></div>" +
        D.announcements.filter(function (a) { return a.programme_slug === slug; }).slice(0, 2).map(function (a) { return annCard(a); }).join("");
      function li(a, b, c) { return "<li><span>" + a + '</span><button class="sd-link" type="button" data-tab="' + b + '" aria-label="' + c + ": " + b + '">' + c + "</button></li>"; }
      return '<p><a href="#/programmes">All programmes</a></p>' + title(h(n[0]), h(n[1] || p.summary || "")) + '<div class="sd-tabs" role="tablist">' + tabs.map(function (x) { return '<button type="button" role="tab" data-tab="' + x[0] + '" aria-selected="' + (x[0] === t) + '">' + x[1] + "</button>"; }).join("") + '</div><div class="sd-stack">' + body + "</div>";
    },
    sessions: function () {
      var up = upcoming(), past = sessions().filter(function (s) { return state(s) === "past"; }).reverse(), off = sessions().filter(function (s) { return state(s) === "cancelled" && +new Date(s.ends_at) > now(); });
      return title("Live sessions", "All times are East Africa Time.") + '<div class="sd-stack">' + (up.length || off.length ? off.concat(up).sort(function (a, b) { return new Date(a.starts_at) - new Date(b.starts_at); }).map(function (s) { return sessionCard(s, true); }).join("") : empty("No live sessions coming up", "When you join a live programme, its dates and joining links appear here.")) + "</div>" +
        (past.length ? '<section class="sd-section"><h2>Past sessions</h2><div class="sd-stack">' + past.map(function (s) { return sessionCard(s, true); }).join("") + "</div></section>" : "");
    },
    announcements: function () {
      var old = seen(), out = title("Announcements", "News from CCA and updates about your programmes.") + '<div class="sd-stack">' + (D.announcements.length ? D.announcements.map(function (a) { return annCard(a, +new Date(a.published_at) > old); }).join("") : empty("Nothing here yet", "Schedule changes, new resources and CCA news will appear here.")) + "</div>";
      if (!D.preview) try { localStorage.setItem("cca-seen", String(now())); } catch (e) { /* private mode */ }
      return out;
    },
    certificates: function () {
      return title("Certificates", "View, download or share your certificates.") + '<div class="sd-stack">' + (D.certificates.length ? D.certificates.map(function (c) {
        var q = encodeURIComponent(c.code);
        return '<article class="sd-card sd-cert">' + ico("cert") + "<div><h3>" + h(c.programme || "CCA certificate") + '</h3><p class="sd-mute">Awarded to ' + h(c.full_name) + " on " + dayOf(c.issued_on) + '</p><p class="sd-mute sd-small">Certificate no. ' + h(c.code) + ' · <a href="/verify/?code=' + q + '" target="_blank">Check it is genuine</a></p></div><div class="sd-ses__go"><a class="sd-btn" href="/certificate/?code=' + q + '" target="_blank">View and download</a></div></article>';
      }).join("") : empty("No certificates yet", "When you complete a programme and your certificate is issued, it appears here.")) + "</div>";
    },
    settings: function () {
      var s = D.student;
      return title("Settings", "Your details, your sign-in emails and your purchases.") + '<div class="sd-stack">' +
        '<section class="sd-card"><h2>Your details</h2><form class="sd-form" data-form="details"><div data-note></div><label>Full name<input name="name" required minlength="2" maxlength="120" autocomplete="name" value="' + h(s.full_name) + '"></label><label>Phone or WhatsApp number<input name="phone" maxlength="40" autocomplete="tel" inputmode="tel" value="' + h(s.phone) + '"></label><p class="sd-mute sd-small">This changes your account only. Certificates already issued, and the details you gave when you paid, stay the same.</p><div><button class="sd-btn" type="submit">Save my details</button></div></form></section>' +
        '<section class="sd-card"><h2>Sign-in emails</h2><p class="sd-mute">Any of these opens this same account.</p><ul class="sd-list">' + D.emails.map(function (e) { return "<li><span>" + h(e.email) + "</span>" + (e.current ? '<span class="sd-tag is-good">Signed in</span>' : e.confirmed ? '<span class="sd-tag">Confirmed</span>' : '<span class="sd-tag">From your purchase</span>') + "</li>"; }).join("") + '</ul><div class="sd-section" data-link style="margin-top:18px">' + linkBox() + "</div></section>" +
        '<section class="sd-card"><h2>Your purchases</h2>' + (D.purchases.length ? D.purchases.map(function (x) { return '<div style="padding:14px 0;border-top:1px solid var(--line);margin-top:14px"><h3>' + h(names(x.programme)[0]) + '</h3><dl class="sd-dl"><dt>Status</dt><dd>' + ({ paid: "Paid in full", partial: "Part paid", pending: "Payment not confirmed yet", refunded: "Refunded" }[x.status] || h(x.status)) + "</dd><dt>Amount paid</dt><dd>" + kes(x.amount_paid) + (x.total_fee ? " of " + kes(x.total_fee) : "") + "</dd><dt>Date</dt><dd>" + dayOf(x.date) + "</dd>" + (x.reference ? "<dt>Reference</dt><dd>" + h(x.reference) + "</dd>" : "") + "<dt>Name at checkout</dt><dd>" + h(x.name || "Not given") + "</dd><dt>Email at checkout</dt><dd>" + h(x.email) + "</dd><dt>Phone at checkout</dt><dd>" + h(x.phone || "Not given") + "</dd></dl></div>"; }).join("") : '<p class="sd-mute" style="margin-top:8px">No purchases on this account yet. Paid with a different email? Add it above.</p>') + "</section>" +
        (D.preview ? "" : '<section class="sd-card"><h2>Password (optional)</h2><p class="sd-mute">An email code always works. Set a password only if you prefer one.</p><form class="sd-form" data-form="password" style="margin-top:14px"><div data-note></div><input type="email" autocomplete="username" value="' + h(me) + '" hidden><label>New password<input type="password" name="pw" required minlength="10" autocomplete="new-password"><small>At least 10 characters.</small></label><div><button class="sd-btn sd-btn--line" type="submit">Save password</button></div></form></section>') +
        '<section class="sd-card"><h2>Your account</h2><p>To get a copy of your information, or to close your account, email <a href="mailto:' + MAIL + '?subject=My%20CCA%20account">' + MAIL + '</a>. You can also read our <a href="/privacy/">privacy policy</a>.</p><p class="sd-row"><button class="sd-btn sd-btn--line" type="button" data-out>Sign out</button></p></section></div>';
    },
    help: function () {
      function q(a, b) { return '<details class="sd-card"><summary>' + a + "</summary><p>" + b + "</p></details>"; }
      return title("Help", "Quick answers, and a direct line to us.") + '<section class="sd-card"><ol class="sd-steps"><li><h3>Open your programme</h3><p class="sd-mute">Go to My programmes and tap the one you want.</p></li><li><h3>Join live</h3><p class="sd-mute">Your Google Meet link is under Live sessions.</p></li><li><h3>Catch up</h3><p class="sd-mute">Replays and workbooks are inside each programme.</p></li><li><h3>Get your certificate</h3><p class="sd-mute">Once issued, find it under Certificates.</p></li></ol></section>' +
        '<section class="sd-section"><h2>Common questions</h2><div class="sd-stack">' + q("I paid, but I can't see my programme", 'You may have signed in with a different email. Open <a href="#/settings">Settings</a>, choose "I paid with a different email", and enter the one you used. If you paid by manual M-Pesa, your programme opens once we confirm the payment.') + q("How do I join a live session?", 'Open <a href="#/sessions">Live sessions</a> and tap the Google Meet link. On the day, a Join button also shows on your Home page.') + q("I missed a session", "Open your programme and tap Replays. Each replay appears after its live session.") + q("How do I sign in next time?", "Enter your email, then the code we send you. You don't need a password.") + q("Can someone check my certificate?", 'Yes. Anyone can enter its number at <a href="/verify/" target="_blank">our certificate checker</a>.') + "</div></section>" +
        '<section class="sd-section"><div class="sd-card sd-next"><p>Still stuck?</p><h2>Talk to us on WhatsApp</h2><p>Your name and email are added so we can find your account. Please never send a password or sign-in code.</p><div class="sd-row"><a class="sd-btn" target="_blank" rel="noopener" href="' + wa() + '">Open WhatsApp</a><a class="sd-btn sd-btn--line" href="mailto:' + MAIL + '">Email us</a></div></div></section>';
    },
    client: function () {
      return title("Client record", "Your project record with CCA.") + '<div class="sd-stack">' + D.client_records.map(function (c) { return '<section class="sd-card"><h2>' + h(c.name) + "</h2>" + (c.started_on ? '<p class="sd-mute">Working together since ' + dayOf(c.started_on) + "</p>" : "") + (c.touchpoints.length ? '<ol class="sd-timeline">' + c.touchpoints.map(function (t) { return '<li><span class="sd-mute sd-small">' + dayOf(t.happened_on) + " · " + h(t.kind) + "</span><h3>" + h(t.title) + "</h3>" + (t.details ? "<p>" + h(t.details) + "</p>" : "") + (t.link ? '<a href="' + url(t.link) + '" target="_blank" rel="noopener">Open</a>' : "") + "</li>"; }).join("") + "</ol>" : '<p class="sd-mute">Your project updates will appear here.</p>') + "</section>"; }).join("") + "</div>";
    }
  };
  function title(t, p) { return '<div class="sd-title"><h1>' + t + "</h1>" + (p ? "<p>" + p + "</p>" : "") + "</div>"; }
  function none() { return '<section class="sd-section" style="margin-top:16px">' + empty("No programmes on this account yet", 'Paid with a different email? Add it in Settings and your programme appears here.', '<div class="sd-row" style="justify-content:center"><a class="sd-btn" href="#/settings">I paid with a different email</a><a class="sd-btn sd-btn--line" href="/learn/">See what you can join</a></div>') + "</section>"; }
  function linkBox() { return D.preview ? '<p class="sd-mute">The student can add another email here.</p>' : '<h3>I paid with a different email</h3><p class="sd-mute">Enter that email. We send a code there to make sure it is yours, then its purchases join this account.</p><form class="sd-form" data-form="link" style="margin-top:12px"><div data-note></div><label>The other email<input type="email" name="email" required autocomplete="off" inputmode="email"></label><div><button class="sd-btn" type="submit">Send the code</button></div></form><p class="sd-mute sd-small" style="margin-top:10px">Can\'t open that inbox any more? <a target="_blank" rel="noopener" href="' + wa("I paid with an email I can no longer open. My payment reference is: ") + '">Send us your payment reference</a> and we will check it by hand.</p>'; }

  function route() { var m = location.hash.replace(/^#\/?/, "").split("/"); return pages[m[0]] ? [m[0], decodeURIComponent(m[1] || "")] : ["", ""]; }
  function show(focus) {
    if (!D) return; if (!shell) frame();
    var r = route(), v = app.querySelector(".sd-view");
    v.innerHTML = (D.preview ? '<p class="sd-preview">Studio preview: this is what ' + h(D.student.full_name || "this student") + ' sees. <a href="/studio/">Back to Studio</a></p>' : "") + pages[r[0]](r[1]);
    marks(); if (focus) { window.scrollTo(0, 0); v.focus({ preventScroll: true }); }
  }
  function token() { return sb.auth.getSession().then(function (r) { return r.data.session && r.data.session.access_token; }); }
  function load() {
    return sb.rpc("student_portal", viewAs ? { p_view_as: viewAs } : {}).then(function (r) {
      if (r.error) throw r.error; D = r.data; return D;
    });
  }

  // ── actions ──
  app.addEventListener("click", function (e) {
    var t = e.target;
    if (t.closest("[data-out]")) { sb.auth.signOut({ scope: "local" }).then(function () { location.href = "/dashboard/"; }); return; }
    if (t.closest("[data-more]")) { sheet(); return; }
    if (t.closest("[data-mode]")) { var n = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"; document.documentElement.setAttribute("data-theme", n); try { localStorage.setItem("cca-theme", n); } catch (x) { /* not remembered */ } return; }
    var b = t.closest("[data-tab]"); if (b) { tab[route()[1]] = b.dataset.tab; show(); var on = app.querySelector('.sd-tabs [aria-selected="true"]'); if (on) on.focus(); return; }
    var f = t.closest("[data-file]"); if (f) { busy(f, "Preparing…"); sb.storage.from("student-files").createSignedUrl(f.dataset.file, 300, { download: true }).then(function (r) { busy(f); if (r.error || !r.data) f.textContent = "Not available, please WhatsApp us"; else location.href = r.data.signedUrl; }); }
  });
  app.addEventListener("submit", function (e) {
    var f = e.target.closest("[data-form]"); if (!f) return; e.preventDefault();
    var n = f.querySelector("[data-note]"), b = f.querySelector('[type="submit"]'), k = f.dataset.form; note(n, "");
    if (D.preview) { note(n, "This is a preview, so nothing is saved.", true); return; }
    busy(b, "One moment…");
    if (k === "details") sb.rpc("update_my_details", { p_name: f.name.value, p_phone: f.phone.value }).then(function (r) { busy(b); if (r.error) return note(n, "We could not save that. Please try again.", true); D.student.full_name = f.name.value.trim(); D.student.phone = f.phone.value.trim(); marks(); note(n, "Saved."); });
    if (k === "password") sb.auth.updateUser({ password: f.pw.value }).then(function (r) { busy(b); f.pw.value = ""; note(n, r.error ? r.error.message : "Password saved.", !!r.error); });
    if (k === "link") { var em = f.email.value.trim().toLowerCase(); if (D.emails.some(function (x) { return x.email === em && x.confirmed; })) { busy(b); return note(n, "That email is already on this account."); }
      token().then(function (t) { return call({ action: "link-start", email: em }, t); }).then(function () {
        var box = app.querySelector("[data-link]"); box.innerHTML = '<h3>Enter the code</h3><p class="sd-mute">We sent it to <b>' + h(em) + '</b>. It lasts 15 minutes.</p><form class="sd-form" data-form="code" data-email="' + h(em) + '" style="margin-top:12px"><div data-note></div><label>Code from the email<input class="is-code" name="code" required inputmode="numeric" autocomplete="one-time-code" maxlength="8"></label><div><button class="sd-btn" type="submit">Connect my purchase</button></div></form>'; box.querySelector("input").focus();
      }).catch(function (x) { busy(b); note(n, x.message, true); }); }
    if (k === "code") token().then(function (t) { return call({ action: "link-confirm", email: f.dataset.email, code: f.code.value }, t); }).then(load).then(function () { show(); note(app.querySelector("[data-link] [data-note]"), f.dataset.email + " is now connected. Its purchases are in My programmes."); }).catch(function (x) { busy(b); note(n, x.message || "Please try again.", true); });
  });
  window.addEventListener("hashchange", function () { show(true); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && D && !D.preview && now() - last > 300000) { last = now(); load().then(function () { if (["settings"].indexOf(route()[0]) < 0) show(); }).catch(function () {}); } });

  // ── start ──
  var last = 0, started = "";
  function begin(session) {
    if (!session) { started = ""; door(hashErr ? "That sign-in link has expired. Please ask for a code." : "", true); hashErr = null; return; }
    me = (session.user.email || "").toLowerCase(); if (started === me) return; started = me; last = now();
    if (/access_token|error=/.test(location.hash) || location.pathname.indexOf("/account") === 0) history.replaceState(null, "", "/dashboard/" + location.search + (/^#\//.test(location.hash) ? location.hash : ""));
    app.innerHTML = '<p class="sd-wait" role="status">Opening your dashboard…</p>'; shell = false;
    load().then(function () { show(); }).catch(function (e) {
      started = ""; if (/JWT|expired/i.test(e.message || "")) { sb.auth.signOut({ scope: "local" }); return; }
      app.innerHTML = '<p class="sd-wait">We could not open your dashboard just now.<br><button class="sd-link" type="button" onclick="location.reload()">Try again</button> or <a href="' + WA + '">WhatsApp us</a>.</p>';
    });
  }
  sb.auth.onAuthStateChange(function (ev, s) { if (ev === "INITIAL_SESSION" || ev === "SIGNED_IN" || ev === "SIGNED_OUT") setTimeout(function () { begin(s); }, 0); });
})();
