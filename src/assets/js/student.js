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
  var D = null, F = { programmes: [], articles: [] }, me = null, shell = false, photo = "", prefsOpen = false, prev = "";
  var root = document.documentElement, quiet = root.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  try { if (localStorage.getItem("cca-side") === "off") root.classList.add("side-off"); } catch (e) { /* shown */ }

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
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400"/>', menu: '<path d="M4 7h16M4 12h16M4 17h10"/>', play: '<path d="M8 5.500v13l10.500-6.500z"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    camera: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.300"/>', star: '<path d="M12 3.500l2.600 5.300 5.900.9-4.300 4.100 1 5.800L12 16.800 6.800 19.600l1-5.800L3.500 9.700l5.900-.9z"/>', bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.500 10.900c.6.500 1 1.200 1 2.100h5c0-.9.400-1.600 1-2.100A6 6 0 0 0 12 3z"/>',
    masterclass: '<path d="M3 9.500 12 5l9 4.500-9 4.500zM7 11.800v4.200c3 2.300 7 2.300 10 0v-4.200"/>', offer: '<path d="M4 4.500h7.500L20 13l-7 7-8.500-8.500zM8.300 8.300v.1"/>', event: '<path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>', news: '<path d="M4 10v4h3l7 4V6l-7 4zM17 9a4 4 0 0 1 0 6"/>', blog: '<path d="m4 20 1-4L16 5l3 3L8 19z"/>',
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
    shell = false; D = null; prev = ""; photo = "";
    app.innerHTML = '<div class="sd-door"><div class="sd-door__art"><a href="/"><img src="' + h(app.dataset.logoDark) + '" alt="Confident Creator Academy" width="459" height="164"></a><div><h1>Your CCA classroom.</h1><p>Your programmes, live sessions, replays, workbooks and certificates. One account, for everything you learn with us.</p></div><span></span></div>' +
      '<div class="sd-door__form"><div data-box></div></div></div>';
    stepEmail(); if (msg) note(app.querySelector("[data-note]"), msg, bad);
  }
  function stepEmail(val) {
    var b = app.querySelector("[data-box]");
    b.innerHTML = '<h2>Sign in</h2><p class="sd-mute">Use the email you paid with. New here? This creates your free account.</p><form class="sd-form"><div data-note></div><label>Email address<input type="email" name="email" required autocomplete="email" inputmode="email" value="' + h(val) + '"></label><button class="sd-btn" type="submit">Email me a code</button></form>' +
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
    var out = []; D.programmes.concat(D.free).forEach(function (p) { p.sessions.forEach(function (s) { out.push(Object.assign({ p: p }, s)); }); });
    return out.sort(function (a, b) { return new Date(a.starts_at) - new Date(b.starts_at); });
  }
  function state(s) { var t = now(); return s.status === "cancelled" ? "cancelled" : t > +new Date(s.ends_at) ? "past" : t >= +new Date(s.starts_at) - 15 * 60000 ? "live" : "next"; }
  function upcoming() { return sessions().filter(function (s) { var x = state(s); return x === "live" || x === "next"; }); }
  function seen() { try { return +localStorage.getItem("cca-seen") || 0; } catch (e) { return 0; } }
  function unread() { return D.announcements.filter(function (a) { return +new Date(a.published_at) > seen(); }).length; }
  function first() { return ((D.student.full_name || "").trim().split(/\s+/)[0]) || ""; }
  function initials() { var a = (D.student.full_name || me || "C").trim().split(/\s+/); return ((a[0] || "")[0] + (a.length > 1 ? a[a.length - 1][0] : "")).toUpperCase(); }
  function face(big) { return '<span class="sd-face' + (big ? " is-big" : "") + '" data-face>' + (photo ? '<img src="' + h(photo) + '" alt="">' : h(initials())) + "</span>"; }
  function faces() { app.querySelectorAll("[data-face]").forEach(function (f) { f.innerHTML = photo ? '<img src="' + h(photo) + '" alt="">' : h(initials()); }); }
  function getPhoto() { if (!D.student.photo_path) { photo = ""; return; } sb.storage.from("student-photos").createSignedUrl(D.student.photo_path, 21600).then(function (r) { photo = r.data ? r.data.signedUrl : ""; if (shell) faces(); }); }
  function hidden(k) { return D.student.hidden_updates.indexOf(k) > -1; }
  function away(d) { var n = Math.round((Date.parse(iso(d)) - Date.parse(iso(now()))) / 864e5); return n < 1 ? "Today" : n === 1 ? "Tomorrow" : "In " + n + " days"; }
  function iso(d) { return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(d)); }
  // One learning step: a recorded day, or a live session with its replay.
  function units(p) {
    return p.lessons.map(function (l) { return { id: l.id, label: l.label || l.title, title: l.label ? l.title : "", notes: l.notes, video: l.video_url, minutes: l.minutes }; })
      .concat(p.sessions.filter(function (s) { return s.status !== "cancelled"; }).map(function (s) { var n = names(s.title), two = n[1] && /^session/i.test(n[0]); return { id: s.id, label: two ? n[0] : s.title, title: two ? n[1] : "", notes: s.description, video: s.replay_url, s: Object.assign({ p: p }, s) }; }));
  }
  function isDone(p, u) { return p.done.indexOf(u.id) > -1; }
  function nextUp(p) { return units(p).filter(function (u) { return u.video && !isDone(p, u); })[0]; }
  function mins(m) { return !m ? "" : m < 60 ? m + " min" : Math.floor(m / 60) + " hr" + (m % 60 ? " " + (m % 60) + " min" : ""); }
  function wa(t) { return WA + "?text=" + encodeURIComponent("Hi Janet, I need help with my CCA dashboard.\nName: " + (D.student.full_name || "") + "\nEmail: " + ((D.emails[0] || {}).email || "") + "\n\n" + (t || "My question: ")); }

  // ── frame ──
  var NAV = [["", "Home", "home"], ["programmes", "My programmes", "prog"], ["sessions", "Live sessions", "live"], ["announcements", "Announcements", "bell"], ["certificates", "Certificates", "cert"]];
  var NAV2 = [["settings", "Settings", "set"], ["help", "Help", "help"]];
  function item(n) { return '<a href="#/' + n[0] + '" data-nav="' + n[0] + '">' + ico(n[2]) + "<span>" + n[1] + "</span>" + (n[0] === "announcements" ? '<span class="sd-count" data-unread hidden></span>' : "") + "</a>"; }
  function extra() { return (D.client_records.length ? item(["client", "Client record", "client"]) : "") + NAV2.map(item).join("") + '<a href="/">' + ico("site") + "<span>CCA website</span></a>" + '<button type="button" data-out>' + ico("out") + "<span>Sign out</span></button>"; }
  function frame() {
    app.innerHTML = '<aside class="sd-side"><a class="sd-logo" href="#/">' + logo() + '</a><nav class="sd-nav" aria-label="Student">' + NAV.map(item).join("") + (D.free.length ? item(["free", "Free resources", "bonus"]) : "") + '<div class="sd-sep"></div>' + extra() + '</nav><p class="sd-who"><b data-who></b><span data-mail></span></p></aside>' +
      '<header class="sd-top"><button class="sd-iconbtn sd-burger" type="button" data-side>' + ico("menu") + '</button><a class="sd-logo" href="#/">' + logo() + '</a><button class="sd-iconbtn" type="button" data-mode></button><a class="sd-iconbtn sd-bell" href="#/announcements" aria-label="Announcements">' + ico("bell") + '<span class="sd-count" data-unread hidden></span></a><a class="sd-iconbtn" href="#/settings" aria-label="Your settings">' + face() + "</a></header>" +
      '<div class="sd-glow" aria-hidden="true"><i></i><i></i></div>' +
      '<main class="sd-main"><div class="sd-view" tabindex="-1"></div></main>' +
      '<nav class="sd-bottom" aria-label="Student">' + [["", "Home", "home"], ["programmes", "Programmes", "prog"], ["sessions", "Sessions", "live"], ["certificates", "Certificates", "cert"]].map(item).join("") + '<button type="button" data-more>' + ico("more") + "<span>More</span></button></nav>";
    shell = true; sideMark();
  }
  function sideMark() {
    var off = root.classList.contains("side-off"), b = app.querySelector("[data-side]"), m = app.querySelector("[data-mode]"), dark = root.getAttribute("data-theme") === "dark";
    if (b) { b.setAttribute("aria-expanded", String(!off)); b.setAttribute("aria-label", off ? "Show the menu" : "Hide the menu"); b.title = off ? "Show the menu" : "Hide the menu"; }
    if (m) { m.innerHTML = ico(dark ? "sun" : "moon"); m.setAttribute("aria-label", dark ? "Switch to light" : "Switch to dark"); m.title = dark ? "Light" : "Dark"; }
  }
  function sheet() {
    var s = document.createElement("div"); s.className = "sd-sheet"; s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true"); s.setAttribute("aria-label", "More");
    s.innerHTML = '<div><header><h2>More</h2><button class="sd-link" type="button" data-shut>Close</button></header><nav class="sd-nav">' + item(NAV[3]) + (D.free.length ? item(["free", "Free resources", "bonus"]) : "") + extra() + "</nav></div>";
    app.appendChild(s); marks(); s.querySelector("[data-shut]").focus();
    function shut() { s.remove(); document.removeEventListener("keydown", esc); } function esc(e) { if (e.key === "Escape") shut(); }
    document.addEventListener("keydown", esc);
    s.onclick = function (e) { if (e.target === s || e.target.closest("[data-shut],a,button")) shut(); };
  }
  function marks() {
    var r = route()[0], n = unread();
    app.querySelectorAll("[data-nav]").forEach(function (a) { if (a.dataset.nav === r) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    app.querySelectorAll("[data-unread]").forEach(function (b) { b.textContent = n; b.hidden = !n; }); var bell = app.querySelector(".sd-bell"); if (bell) bell.classList.toggle("has-new", n > 0);
    var w = app.querySelector("[data-who]"); if (w) { w.textContent = D.student.full_name || "Student"; app.querySelector("[data-mail]").textContent = D.preview ? "Preview" : me; }
  }

  // ── pieces ──
  function sessionCard(s, showProg) {
    var st = state(s), go = "";
    if (st === "live" || st === "next") go = s.meet_url ? '<a class="sd-btn' + (st === "live" ? "" : " sd-btn--line") + '" href="' + url(s.meet_url) + '" target="_blank" rel="noopener">' + (st === "live" ? "Join now" : "Google Meet link") + "</a>" : '<span class="sd-mute sd-small">Joining link coming soon</span>';
    if (st === "past") go = s.replay_url ? '<a class="sd-btn" href="#/programmes/' + h(s.p.slug) + "/" + s.id + '">Watch replay</a>' : '<span class="sd-mute sd-small">Replay coming soon</span>';
    if (st !== "cancelled") go += '<a class="sd-more" href="#/programmes/' + h(s.p.slug) + "/" + s.id + '">' + (st === "past" ? "Notes and resources" : "Session details") + "</a>";
    return '<article class="sd-card sd-ses"><div class="sd-date">' + when(s.starts_at, { weekday: "short" }) + "<b>" + when(s.starts_at, { day: "numeric" }) + "</b>" + when(s.starts_at, { month: "short" }) + "</div><div>" +
      (st === "live" ? '<span class="sd-tag is-good">Happening now</span>' : st === "cancelled" ? '<span class="sd-tag is-warn">Cancelled</span>' : key(s.starts_at) === key(now()) && st === "next" ? '<span class="sd-tag is-good">Today</span>' : "") +
      "<h3>" + h(s.title) + '</h3><p class="sd-mute">' + time(s.starts_at) + " to " + time(s.ends_at) + " EAT" + (showProg ? " · " + h(names(s.p.title)[0]) : "") + "</p>" + (s.description ? '<p class="sd-mute sd-small">' + h(s.description) + "</p>" : "") + '</div><div class="sd-ses__go">' + go + "</div></article>";
  }
  var RES = { replay: "Watch", workbook: "Open workbook", template: "Open template", bonus: "Open", community: "Join on WhatsApp", link: "Open" };
  function resCard(r) { return '<article class="sd-card sd-res">' + ico(r.kind) + "<div><h3>" + h(r.title) + "</h3>" + (r.description ? '<p class="sd-mute sd-small">' + h(r.description) + "</p>" : "") + "</div>" + (r.file_path ? '<button class="sd-btn sd-btn--line" type="button" data-file="' + h(r.file_path) + '">Download</button>' : '<a class="sd-btn sd-btn--line" href="' + url(r.url) + '" target="_blank" rel="noopener">' + (RES[r.kind] || "Open") + "</a>") + "</article>"; }
  function player(u, t) {
    var m, v, list; try { var x = new URL(u), host = x.hostname.replace(/^(www|m)\./, ""); list = x.searchParams.get("list"); v = x.searchParams.get("v") || (host === "youtu.be" ? x.pathname.slice(1) : (/^\/(?:live|embed)\/([\w-]+)/.exec(x.pathname) || [])[1]);
      if (host !== "youtube.com" && host !== "youtu.be") return '<p><a class="sd-btn" href="' + url(u) + '" target="_blank" rel="noopener">Watch the recording</a></p>'; if (v && /^[\w-]+$/.test(v)) m = v + (list ? "?list=" + encodeURIComponent(list) : ""); else { v = ""; if (list) m = "videoseries?list=" + encodeURIComponent(list); } } catch (e) { return ""; }
    return m ? '<div class="sd-video" data-video="' + h(m) + '" data-open="' + url(u) + '">' + (v ? thumb(v) : "") + '<button type="button" data-play aria-label="Play ' + h(t || "the recording") + '">' + ico("play") + '</button></div><p class="sd-mute sd-small sd-yt">Video not loading? <a href="' + url(u) + '" target="_blank" rel="noopener">Watch it on YouTube</a></p>' : "";
  }
  function vid(u) { var m = /(?:youtu\.be\/|[?&]v=|\/live\/|\/embed\/)([\w-]{6,})/.exec(u || ""); return m ? m[1] : ""; }
  function thumb(v) { return v ? '<img class="sd-thumb" src="https://i.ytimg.com/vi/' + h(v) + '/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer">' : ""; }
  function rich(t) {
    var out = "", list = false; String(t || "").split(/\n/).forEach(function (l) { l = l.trim(); var b = /^[-•*]\s+(.*)/.exec(l); if (b) { out += (list ? "" : "<ul>") + "<li>" + h(b[1]) + "</li>"; list = true; return; } if (list) { out += "</ul>"; list = false; } if (l) out += /:$/.test(l) ? "<h3>" + h(l.slice(0, -1)) + "</h3>" : "<p>" + h(l) + "</p>"; });
    return out + (list ? "</ul>" : "");
  }
  // A learning step as a card on the programme overview
  function unitCard(p, u) {
    var d = isDone(p, u), R = p.resources.filter(function (r) { return r.unit === u.id; });
    return '<a class="sd-card sd-unit' + (d ? " is-done" : "") + '" href="#/programmes/' + h(p.slug) + "/" + u.id + '"><span class="sd-unit__pic">' + thumb(vid(u.video)) + "<i>" + ico(d ? "check" : "play") + '</i></span><span class="sd-unit__in"><b>' + h(u.label) + "</b><strong>" + h(u.title || "") + '</strong><small class="sd-mute">' + [mins(u.minutes)].concat(R.map(function (r) { return h(r.title); })).filter(Boolean).join(" · ") + '</small></span><span class="sd-tag' + (d ? " is-good" : "") + '">' + (d ? "Done" : u.video ? "Watch" : "Open") + "</span></a>";
  }
  function progress(p) {
    var U = units(p).filter(function (u) { return u.video; }), n = U.filter(function (u) { return isDone(p, u); }).length; if (!U.length) return "";
    return '<div class="sd-progress"><div class="sd-meter" role="img" aria-label="' + n + " of " + U.length + ' done"><span style="width:' + Math.round(n / U.length * 100) + '%"></span></div><p class="sd-mute sd-small">' + (n === U.length ? "You have finished every recording. Well done." : n + " of " + U.length + " done") + "</p></div>";
  }
  // The full page for one step: watch, notes, workbook, resources
  function unitPage(p, u) {
    var R = p.resources.filter(function (r) { return r.unit === u.id; }), U = units(p), nx = U[U.indexOf(U.filter(function (x) { return x.id === u.id; })[0]) + 1], d = isDone(p, u);
    return '<div class="sd-unithead"><h2>' + h(u.label) + "</h2>" + (u.title ? "<p>" + h(u.title) + "</p>" : "") + (u.minutes ? '<span class="sd-tag">' + mins(u.minutes) + "</span>" : "") + "</div>" + (u.s && !u.video ? sessionCard(u.s) : "") + (u.video ? player(u.video, u.label) : "") +
      (u.video ? '<p class="sd-row sd-donebar"><button class="sd-btn' + (d ? " sd-btn--line" : "") + '" type="button" data-done="' + u.id + '" aria-pressed="' + d + '">' + ico("check") + (d ? "Done" : "Mark as done") + "</button>" + (nx ? '<a class="sd-btn sd-btn--line" href="#/programmes/' + h(p.slug) + "/" + nx.id + '">Next: ' + h(nx.label) + "</a>" : "") + "</p>" : "") +
      (R.length ? '<section><h2 class="sd-sub">Workbook and resources</h2><div class="sd-stack">' + R.map(resCard).join("") + "</div></section>" : "") +
      (u.notes ? '<section class="sd-card sd-notes"><h2>Notes</h2>' + rich(u.notes) + "</section>" : "");
  }
  // What is happening at CCA: the website's open programmes, plus what Janet posts in the Studio
  var TYPES = [["masterclass", "Masterclasses and live classes", "Upcoming class"], ["offer", "Offers", "Offer"], ["event", "Talks and public events", "Event"], ["resource", "New free resources", "Free resource"], ["news", "CCA news", "CCA news"], ["blog", "New articles", "New article"]];
  function typeOf(k) { return TYPES.filter(function (t) { return t[0] === k; })[0]; }
  function happening() {
    var mine = function (t) { t = t.toLowerCase(); return D.programmes.some(function (p) { return p.title.toLowerCase().indexOf(t) === 0 && p.status !== "recordings"; }); };
    return F.programmes.filter(function (p) { return p.starts && +new Date(p.starts) > now() && !mine(p.title); }).map(function (p) { return { k: "masterclass", title: p.title, text: p.subtitle || p.summary, extra: p.kicker + (p.sessions ? " · " + plural(p.sessions, "live session") : ""), link: p.url, label: "See the details" }; })
      .concat(D.announcements.filter(function (a) { return a.category !== "update"; }).map(function (a) { return { k: a.category, title: a.title, text: a.body, link: a.link, label: a.link_label || "Open" }; })).filter(function (x) { return !hidden(x.k); });
  }
  function onCard(x) { var t = typeOf(x.k); return '<article class="sd-card sd-on"><span class="sd-on__i">' + ico(x.k === "resource" ? "bonus" : x.k) + '</span><div><span class="sd-tag">' + t[2] + "</span><h3>" + h(x.title) + '</h3><p class="sd-body">' + h(x.text) + "</p>" + (x.extra ? '<p class="sd-mute sd-small">' + h(x.extra) + "</p>" : "") + (x.link ? '<p><a class="sd-more" href="' + url(x.link) + '" target="_blank" rel="noopener">' + h(x.label) + "</a></p>" : "") + "</div></article>"; }
  function prefs() { return '<div class="sd-prefs">' + TYPES.map(function (t) { return '<label class="sd-switch"><input type="checkbox" data-pref="' + t[0] + '"' + (hidden(t[0]) ? "" : " checked") + "><i></i><span>" + t[1] + "</span></label>"; }).join("") + '<p class="sd-mute sd-small">Updates about programmes you joined always show.</p></div>'; }
  function annCard(a, isNew) { return '<article class="sd-card sd-ann' + (isNew ? " is-new" : "") + '"><span class="sd-tag">' + h(a.programme ? names(a.programme)[0] : "From CCA") + "</span> " + (isNew ? '<span class="sd-tag is-good">New</span> ' : "") + (a.pinned ? '<span class="sd-tag is-warn">Important</span> ' : "") + '<span class="sd-mute sd-small">' + dayOf(a.published_at) + "</span><h3>" + h(a.title) + '</h3><p class="sd-body">' + h(a.body) + "</p>" + (a.link ? '<p class="sd-row"><a class="sd-btn sd-btn--line" href="' + url(a.link) + '"' + (/^\//.test(a.link) ? "" : ' target="_blank" rel="noopener"') + ">" + h(a.link_label || "Open") + "</a></p>" : "") + "</article>"; }
  function balance(p) {
    if (!(p.balance > 0)) return "";
    var pct = p.total_fee ? Math.min(100, Math.round(p.amount_paid / p.total_fee * 100)) : 0;
    return '<div class="sd-card"><h3>Your payment plan</h3><div class="sd-meter" role="img" aria-label="' + pct + ' percent paid"><span style="width:' + pct + '%"></span></div><p>' + kes(p.amount_paid) + " paid of " + kes(p.total_fee) + ". <b>" + kes(p.balance) + " left" + (p.balance_due_at ? ", due " + longDay(p.balance_due_at) + ", " + time(p.balance_due_at) + " EAT" : "") + '.</b></p><p class="sd-row"><a class="sd-btn" target="_blank" rel="noopener" href="' + (p.balance_url ? url(p.balance_url) : wa("I would like to pay my balance for " + names(p.title)[0] + ".")) + '">' + (p.balance_url ? "Pay my balance" : "Ask how to pay") + "</a></p></div>";
  }
  function progCard(p) {
    var n = names(p.title), d = p.starts_on ? when(p.starts_on, { day: "numeric", month: "short" }) + (p.ends_on ? " to " + dayOf(p.ends_on) : "") : p.status === "recordings" ? "Recorded, watch any time" : "";
    var tag = p.free ? '<span class="sd-tag is-good">Free for you</span>' : !p.open ? '<span class="sd-tag is-warn">Payment not confirmed yet</span>' : p.balance > 0 ? '<span class="sd-tag is-warn">' + kes(p.balance) + " left to pay</span>" : { upcoming: '<span class="sd-tag">Starting soon</span>', live: '<span class="sd-tag is-good">In progress</span>', completed: '<span class="sd-tag">Completed</span>', recordings: '<span class="sd-tag is-good">Ready to watch</span>' }[p.status] || "";
    return '<article class="sd-card sd-prog"><div class="sd-cover"><div><b>' + h(n[0]) + "</b><small>" + h(d) + '</small></div><img src="' + h(app.dataset.logoDark) + '" alt="" loading="lazy"></div><div class="sd-prog__in">' + tag + (n[1] ? "<h3>" + h(n[1]) + "</h3>" : "") + '<p class="sd-mute">' + h(p.summary || "") + "</p>" +
      (p.open ? '' + (units(p).some(function (u) { return u.video; }) ? progress(p) : "") + '<a class="sd-btn" href="#/programmes/' + h(p.slug) + '">Open programme</a>' : '<a class="sd-btn sd-btn--line" target="_blank" rel="noopener" href="' + wa("I registered for " + n[0] + " and would like to check my payment.") + '">Check my payment</a>') + "</div></article>";
  }

  // ── pages ──
  var pages = {
    "": function () {
      var up = upcoming(), hr = +when(now(), { hour: "numeric", hour12: false }) % 24, hi = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening", open = D.programmes.filter(function (p) { return p.open; }), owe = open.filter(function (p) { return p.balance > 0; })[0], n = "", s = up[0];
      var today = s && (state(s) === "live" || key(s.starts_at) === key(now()));
      var rec = open.map(function (p) { return { p: p, u: nextUp(p), all: units(p).some(function (u) { return u.video; }) }; }), go = rec.filter(function (x) { return x.u; })[0], fin = rec.filter(function (x) { return x.all && !x.u; })[0];
      function card(k, t, d, b) { return '<section class="sd-card sd-next" data-loop="learn"><p>' + k + "</p><h2>" + t + "</h2><p>" + d + '</p><div class="sd-row">' + b + "</div></section>"; }
      function open1(p, l, u) { return '<a class="sd-btn" href="#/programmes/' + h(p.slug) + (u ? "/" + u.id : "") + '">' + l + "</a>"; }
      if (today) n = card(state(s) === "live" ? "Happening now" : "Today", h(s.title), time(s.starts_at) + " to " + time(s.ends_at) + " EAT", (s.meet_url ? '<a class="sd-btn" target="_blank" rel="noopener" href="' + url(s.meet_url) + '">Join on Google Meet</a>' : "<p>Your joining link will appear here.</p>") + '<a class="sd-btn sd-btn--line" href="#/programmes/' + h(s.p.slug) + '">Open programme</a>');
      else if (s) n = card("Your next session · " + away(s.starts_at), h(s.title), longDay(s.starts_at) + ", " + time(s.starts_at) + " EAT", open1(s.p, "Open programme") + '<a class="sd-btn sd-btn--line" href="#/sessions">See all sessions</a>');
      else if (go) n = card(go.p.done.length ? "Pick up where you left off" : "Ready when you are", h(go.u.label), h(go.u.title || names(go.p.title)[0]) + (go.u.minutes ? " · " + mins(go.u.minutes) : ""), open1(go.p, "Watch now", go.u) + '<a class="sd-btn sd-btn--line" href="#/programmes/' + h(go.p.slug) + '">See everything inside</a>');
      else if (fin) n = card("You did it", h(names(fin.p.title)[0]), "You have finished every recording. Come back to any of it, any time.", open1(fin.p, "Open programme"));
      else if (open[0]) n = card("Your programme", h(names(open[0].title)[0]), h(open[0].summary || ""), open1(open[0], "Open programme"));
      else n = card("Your free CCA account", "Welcome to CCA", "New classes, free resources and articles show up here as they come out.", '<a class="sd-btn" href="/learn/">See what you can learn</a>');
      var on = happening(), ups = D.announcements.filter(function (a) { return a.category === "update"; }), posts = hidden("blog") ? [] : F.articles;
      return title((hi + (first() ? ", " + h(first()) : "")) + ".", open.length ? "Here is what is happening in your CCA account." : "Welcome to CCA.") +
        '<div class="sd-facts"><a href="#/programmes"><b>' + open.length + "</b>" + (open.length === 1 ? "Programme" : "Programmes") + '</a><a href="#/sessions"><b>' + up.length + "</b>Upcoming " + (up.length === 1 ? "session" : "sessions") + '</a><a href="#/certificates"><b>' + D.certificates.length + "</b>" + (D.certificates.length === 1 ? "Certificate" : "Certificates") + "</a></div>" +
        '<div class="sd-stack">' + n + (owe ? balance(owe) : "") + "</div>" +
        (ups.length ? '<section class="sd-section"><div class="sd-head"><h2>Updates for you</h2>' + (ups.length > 2 ? '<a href="#/announcements">See all</a>' : "") + '</div><div class="sd-stack">' + ups.slice(0, 2).map(function (a) { return annCard(a, +new Date(a.published_at) > seen()); }).join("") + "</div></section>" : "") +
        (D.programmes.length ? '<section class="sd-section"><div class="sd-head"><h2>My programmes</h2>' + (D.programmes.length > 2 ? '<a href="#/programmes">See all</a>' : "") + '</div><div class="sd-progs">' + D.programmes.slice(0, 2).map(progCard).join("") + "</div></section>" : "") +
        (D.free.length ? '<section class="sd-section"><div class="sd-head"><h2>Free for you</h2>' + (D.free.length > 2 ? '<a href="#/free">See all</a>' : "") + '</div><div class="sd-progs">' + D.free.slice(0, 2).map(progCard).join("") + "</div></section>" : "") +
        '<section class="sd-section"><div class="sd-head"><h2>Happening at CCA</h2><button class="sd-link" type="button" data-prefs aria-expanded="' + prefsOpen + '">Choose what you see</button></div>' + (prefsOpen ? '<div class="sd-card">' + prefs() + "</div>" : "") + '<div class="sd-ons">' + (on.length ? on.slice(0, 4).map(onCard).join("") : '<p class="sd-mute">Nothing new right now. Classes, offers and events will appear here.</p>') + "</div></section>" +
        (posts.length ? '<section class="sd-section"><div class="sd-head"><h2>New on the blog</h2><a href="/blog/" target="_blank">See all</a></div><div class="sd-posts">' + posts.map(function (a) { return '<a class="sd-card sd-post" href="' + url(a.url) + '" target="_blank">' + (a.image ? '<img src="' + url(a.image) + '" alt="" loading="lazy">' : '<span class="sd-post__no">' + ico("blog") + "</span>") + "<span><b>" + h(a.title) + '</b><small class="sd-mute">' + dayOf(a.published) + "</small></span></a>"; }).join("") + "</div></section>" : "") +
        (D.programmes.length ? "" : none());
    },
    programmes: function (slug, t) {
      if (!slug) return title("My programmes", "Everything you have joined with CCA, in one place.") + (D.programmes.length ? '<div class="sd-progs">' + D.programmes.map(progCard).join("") + "</div>" : none());
      var p = D.programmes.concat(D.free).filter(function (x) { return x.slug === slug && x.open; })[0];
      if (!p) return title("Programme not found", "It may belong to another email address.") + none();
      var n = names(p.title), U = units(p), L = U.slice(0, p.lessons.length), S = p.sessions.map(function (s) { return Object.assign({ p: p }, s); }), one = U.filter(function (u) { return u.id === t; })[0], body = ""; t = t || "overview";
      var loose = p.resources.filter(function (r) { return !r.unit || !U.some(function (u) { return u.id === r.unit; }); }), rep = loose.filter(function (r) { return r.kind === "replay"; }), com = loose.filter(function (r) { return r.kind === "community"; }), dl = loose.filter(function (r) { return r.kind !== "replay" && r.kind !== "community"; });
      var all = L.length ? dl : p.resources.filter(function (r) { return r.kind !== "replay" && r.kind !== "community"; }), bonus = dl.length && dl.every(function (r) { return r.kind === "bonus"; });
      var nxt = S.filter(function (s) { var x = state(s); return x === "live" || x === "next"; }), past = U.filter(function (u) { return u.s && u.video; });
      var tabs = [["overview", "Overview"]].concat(L.map(function (u) { return [u.id, u.label]; }), S.length ? [["sessions", "Sessions"]] : [], S.length || rep.length ? [["replays", "Replays"]] : [], [["resources", L.length && bonus ? "Bonuses" : "Resources"], ["community", "Community"]]);
      if (!one && !tabs.some(function (x) { return x[0] === t; })) t = "overview";
      function sec(a, b, l) { return '<section><div class="sd-head"><h2>' + a + "</h2>" + (l ? '<a href="#/programmes/' + h(slug) + "/" + l + '">See all</a>' : "") + "</div>" + b + "</section>"; }
      if (one) body = unitPage(p, one);
      else if (t === "sessions") body = S.map(function (s) { return sessionCard(s); }).join("");
      else if (t === "replays") body = (past.length ? '<div class="sd-units">' + past.map(function (u) { return unitCard(p, u); }).join("") + "</div>" : "") + rep.map(function (r) { return "<h2>" + h(r.title) + "</h2>" + player(r.url, r.title); }).join("") || empty("No replays yet", "Each replay appears here after its live session.");
      else if (t === "resources") body = all.map(resCard).join("") || empty("No resources yet", "Your workbook and templates will appear here.");
      else if (t === "community") body = com.map(resCard).join("") || empty("Community link coming soon", "Your WhatsApp invitation will appear here.");
      else body = balance(p) + (nxt[0] ? sec("Next session", sessionCard(nxt[0]), "sessions") : "") +
        (L.length ? sec("Watch in this order", progress(p) + '<div class="sd-units">' + L.map(function (u) { return unitCard(p, u); }).join("") + "</div>") : "") + (past.length ? sec("Replays", '<div class="sd-units">' + past.map(function (u) { return unitCard(p, u); }).join("") + "</div>") : "") + (!L.length && rep[0] ? player(rep[0].url, rep[0].title) : "") +
        (dl.length ? sec(bonus ? "Your bonuses" : "Resources", '<div class="sd-stack">' + dl.map(resCard).join("") + "</div>") : S.length ? sec("Workbook and templates", '<p class="sd-mute">Your workbook and templates will appear here, and inside each session.</p>') : "") +
        (com.length ? sec("Community", com.map(resCard).join("")) : "") + D.announcements.filter(function (a) { return a.programme_slug === slug; }).slice(0, 2).map(function (a) { return annCard(a); }).join("");
      return '<p><a href="#/' + (p.free ? "free" : "programmes") + '">' + (p.free ? "All free resources" : "All programmes") + "</a></p>" + title(h(n[0]), h(n[1] || p.summary || "")) + '<nav class="sd-tabs" aria-label="Inside this programme">' + tabs.map(function (x) { var on = one ? x[0] === one.id || (one.s && x[0] === "sessions") : x[0] === t; return '<a href="#/programmes/' + h(slug) + (x[0] === "overview" ? "" : "/" + x[0]) + '"' + (on ? ' aria-current="true"' : "") + ">" + h(x[1]) + "</a>"; }).join("") + '</nav><div class="sd-stack sd-inside">' + body + "</div>";
    },
    free: function () { return title("Free resources", "Free webinars and resources, open to everyone with a CCA account.") + (D.free.length ? '<div class="sd-progs">' + D.free.map(progCard).join("") + "</div>" : empty("Nothing here yet", "Free webinars and resources will appear here.")); },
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
        '<section class="sd-card"><h2>Your photo</h2><div class="sd-photo">' + face(true) + '<div><p class="sd-mute">Optional. Only you and CCA can see it.</p><div data-photonote></div><p class="sd-row"><label class="sd-btn sd-btn--line sd-file">' + ico("camera") + "<span>" + (s.photo_path ? "Change photo" : "Add a photo") + '</span><input type="file" accept="image/*" data-photo></label>' + (s.photo_path ? '<button class="sd-link" type="button" data-nophoto>Remove</button>' : "") + "</p></div></div></section>" +
        '<section class="sd-card"><h2>Your details</h2><form class="sd-form" data-form="details"><div data-note></div><label>Full name<input name="name" required minlength="2" maxlength="120" autocomplete="name" value="' + h(s.full_name) + '"><small>Changed your name? Update it here any time.</small></label>' +
        '<label>Main phone number<input name="phone" maxlength="40" autocomplete="tel" inputmode="tel" placeholder="07..." value="' + h(s.phone) + '"></label><label class="sd-check"><input type="checkbox" name="same"' + (s.whatsapp_same ? " checked" : "") + '><span>This is also my WhatsApp number</span></label><label data-wa' + (s.whatsapp_same ? " hidden" : "") + '>WhatsApp number<input name="whatsapp" maxlength="40" inputmode="tel" placeholder="07..." value="' + h(s.whatsapp) + '"></label>' +
        '<label>Second phone number (optional)<input name="phone2" maxlength="40" inputmode="tel" placeholder="07..." value="' + h(s.phone2) + '"><small>To remove a number, clear the box and save. Outside Kenya, start with + and your country code.</small></label><p class="sd-mute sd-small">Certificates already issued, and the details you gave when you paid, stay the same.</p><div><button class="sd-btn" type="submit">Save my details</button></div></form></section>' +
        '<section class="sd-card"><h2>Sign-in emails</h2><p class="sd-mute">Any of these opens this same account. Removing one never removes your purchases or certificates.</p><div data-emailnote></div><ul class="sd-list">' + D.emails.map(function (e) { return "<li><span>" + h(e.email) + "</span><span class=\"sd-listgo\">" + (e.current ? '<span class="sd-tag is-good">Signed in now</span>' : (e.confirmed ? "" : '<span class="sd-tag">From your purchase</span>') + (D.emails.length > 1 && !D.preview ? '<button class="sd-link is-bad" type="button" data-unmail="' + h(e.email) + '">Remove</button>' : "")) + "</span></li>"; }).join("") + "</ul>" + (D.emails.length > 1 ? '<p class="sd-mute sd-small">To remove the email you are signed in with, sign in with another one first.</p>' : "") + '<div class="sd-section" data-link style="margin-top:18px">' + linkBox() + "</div></section>" +
        '<section class="sd-card"><h2>What shows on your Home page</h2>' + prefs() + "</section>" +
        '<section class="sd-card"><h2>Your purchases</h2>' + (D.purchases.length ? D.purchases.map(function (x) { return '<div style="padding:14px 0;border-top:1px solid var(--line);margin-top:14px"><h3>' + h(names(x.programme)[0]) + '</h3><dl class="sd-dl"><dt>Status</dt><dd>' + ({ paid: "Paid in full", partial: "Part paid", pending: "Payment not confirmed yet", refunded: "Refunded" }[x.status] || h(x.status)) + "</dd><dt>Amount paid</dt><dd>" + kes(x.amount_paid) + (x.total_fee ? " of " + kes(x.total_fee) : "") + "</dd><dt>Date</dt><dd>" + dayOf(x.date) + "</dd>" + (x.reference ? "<dt>Reference</dt><dd>" + h(x.reference) + "</dd>" : "") + "<dt>Name at checkout</dt><dd>" + h(x.name || "Not given") + "</dd><dt>Email at checkout</dt><dd>" + h(x.email) + "</dd><dt>Phone at checkout</dt><dd>" + h(x.phone || "Not given") + "</dd></dl></div>"; }).join("") : '<p class="sd-mute" style="margin-top:8px">No purchases on this account yet. Paid with a different email? Add it above.</p>') + "</section>" +
        (D.preview ? "" : '<section class="sd-card"><h2>Password (optional)</h2><p class="sd-mute">An email code always works. Set a password only if you prefer one.</p><form class="sd-form" data-form="password" style="margin-top:14px"><div data-note></div><input type="email" autocomplete="username" value="' + h(me) + '" hidden><label>New password<input type="password" name="pw" required minlength="10" autocomplete="new-password"><small>At least 10 characters.</small></label><div><button class="sd-btn sd-btn--line" type="submit">Save password</button></div></form></section>') +
        '<section class="sd-card"><h2>Your account</h2><p>To get a copy of your information, or to close your account, email <a href="mailto:' + MAIL + '?subject=My%20CCA%20account">' + MAIL + '</a>. You can also read our <a href="/privacy/">privacy policy</a>.</p><p class="sd-row"><button class="sd-btn sd-btn--line" type="button" data-out>Sign out</button></p></section></div>';
    },
    help: function () {
      function q(a, b) { return '<details class="sd-card"><summary>' + a + "</summary><p>" + b + "</p></details>"; }
      return title("Help", "Quick answers, and a direct line to us.") + '<section class="sd-card"><ol class="sd-steps"><li><h3>Open your programme</h3><p class="sd-mute">Go to My programmes and tap the one you want.</p></li><li><h3>Join live</h3><p class="sd-mute">Your Google Meet link is under Live sessions.</p></li><li><h3>Catch up</h3><p class="sd-mute">Replays and workbooks are inside each programme.</p></li><li><h3>Get your certificate</h3><p class="sd-mute">Once issued, find it under Certificates.</p></li></ol></section>' +
        '<section class="sd-section"><h2>Common questions</h2><div class="sd-stack">' + q("I paid, but I can't see my programme", 'You may have signed in with a different email. Open <a href="#/settings">Settings</a>, go to "Add another email", and enter the one you used. If you paid by manual M-Pesa, your programme opens once we confirm the payment.') + q("How do I join a live session?", 'Open <a href="#/sessions">Live sessions</a> and tap the Google Meet link. On the day, a Join button also shows on your Home page.') + q("I missed a session", "Open your programme, then the session you missed. Its replay, notes and resources are together there. Replays appear after each live session.") + q("How do I sign in next time?", "Enter your email, then the code we send you. You don't need a password.") + q("Can someone check my certificate?", 'Yes. Anyone can enter its number at <a href="/verify/" target="_blank">our certificate checker</a>.') + "</div></section>" +
        '<section class="sd-section"><div class="sd-card sd-next"><p>Still stuck?</p><h2>Talk to us on WhatsApp</h2><p>Your name and email are added so we can find your account. Please never send a password or sign-in code.</p><div class="sd-row"><a class="sd-btn" target="_blank" rel="noopener" href="' + wa() + '">Open WhatsApp</a><a class="sd-btn sd-btn--line" href="mailto:' + MAIL + '">Email us</a></div></div></section>';
    },
    client: function () {
      return title("Client record", "Your project record with CCA.") + '<div class="sd-stack">' + D.client_records.map(function (c) { return '<section class="sd-card"><h2>' + h(c.name) + "</h2>" + (c.started_on ? '<p class="sd-mute">Working together since ' + dayOf(c.started_on) + "</p>" : "") + (c.touchpoints.length ? '<ol class="sd-timeline">' + c.touchpoints.map(function (t) { return '<li><span class="sd-mute sd-small">' + dayOf(t.happened_on) + " · " + h(t.kind) + "</span><h3>" + h(t.title) + "</h3>" + (t.details ? "<p>" + h(t.details) + "</p>" : "") + (t.link ? '<a href="' + url(t.link) + '" target="_blank" rel="noopener">Open</a>' : "") + "</li>"; }).join("") + "</ol>" : '<p class="sd-mute">Your project updates will appear here.</p>') + "</section>"; }).join("") + "</div>";
    }
  };
  function title(t, p) { return '<div class="sd-title"><h1>' + t + '</h1><svg class="sd-ul" viewBox="0 0 160 14" aria-hidden="true"><path d="M2 9C28 3 52 12 80 6s56 4 78-2" pathLength="1"/></svg><span class="sd-floats" aria-hidden="true"><i>' + ico("star") + "</i><i>" + ico("bulb") + "</i><i>" + ico("prog") + "</i></span>" + (p ? "<p>" + p + "</p>" : "") + "</div>"; }
  function none() { return '<section class="sd-section" style="margin-top:16px">' + empty("No programmes on this account yet", 'Paid with a different email? Add it in Settings and your programme appears here.', '<div class="sd-row" style="justify-content:center"><a class="sd-btn" href="#/settings">I paid with a different email</a><a class="sd-btn sd-btn--line" href="/learn/">See what you can join</a></div>') + "</section>"; }
  function linkBox() { return D.preview ? '<p class="sd-mute">The student can add another email here.</p>' : '<h3>Add another email</h3><p class="sd-mute">Paid with a different email? Add it here. We send a code there to make sure it is yours, then its purchases join this account.</p><form class="sd-form" data-form="link" style="margin-top:12px"><div data-note></div><label>The other email<input type="email" name="email" required autocomplete="off" inputmode="email"></label><div><button class="sd-btn" type="submit">Send the code</button></div></form><p class="sd-mute sd-small" style="margin-top:10px">Can\'t open that inbox any more? <a target="_blank" rel="noopener" href="' + wa("I paid with an email I can no longer open. My payment reference is: ") + '">Send us your payment reference</a> and we will check it by hand.</p>'; }

  function route() { var m = location.hash.replace(/^#\/?/, "").split("/"); return pages[m[0]] ? [m[0], decodeURIComponent(m[1] || ""), decodeURIComponent(m[2] || "")] : ["", "", ""]; }
  function show(focus) {
    if (!D) return; if (!shell) frame();
    var r = route(), v = app.querySelector(".sd-view"), page = r[0] + "/" + r[1], same = page === prev, enter = prev === "" || (focus && !same); prev = page;
    v.innerHTML = (D.preview ? '<p class="sd-preview">Studio preview: this is what ' + h(D.student.full_name || "this student") + ' sees. <a href="/studio/">Back to Studio</a></p>' : "") + pages[r[0]](r[1], r[2]);
    marks(); alive(v, enter, focus);
    var tabs = v.querySelector(".sd-tabs"), on = tabs && tabs.querySelector("[aria-current]"); if (on) tabs.scrollLeft = on.offsetLeft - 24;
    if (!focus) return;
    if (same && tabs) { if (tabs.getBoundingClientRect().top < 0) window.scrollTo(0, tabs.getBoundingClientRect().top + window.scrollY - 90); if (on) on.focus({ preventScroll: true }); } else { window.scrollTo(0, 0); v.focus({ preventScroll: true }); }
  }
  // Movement, as on the CCA website. Off for calm mode, reduced motion and data saver.
  function alive(v, enter, tabbed) {
    if (quiet) return;
    var L = v.querySelector("[data-loop]"), save = navigator.connection && navigator.connection.saveData;
    if (L && !save) { var m = document.createElement("video"); m.muted = m.loop = m.playsInline = true; m.setAttribute("aria-hidden", "true"); m.tabIndex = -1; m.src = "/assets/video/bg/" + L.dataset.loop + (innerWidth < 700 ? "-mobile" : "-desktop") + ".mp4?v=8"; L.insertBefore(m, L.firstChild); m.oncanplay = function () { L.classList.add("has-loop"); }; var pl = m.play(); if (pl && pl.catch) pl.catch(function () {}); }
    if (!enter && !tabbed) return;
    v.querySelectorAll((enter ? ".sd-title," : "") + ".sd-facts a, .sd-card, .sd-inside > section, .sd-video, .sd-unithead").forEach(function (el, i) {
      if (el.parentElement.closest(".sd-rise")) return; el.classList.add("sd-rise"); el.style.animationDelay = Math.min(i * 55, 440) + "ms";
      el.addEventListener("animationend", function (e) { if (e.target === el) { el.classList.remove("sd-rise"); el.style.animationDelay = ""; } });
    });
    if (enter) v.querySelectorAll(".sd-facts b").forEach(function (b) { var n = +b.textContent, t0 = 0; if (!n) return; requestAnimationFrame(function f(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / 700); b.textContent = Math.round(n * k); if (k < 1) requestAnimationFrame(f); }); });
  }
  function cheer(el) {
    if (quiet) return; var r = el.getBoundingClientRect(), c = document.createElement("div"); c.className = "sd-cheer"; c.style.left = r.left + r.width / 2 + "px"; c.style.top = r.top + "px";
    for (var i = 0; i < 22; i++) { var a = Math.PI * (1.1 + .8 * i / 21), d = 70 + (i * 37) % 90; c.innerHTML += '<i style="--x:' + Math.round(Math.cos(a) * d) + "px;--y:" + Math.round(Math.sin(a) * d) + "px;--r:" + (i * 67 % 360) + 'deg"></i>'; }
    document.body.appendChild(c); setTimeout(function () { c.remove(); }, 1300);
  }
  // The website's own list of open programmes and new articles. The dashboard still opens if it is slow or missing.
  function feed() { return Promise.race([fetch("/dashboard-feed.json").then(function (r) { return r.json(); }).then(function (x) { F = x; }).catch(function () {}), new Promise(function (r) { setTimeout(r, 1800); })]); }
  function token() { return sb.auth.getSession().then(function (r) { return r.data.session && r.data.session.access_token; }); }
  function load() {
    return sb.rpc("student_portal", viewAs ? { p_view_as: viewAs } : {}).then(function (r) {
      if (r.error) throw r.error; D = r.data; getPhoto(); return D;
    });
  }

  // ── actions ──
  app.addEventListener("click", function (e) {
    var t = e.target;
    if (t.closest("[data-out]")) { sb.auth.signOut({ scope: "local" }).then(function () { location.href = "/dashboard/"; }); return; }
    if (t.closest("[data-more]")) { sheet(); return; }
    if (t.closest("[data-mode]")) { var n = root.getAttribute("data-theme") === "dark" ? "light" : "dark"; root.setAttribute("data-theme", n); try { localStorage.setItem("cca-theme", n); } catch (x) { /* not remembered */ } sideMark(); return; }
    if (t.closest("[data-side]")) { var off = root.classList.toggle("side-off"); try { localStorage.setItem("cca-side", off ? "off" : "on"); } catch (x) { /* not remembered */ } sideMark(); return; }
    if (t.closest("[data-prefs]")) { prefsOpen = !prefsOpen; show(); app.querySelector("[data-prefs]").focus(); return; }
    var fl = t.closest(".sd-floats i"); if (fl) { fl.classList.remove("hop"); void fl.offsetWidth; fl.classList.add("hop"); return; }
    var pl = t.closest("[data-play]"); if (pl) { play(pl.parentElement); return; }
    var dn = t.closest("[data-done]"); if (dn) {
      if (D.preview) return; var p = D.programmes.concat(D.free).filter(function (x) { return x.slug === route()[1]; })[0], id = dn.dataset.done, was = p.done.indexOf(id) > -1; dn.disabled = true;
      sb.rpc("set_my_progress", { p_unit: id, p_done: !was }).then(function (r) { dn.disabled = false; if (r.error) return; if (was) p.done.splice(p.done.indexOf(id), 1); else { p.done.push(id); cheer(dn); } dn.setAttribute("aria-pressed", String(!was)); dn.classList.toggle("sd-btn--line", !was); dn.innerHTML = ico("check") + (was ? "Mark as done" : "Done"); });
      return;
    }
    var um = t.closest("[data-unmail]"); if (um) {
      if (!um.dataset.sure) { um.dataset.sure = "1"; um.textContent = "Tap again to remove"; setTimeout(function () { delete um.dataset.sure; um.textContent = "Remove"; }, 5000); return; }
      um.disabled = true; sb.rpc("remove_my_email", { p_email: um.dataset.unmail }).then(function (r) { if (r.error) { um.disabled = false; return note(app.querySelector("[data-emailnote]"), r.error.message, true); } return load().then(function () { show(); note(app.querySelector("[data-emailnote]"), um.dataset.unmail + " no longer opens this account."); }); }); return;
    }
    if (t.closest("[data-nophoto]")) { var old = D.student.photo_path; if (D.preview) return; sb.rpc("set_my_photo", { p_path: null }).then(function (r) { if (r.error) return; sb.storage.from("student-photos").remove([old]); D.student.photo_path = null; photo = ""; faces(); show(); }); return; }
    var f = t.closest("[data-file]"); if (f) { busy(f, "Preparing…"); sb.storage.from("student-files").createSignedUrl(f.dataset.file, 300, { download: true }).then(function (r) { busy(f); if (r.error || !r.data) f.textContent = "Not available, please WhatsApp us"; else location.href = r.data.signedUrl; }); }
  });
  // Plays inside the dashboard. If YouTube does not allow that for a video, shows a clear button to watch it there.
  function play(box) {
    var m = box.dataset.video, f = document.createElement("iframe"); f.title = "Recording"; f.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin";
    f.src = "https://www.youtube-nocookie.com/embed/" + m + (m.indexOf("?") > 0 ? "&" : "?") + "autoplay=1&rel=0&enablejsapi=1&origin=" + encodeURIComponent(location.origin);
    f.onload = function () { f.contentWindow.postMessage('{"event":"listening","id":1}', "*"); };
    box.querySelector("[data-play]").hidden = true; box.appendChild(f); f.focus();
  }
  window.addEventListener("message", function (e) {
    if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return; var d; try { d = JSON.parse(e.data); } catch (x) { return; }
    if (d.event !== "onError" || [100, 101, 150, 153].indexOf(+(d.info && d.info.errorCode || d.info)) < 0) return;
    app.querySelectorAll(".sd-video iframe").forEach(function (f) { if (f.contentWindow !== e.source) return; var b = f.parentElement; f.remove(); b.insertAdjacentHTML("beforeend", '<div class="sd-video__out"><p>This recording opens on YouTube.</p><a class="sd-btn" href="' + b.dataset.open + '" target="_blank" rel="noopener">Watch on YouTube</a></div>'); });
  });
  app.addEventListener("error", function (e) { if (e.target.classList && e.target.classList.contains("sd-thumb")) e.target.remove(); }, true);
  app.addEventListener("change", function (e) {
    var t = e.target;
    if (t.name === "same") { var w = t.form.querySelector("[data-wa]"); w.hidden = t.checked; if (!t.checked) w.querySelector("input").focus(); }
    if (t.dataset.pref) {
      var k = t.dataset.pref, H = D.student.hidden_updates, i = H.indexOf(k); if (t.checked && i > -1) H.splice(i, 1); if (!t.checked && i < 0) H.push(k);
      if (!D.preview) sb.rpc("set_my_updates", { p_hidden: H }).then(function () {}); if (route()[0] === "") { show(); var b = app.querySelector('[data-pref="' + k + '"]'); if (b) b.focus(); }
    }
    if ("photo" in t.dataset && t.files[0]) {
      var n = app.querySelector("[data-photonote]"), im = new Image(), src = URL.createObjectURL(t.files[0]); if (D.preview) return note(n, "This is a preview, so nothing is saved.", true); note(n, "Saving your photo…");
      im.onerror = function () { note(n, "We could not read that picture. Please try a JPG or PNG.", true); };
      im.onload = function () {
        var c = document.createElement("canvas"), z = Math.min(im.width, im.height), old = D.student.photo_path, path = D.student.id + "/" + Date.now().toString(36) + ".jpg"; c.width = c.height = 480;
        var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 480, 480); g.drawImage(im, (im.width - z) / 2, (im.height - z) / 3, z, z, 0, 0, 480, 480); URL.revokeObjectURL(src);
        c.toBlob(function (blob) {
          sb.storage.from("student-photos").upload(path, blob, { contentType: "image/jpeg" }).then(function (r) { if (r.error) throw r.error; return sb.rpc("set_my_photo", { p_path: path }); })
            .then(function (r) { if (r.error) throw r.error; if (old) sb.storage.from("student-photos").remove([old]); D.student.photo_path = path; photo = c.toDataURL("image/jpeg", .85); faces(); show(); note(app.querySelector("[data-photonote]"), "Photo saved."); }).catch(function () { note(n, "We could not save that photo. Please try again.", true); });
        }, "image/jpeg", .85);
      };
      im.src = src;
    }
  });
  app.addEventListener("submit", function (e) {
    var f = e.target.closest("[data-form]"); if (!f) return; e.preventDefault();
    var n = f.querySelector("[data-note]"), b = f.querySelector('[type="submit"]'), k = f.dataset.form; note(n, "");
    if (D.preview) { note(n, "This is a preview, so nothing is saved.", true); return; }
    busy(b, "One moment…");
    if (k === "details") sb.rpc("update_my_profile", { p_name: f.name.value, p_phone: f.phone.value, p_phone2: f.phone2.value, p_whatsapp_same: f.same.checked, p_whatsapp: f.whatsapp.value }).then(function (r) { busy(b); if (r.error) return note(n, r.error.message || "We could not save that. Please try again.", true); Object.assign(D.student, r.data); f.phone.value = r.data.phone || ""; f.phone2.value = r.data.phone2 || ""; f.whatsapp.value = r.data.whatsapp || ""; marks(); if (!photo) faces(); note(n, "Saved."); n.scrollIntoView({ block: "center" }); });
    if (k === "password") sb.auth.updateUser({ password: f.pw.value }).then(function (r) { busy(b); f.pw.value = ""; note(n, r.error ? r.error.message : "Password saved.", !!r.error); });
    if (k === "link") { var em = f.email.value.trim().toLowerCase(); if (D.emails.some(function (x) { return x.email === em && x.confirmed; })) { busy(b); return note(n, "That email is already on this account."); }
      token().then(function (t) { return call({ action: "link-start", email: em }, t); }).then(function () {
        var box = app.querySelector("[data-link]"); box.innerHTML = '<h3>Enter the code</h3><p class="sd-mute">We sent it to <b>' + h(em) + '</b>. It lasts 15 minutes.</p><form class="sd-form" data-form="code" data-email="' + h(em) + '" style="margin-top:12px"><div data-note></div><label>Code from the email<input class="is-code" name="code" required inputmode="numeric" autocomplete="one-time-code" maxlength="8"></label><div><button class="sd-btn" type="submit">Connect this email</button></div></form>'; box.querySelector("input").focus();
      }).catch(function (x) { busy(b); note(n, x.message, true); }); }
    if (k === "code") token().then(function (t) { return call({ action: "link-confirm", email: f.dataset.email, code: f.code.value }, t); }).then(load).then(function () { show(); note(app.querySelector("[data-link] [data-note]"), f.dataset.email + " is now connected. Any purchases on it are in My programmes."); }).catch(function (x) { busy(b); note(n, x.message || "Please try again.", true); });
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
    Promise.all([load(), feed()]).then(function () { show(); }).catch(function (e) {
      started = ""; if (/JWT|expired/i.test(e.message || "")) { sb.auth.signOut({ scope: "local" }); return; }
      app.innerHTML = '<p class="sd-wait">We could not open your dashboard just now.<br><button class="sd-link" type="button" onclick="location.reload()">Try again</button> or <a href="' + WA + '">WhatsApp us</a>.</p>';
    });
  }
  sb.auth.onAuthStateChange(function (ev, s) { if (ev === "INITIAL_SESSION" || ev === "SIGNED_IN" || ev === "SIGNED_OUT") setTimeout(function () { begin(s); }, 0); });
})();
