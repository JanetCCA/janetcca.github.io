// CCA student dashboard (/dashboard/ and /account/).
// Everything shown comes from one database call, student_portal(), which returns only what this person may see.
(function () {
  "use strict";
  var API = "https://ooffjecrfouhrlttonft.supabase.co", KEY = "sb_publishable_K_32ngC-3_0HFFkRdzMVIA_qmb2w7wh";
  var app = document.getElementById("app");
  if (!app) return;
  if (!window.supabase) { var ld0 = document.getElementById("ld"); if (ld0) ld0.remove(); app.innerHTML = '<p class="sd-wait">We could not open your dashboard. Please check your connection and refresh the page.</p>'; return; }
  var sb = window.supabase.createClient(API, KEY, { auth: { flowType: "implicit", persistSession: true, detectSessionInUrl: true } });
  var WA = "https://wa.me/254768550050", MAIL = "hello@confidentcreatoracademy.com", TZ = "Africa/Nairobi";
  var hashErr = /error_description=([^&]+)/.exec(location.hash), viewAs = new URLSearchParams(location.search).get("as");
  var D = null, ORG = null, T = null, U = null, F = { programmes: [], articles: [] }, me = null, shell = false, MODE = "student", photo = "", prefsOpen = false, prev = "";
  try { if (localStorage.getItem("cca-mode") === "client") MODE = "client"; } catch (e) { /* student */ }
  var root = document.documentElement, quiet = root.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ── small helpers ──
  function h(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function url(u) { return /^(https:\/\/|\/(?!\/))/.test(u || "") ? h(u) : "#"; }
  function kes(n) { return "KES " + Number(n || 0).toLocaleString("en-KE"); }
  function when(d, o) { return new Intl.DateTimeFormat("en-GB", Object.assign({ timeZone: TZ }, o)).format(new Date(d)); }
  function dayOf(d) { return when(d, { day: "numeric", month: "short", year: "numeric" }); }
  function longDay(d) { return when(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(",", ""); }
  function time(d) { return when(d, { hour: "numeric", minute: "2-digit", hour12: true }).replace(/\s?([ap])m/i, function (m, a) { return " " + a.toUpperCase() + "M"; }); }
  function key(d) { return when(d, { year: "numeric", month: "2-digit", day: "2-digit" }); }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
  // Every session shows its full date, start and end time.
  function slot(s) { return longDay(s.starts_at) + ", " + time(s.starts_at) + " to " + time(s.ends_at) + " EAT"; }
  function names(t) { var i = String(t || "").indexOf(":"); return i > 0 ? [t.slice(0, i).trim(), t.slice(i + 1).trim()] : [t || "Programme", ""]; }
  var P = {
    wallet: '<rect x="3.5" y="6.5" width="17" height="12.5" rx="2.5"/><path d="M3.5 10.500h17M15 15h2.500"/>', cal: '<rect x="4" y="5.500" width="16" height="14" rx="2.500"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4M12 12.500v4M10 14.500h4"/>',
    home: '<path d="M4 11.2 12 4.5l8 6.7V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>', prog: '<path d="M12 6.8C10.2 5.4 7.6 5 4 5v13c3.6 0 6.2.4 8 1.8 1.800-1.400 4.400-1.800 8-1.800V5c-3.600 0-6.200.4-8 1.800zM12 6.800v13"/>',
    live: '<rect x="3.500" y="6.500" width="11.500" height="11" rx="2.500"/><path d="m15 10.500 5.500-3v9l-5.500-3"/>', bell: '<path d="M6.500 16.500V11a5.500 5.500 0 0 1 11 0v5.500l1.500 1.500H5zM10 20.500h4"/>',
    cert: '<circle cx="12" cy="9.500" r="5.500"/><path d="m8.800 14.200-1.300 6.300 4.500-2.500 4.500 2.500-1.300-6.300"/>', set: '<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20c1-4 4-6 7.500-6s6.500 2 7.500 6"/>',
    help: '<circle cx="12" cy="12" r="8.500"/><path d="M9.600 9.600a2.500 2.500 0 1 1 3.600 2.200c-.8.400-1.200.9-1.200 1.900M12 16.700v.1"/>', more: '<path d="M5.500 12h.01M12 12h.01M18.500 12h.01" stroke-width="3.200"/>',
    out: '<path d="M14 4.500H6.500a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1H14M10.500 12H20m-3-3.500 3.500 3.500-3.500 3.500"/>', site: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5.500 5 11.500 0 17-5-5.500-5-11.500 0-17z"/>',
    client: '<rect x="4" y="7.500" width="16" height="11.500" rx="2"/><path d="M9 7.500V5h6v2.500M4 12.500h16"/>', moon: '<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4 7 7 0 0 0 20 14.500z"/>',
    list: '<path d="M8.500 6.500H20M8.500 12H20M8.500 17.500H20M4 6.500h.01M4 12h.01M4 17.500h.01" />', back: '<path d="M19.500 12H5m6-6-6 6 6 6"/>', next: '<path d="m9.500 5.500 6.500 6.500-6.500 6.500"/>', clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>', org: '<path d="M4.500 20V5.500h9V20M13.500 10h6v10M3 20h18M7.500 9h3M7.500 12.500h3M7.500 16h3M16.500 13.500v.1M16.500 16.500v.1"/>', lock: '<rect x="5.500" y="10.500" width="13" height="9.500" rx="2"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400"/>', menu: '<path d="M4 7h16M4 12h16M4 17h10"/>', play: '<path d="M8 5.500v13l10.500-6.500z"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    camera: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.300"/>', star: '<path d="M12 3.500l2.600 5.300 5.900.9-4.300 4.100 1 5.800L12 16.800 6.800 19.600l1-5.800L3.500 9.700l5.900-.9z"/>', bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.500 10.900c.6.500 1 1.200 1 2.100h5c0-.9.400-1.600 1-2.100A6 6 0 0 0 12 3z"/>',
    masterclass: '<path d="M3 9.500 12 5l9 4.500-9 4.500zM7 11.800v4.200c3 2.300 7 2.300 10 0v-4.200"/>', offer: '<path d="M4 4.500h7.500L20 13l-7 7-8.500-8.500zM8.300 8.300v.1"/>', event: '<path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>', news: '<path d="M4 10v4h3l7 4V6l-7 4zM17 9a4 4 0 0 1 0 6"/>', blog: '<path d="m4 20 1-4L16 5l3 3L8 19z"/>',
    event2: '<path d="M4 5h16v10.500H4zM12 15.500V20M8.500 20h7M8 11.500l2.500-2.500 2 2L16 8"/>',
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
    lift(); var ft = document.querySelector("[data-foot]"); if (ft) ft.hidden = true; stepEmail(); if (msg) note(app.querySelector("[data-note]"), msg, bad);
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

  // ── sign-in security: two-step verification and signed-in devices ──
  function device(a) {
    a = a || "";
    var k = /iPhone/.test(a) ? "iPhone" : /iPad/.test(a) ? "iPad" : /Android/.test(a) ? (/Mobile/.test(a) ? "Android phone" : "Android tablet") : /Windows/.test(a) ? "Windows computer" : /Macintosh/.test(a) ? "Mac" : /CrOS/.test(a) ? "Chromebook" : /Linux/.test(a) ? "Linux computer" : "Unknown device";
    var b = /Edg/.test(a) ? "Edge" : /OPR|Opera/.test(a) ? "Opera" : /SamsungBrowser/.test(a) ? "Samsung Internet" : /Firefox|FxiOS/.test(a) ? "Firefox" : /Chrome|CriOS/.test(a) ? "Chrome" : /Safari/.test(a) ? "Safari" : "";
    return k + (b ? ", " + b : "");
  }
  function country(c) { if (!c) return ""; try { return new Intl.DisplayNames(["en"], { type: "region" }).of(c); } catch (e) { return c; } }
  function appOn(r) { return ((r.data && r.data.all) || []).filter(function (f) { return f.factor_type === "totp" && f.status === "verified"; })[0]; }
  function codeForm(label, btn) { return '<form class="sd-form"><div data-note></div><label>' + label + '<input class="is-code" name="code" required inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]{6,7}" title="The 6 numbers in your app" maxlength="7"></label><button class="sd-btn" type="submit">' + btn + "</button></form>"; }
  // Checks the app's code. "ok" runs only when it is right.
  function onCode(f, id, ok, hint) {
    f.onsubmit = function (e) {
      e.preventDefault(); var b = f.querySelector("button"), n = f.querySelector("[data-note]"); busy(b, "Checking…"); note(n, "");
      sb.auth.mfa.challengeAndVerify({ factorId: id, code: f.code.value.replace(/\D/g, "") }).then(function (r) { if (r.error) { busy(b); f.code.select(); return note(n, hint || "That code did not work. Codes change every 30 seconds, so type the newest one.", true); } ok(); });
    };
  }
  function security(jump, said) {
    if (D.preview) return;
    Promise.all([sb.auth.mfa.listFactors(), sb.rpc("my_devices")]).then(function (x) {
      var box = app.querySelector("[data-security]"); if (!box) return;
      if (x[0].error || x[1].error) { box.innerHTML = '<h2>Sign-in security</h2><p class="sd-mute">We could not load this just now. Please refresh the page.</p>'; return; }
      var on = appOn(x[0]), L = x[1].data, half = pend(); if (half && (on || !x[0].data.all.some(function (f) { return f.id === half.id; }))) { pend(null); half = null; }
      box.innerHTML = '<h2>Sign-in security</h2><div data-secnote></div><h3 style="margin-top:14px">Two-step verification ' + (on ? '<span class="sd-tag is-good">On</span>' : '<span class="sd-tag">Off</span>') + '</h3><div data-two><p class="sd-mute">' +
        (on ? "After you sign in with <b>" + h(me) + "</b>, we also ask for a code from the app on your phone." : "A second lock for your account. After you sign in with <b>" + h(me) + "</b>, we also ask for a 6-number code from an app on your phone. So someone who gets into your email still cannot get in here.") + "</p>" +
        (D.emails.length > 1 ? '<p class="sd-mute sd-small">You have more than one sign-in email. Each one has its own switch, so sign in with the others and turn it on there too.</p>' : "") +
        '<p class="sd-row"><button class="sd-btn' + (on ? " sd-btn--line" : "") + '" type="button" data-turn>' + (on ? "Turn off" : "Turn on") + '</button></p></div><h3 style="margin-top:26px">Where you are signed in</h3><ul class="sd-list">' +
        L.map(function (d) { return "<li><span><b>" + h(device(d.agent)) + '</b><br><span class="sd-mute sd-small">' + h([country(d.country), d.ip ? "IP address " + d.ip : ""].filter(Boolean).join(" · ")) + "<br>Signed in " + dayOf(d.signed_in) + (d.current ? "" : " · Last active " + dayOf(d.last) + ", " + time(d.last) + " EAT") + '</span></span><span class="sd-listgo">' + (d.current ? '<span class="sd-tag is-good">This device</span>' : '<button class="sd-link is-bad" type="button" data-kick="' + h(d.id) + '">Sign out</button>') + "</span></li>"; }).join("") + "</ul>" +
        (L.length > 1 ? '<p class="sd-row"><button class="sd-btn sd-btn--line" type="button" data-kick="">Sign out everywhere else</button></p>' : "") +
        '<p class="sd-mute sd-small">An IP address is the number of the internet connection used. The country is a best guess from it, and appears once that device has opened the dashboard. If you do not recognise a device, sign it out and turn on two-step verification.</p>';
      if (said) note(box.querySelector("[data-secnote]"), said); if (jump || said) box.scrollIntoView({ block: "start", behavior: quiet ? "auto" : "smooth" });
      box.querySelectorAll("[data-kick]").forEach(function (b) { b.onclick = function () {
        var one = b.dataset.kick; ask(one ? "Sign out this device?" : "Sign out everywhere else?", "Whoever is using it will need to sign in again. This device stays signed in.", "Yes, sign out", "Cancel").then(function (y) { if (!y) return; busy(b, "One moment…"); sb.rpc("sign_out_device", one ? { p_id: one } : {}).then(function (r) { if (r.error) { busy(b); return note(box.querySelector("[data-secnote]"), "That did not work. Please try again.", true); } security(false, one ? "That device is signed out." : "Every other device is signed out."); }); });
      }; });
      if (half) drawSetUp(box, half);
      else box.querySelector("[data-turn]").onclick = function () {
        var b = this;
        if (!on) { busy(b, "One moment…"); return setUp(box, x[0].data.all); }
        ask("Turn off two-step verification?", "Your account will open with only your email code, password or Google.", "Yes, turn it off", "Keep it on").then(function (y) { if (!y) return; busy(b, "One moment…"); sb.auth.mfa.unenroll({ factorId: on.id }).then(function (r) { if (r.error) { busy(b); return note(box.querySelector("[data-secnote]"), "That did not work. Please try again.", true); } sb.auth.refreshSession().then(function () { security(false, "Two-step verification is off."); }); }); });
      };
    });
  }
  // The setup in progress is kept in this tab, so going to the phone app and back never starts a new one.
  function pend(v) { try { if (v === undefined) { var p = JSON.parse(sessionStorage.getItem("cca-2step")); return p && now() - p.at < 1800000 ? p : null; } if (v) sessionStorage.setItem("cca-2step", JSON.stringify(v)); else sessionStorage.removeItem("cca-2step"); } catch (e) { /* this page only */ } return null; }
  function setUp(box, old) {
    // Half-finished attempts are cleared first. Each setup gets its own name, so an old entry in the phone app is easy to spot.
    var label = "CCA " + time(new Date().toISOString()).replace(":", ".");
    Promise.all(old.filter(function (f) { return f.status !== "verified"; }).map(function (f) { return sb.auth.mfa.unenroll({ factorId: f.id }); })).then(function () {
      return sb.auth.mfa.enroll({ factorType: "totp", issuer: label, friendlyName: "Phone app" });
    }).then(function (r) {
      if (r.error) { note(box.querySelector("[data-secnote]"), "We could not start that just now. Please try again.", true); return busy(box.querySelector("[data-turn]")); }
      var t = r.data.totp, p = { id: r.data.id, uri: t.uri, secret: t.secret, svg: t.qr_code.replace(/^data:image\/svg\+xml;utf-8,/, ""), label: label, at: now() };
      pend(p); drawSetUp(box, p);
    });
  }
  function drawSetUp(box, p) {
    var two = box.querySelector("[data-two]");
    two.innerHTML = '<p class="sd-msg">Finish all three steps here, on this device. Starting again, or starting on another device, cancels this one.</p><ol class="sd-steps"><li><h3>Open an authenticator app</h3><p class="sd-mute">On iPhone, use the Passwords app you already have. On Android, get Google Authenticator from the Play Store. Both are free.</p></li><li><h3>Add CCA to it</h3><p class="sd-mute">Using this on your phone?</p><p class="sd-row"><a class="sd-btn" href="' + h(p.uri) + '">Add to my app</a></p><p class="sd-mute" style="margin-top:12px">On a computer? Scan this with the app.</p><img class="sd-qr" alt="Square code to scan with your authenticator app" width="190" height="190" src="data:image/svg+xml;utf-8,' + encodeURIComponent(p.svg) + '"><p class="sd-mute sd-small">If neither works, choose "enter a setup key" in the app and type this. Never share it.<br><b style="overflow-wrap:anywhere">' + h(p.secret) + '</b> <button class="sd-link" type="button" data-copy="' + h(p.secret) + '">Copy</button></p></li><li><h3>Type the code it shows</h3><p>In your app, use the entry named <b>' + h(p.label) + '</b>. If you see older CCA entries, delete them. They no longer work.</p>' + codeForm("6-number code", "Turn it on") + '</li></ol><p class="sd-row"><button class="sd-link" type="button" data-stop>Cancel</button></p>' + '<p class="sd-mute sd-small"><a href="/blog/protect-your-cca-account-two-step-verification/" target="_blank">Read the full guide</a></p>';
    onCode(two.querySelector("form"), p.id, function () { pend(null); security(false, "Two-step verification is on. Your other devices will need to sign in again, with the new code."); },
      "That code did not work. Check that it is from the entry named " + p.label + ", and type the newest code. It changes every 30 seconds. Your phone's date and time should be set to automatic.");
    two.querySelector("[data-stop]").onclick = function () { pend(null); sb.auth.mfa.unenroll({ factorId: p.id }).then(function () { security(); }); };
  }
  // Signed in with an email code, password or Google, but two-step is on: ask for the app's code before opening anything.
  function stepApp(session) {
    door(); var b = app.querySelector("[data-box]");
    b.innerHTML = '<h2>One more step</h2><p>Open the authenticator app on your phone and type the 6-number code for <b>CCA</b>.</p>' + codeForm("Code from your app", "Open my dashboard") + '<p class="sd-row"><button class="sd-link" type="button" data-leave>Use another email</button></p><p class="sd-mute sd-small">Lost your phone? <a target="_blank" rel="noopener" href="' + WA + "?text=" + encodeURIComponent("Hi Janet, I lost the phone with my CCA sign-in codes. My account email is " + me + ".") + '">WhatsApp us</a>. We check it is you, then let you back in.</p>';
    b.querySelector("[data-leave]").onclick = function () { sb.auth.signOut({ scope: "local" }); };
    sb.auth.mfa.listFactors().then(function (r) { var f = appOn(r); if (!f) { sb.auth.signOut({ scope: "local" }); return; } onCode(b.querySelector("form"), f.id, function () { started = ""; sb.auth.getSession().then(function (x) { begin(x.data.session); }); }); b.querySelector("input").focus(); });
  }

  // ── what the pages need to know ──
  function now() { return Date.now(); }
  function sessions() {
    var out = []; D.programmes.concat(D.free).forEach(function (p) { p.sessions.forEach(function (s) { out.push(Object.assign({ p: p }, s)); }); });
    return out.sort(function (a, b) { return new Date(a.starts_at) - new Date(b.starts_at); });
  }
  function state(s) { var t = now(); return s.status === "cancelled" ? "cancelled" : t > +new Date(s.ends_at) ? "past" : t >= +new Date(s.starts_at) - 15 * 60000 ? "live" : "next"; }
  // Shop resources are kept apart from programmes, so either can grow without crowding the other.
  function isShop(p) { return p.kind === "resource"; }
  function joined() { return D.programmes.filter(function (p) { return !isShop(p); }); }
  function shop() { return D.programmes.filter(isShop); }
  function certState(c) { return c.state || "valid"; }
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
  function item(n) { return '<a href="#/' + n[0] + '" data-nav="' + n[0] + '">' + ico(n[2]) + "<span>" + n[1] + "</span>" + (n[0] === "announcements" ? '<span class="sd-count" data-unread hidden></span>' : "") + "</a>"; }
  function more() { return (shop().length ? [["resources", "My resources", "template"]] : []).concat(D.free.length ? [["free", "Free resources", "bonus"]] : [], [["help", "Help", "help"]]); }
  function tabsFor() { return MODE === "client" ? [["", "My projects", "client"], ["announcements", "Announcements", "bell"], ["help", "Help", "help"]] : NAV.concat(more()); }
  function frame() {
    var main = tabsFor().filter(function (n) { return n[0] !== "announcements"; }), mine = [["payments", "Payments", "wallet"], ["settings", "Settings", "set"]]; var ft = document.querySelector("[data-foot]"); if (ft) ft.hidden = false;
    app.innerHTML = '<header class="sd-topbar"><div class="sd-bar"><a class="sd-logo" href="/" aria-label="Go to the CCA website" title="Go to the CCA website">' + logo() + '</a><nav class="sd-links" aria-label="Dashboard">' + main.map(item).join("") + "</nav>" +
      '<a class="sd-bal" href="#/payments" data-bal hidden></a><button class="sd-iconbtn" type="button" data-mode></button><a class="sd-iconbtn sd-bell" href="#/announcements" aria-label="Announcements" title="Announcements">' + ico("bell") + '<span class="sd-count" data-unread hidden></span></a>' +
      '<details class="sd-me"><summary aria-label="Your account">' + face() + '</summary><div><p><b data-who></b><span data-mail></span></p>' + mine.map(item).join("") + '<button type="button" data-out>' + ico("out") + '<span>Sign out</span></button></div></details><button class="sd-menubtn" type="button" data-menu aria-expanded="false">Menu</button></div></header>' +
      '<section class="page-top sd-banner"><div class="wrap"><p class="sd-eyebrow">My CCA Dashboard<span aria-hidden="true">·</span><b>' + (MODE === "client" ? "Client" : "Student") + '</b></p><h1><span data-h1></span></h1><p class="sd-lead" data-lead></p><div data-facts></div></div></section>' +
      '<main class="sd-main"><div class="sd-view" tabindex="-1"></div></main>' +
      '<nav class="sd-bottom" aria-label="Dashboard shortcuts">' + (MODE === "client" ? [["", "Projects", "client"], ["announcements", "News", "bell"], ["help", "Help", "help"], ["settings", "Settings", "set"]] : [["", "Home", "home"], ["programmes", "Programmes", "prog"], ["sessions", "Sessions", "live"], ["certificates", "Certificates", "cert"]]).map(item).join("") + "</nav>";
    shell = true; modeMark();
    if (!document.querySelector("script[data-alive]")) { var a = document.createElement("script"); a.src = "/assets/js/alive.js?v=19"; a.dataset.alive = "1"; document.body.appendChild(a); }
  }
  function modeMark() { var m = app.querySelector("[data-mode]"), dark = root.getAttribute("data-theme") === "dark"; if (m) { m.innerHTML = ico(dark ? "sun" : "moon"); m.setAttribute("aria-label", dark ? "Switch to light" : "Switch to dark"); m.title = dark ? "Light" : "Dark"; } }
  // The same full-screen menu as the website, on phones
  function sheet() {
    var s = document.createElement("div"); s.className = "sd-menu"; s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true"); s.setAttribute("aria-label", "Menu");
    s.innerHTML = '<div class="sd-menu__top"><span>My CCA Dashboard</span><button type="button" data-shut>Close menu</button></div><nav>' + tabsFor().concat([["payments", "Payments", "wallet"], ["settings", "Settings", "set"]]).map(item).join("") + '<button type="button" data-tone>Switch to ' + (document.documentElement.dataset.theme === "dark" ? "light" : "dark") + ' mode</button><button type="button" data-out>Sign out</button></nav>';
    app.appendChild(s); root.classList.add("menu-open"); marks(); s.querySelector("[data-shut]").focus();
    function shut() { s.remove(); root.classList.remove("menu-open"); document.removeEventListener("keydown", esc); } function esc(e) { if (e.key === "Escape") shut(); }
    document.addEventListener("keydown", esc);
    s.onclick = function (e) { if (e.target.closest("[data-shut],a,button")) shut(); };
  }
  // A small pop-up question. Resolves true only when the person says yes.
  function ask(q, text, yes, no) {
    return new Promise(function (ok) {
      var d = document.createElement("dialog"), back = document.activeElement; d.className = "sd-ask"; d.setAttribute("aria-label", q);
      d.innerHTML = "<h2>" + h(q) + "</h2><p>" + h(text) + '</p><div class="sd-row"><button class="sd-btn" type="button" value="1">' + h(yes) + '</button><button class="sd-btn sd-btn--line" type="button" autofocus>' + h(no) + "</button></div>";
      app.appendChild(d); d.addEventListener("close", function () { d.remove(); if (back && back.isConnected) back.focus(); ok(d.returnValue === "1"); });
      d.onclick = function (e) { if (e.target === d) d.close(""); var b = e.target.closest("button"); if (b) d.close(b.value); }; d.showModal();
    });
  }
  function marks() {
    var r = route()[0], n = unread();
    app.querySelectorAll("[data-nav]").forEach(function (a) { if (a.dataset.nav === r) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    app.querySelectorAll("[data-unread]").forEach(function (b) { b.textContent = n; b.hidden = !n; }); var bell = app.querySelector(".sd-bell"); if (bell) bell.classList.toggle("has-new", n > 0);
    var w = app.querySelector("[data-who]"); if (w) { w.textContent = D.student.full_name || "Student"; app.querySelector("[data-mail]").textContent = D.preview ? "Preview" : me; }
    balChip(); var me0 = app.querySelector(".sd-me"); if (me0) me0.open = false;
  }

  // ── pieces ──
  function sessionCard(s, showProg, here) {
    var st = state(s), go = "";
    if (st === "live" || st === "next") go = s.meet_url ? '<a class="sd-btn' + (st === "live" ? "" : " sd-btn--line") + '" href="' + url(s.meet_url) + '" target="_blank" rel="noopener">' + (st === "live" ? "Join now" : "Google Meet link") + "</a>" : '<span class="sd-mute sd-small">Joining link coming soon</span>';
    if (st === "past") go = s.replay_url ? '<a class="sd-btn" href="#/programmes/' + h(s.p.slug) + "/" + s.id + '">Watch replay</a>' : '<span class="sd-mute sd-small">Replay coming soon</span>';
    if (st !== "cancelled" && !here) go += '<a class="sd-more" href="#/programmes/' + h(s.p.slug) + "/" + s.id + '">' + (st === "past" ? "Open the lesson" : "Open the lesson page") + "</a>";
    return '<article class="sd-card sd-ses"><div class="sd-date">' + when(s.starts_at, { weekday: "short" }) + "<b>" + when(s.starts_at, { day: "numeric" }) + "</b>" + when(s.starts_at, { month: "short" }) + "</div><div>" +
      (st === "live" ? '<span class="sd-tag is-good">Happening now</span>' : st === "cancelled" ? '<span class="sd-tag is-warn">Cancelled</span>' : key(s.starts_at) === key(now()) && st === "next" ? '<span class="sd-tag is-good">Today</span>' : "") +
      "<h3>" + h(s.title) + '</h3><p class="sd-mute">' + slot(s) + (showProg ? " · " + h(names(s.p.title)[0]) : "") + "</p>" + (s.description ? '<p class="sd-mute sd-small">' + h(s.description) + "</p>" : "") + '</div><div class="sd-ses__go">' + go + "</div></article>";
  }
  var RES = { replay: "Watch", workbook: "Open workbook", notes: "Download notes", slides: "Download slides", template: "Open template", bonus: "Open", community: "Join on WhatsApp", link: "Open" };
  function resCard(r) { return '<article class="sd-card sd-res">' + ico({ notes: "blog", slides: "event2" }[r.kind] || r.kind) + "<div><h3>" + h(r.title) + "</h3>" + (r.description ? '<p class="sd-mute sd-small">' + h(r.description) + "</p>" : "") + "</div>" + (r.file_path ? '<button class="sd-btn sd-btn--line" type="button" data-file="' + h(r.file_path) + '">Download</button>' : '<a class="sd-btn sd-btn--line" href="' + url(r.url) + '" target="_blank" rel="noopener">' + (RES[r.kind] || "Open") + "</a>") + "</article>"; }
  function player(u, t, id) {
    var m, v, list; try { var x = new URL(u), host = x.hostname.replace(/^(www|m)\./, ""); list = x.searchParams.get("list"); v = x.searchParams.get("v") || (host === "youtu.be" ? x.pathname.slice(1) : (/^\/(?:live|embed)\/([\w-]+)/.exec(x.pathname) || [])[1]);
      if (host !== "youtube.com" && host !== "youtu.be") return '<p><a class="sd-btn" href="' + url(u) + '" target="_blank" rel="noopener">Watch the recording</a></p>'; if (v && /^[\w-]+$/.test(v)) m = v + (list ? "?list=" + encodeURIComponent(list) : ""); else { v = ""; if (list) m = "videoseries?list=" + encodeURIComponent(list); } } catch (e) { return ""; }
    var at = id ? spot(id) : 0;
    return m ? '<div class="sd-video" data-video="' + h(m) + '" data-open="' + url(u) + '" data-unit="' + h(id || "") + '">' + (v ? thumb(v, true) : "") + '<button type="button" data-play aria-label="Play ' + h(t || "the recording") + '">' + ico("play") + (at ? "<span>Continue from " + clock(at) + "</span>" : "") + "</button></div>" : "";
  }
  function spot(id) { try { return +localStorage.getItem("cca-at-" + id) || 0; } catch (e) { return 0; } }
  function keep(id, t) { try { if (t) localStorage.setItem("cca-at-" + id, String(Math.floor(t))); else localStorage.removeItem("cca-at-" + id); } catch (e) { /* not remembered */ } }
  function clock(t) { var a = Math.floor(t / 3600), b = Math.floor(t / 60) % 60, c = ("0" + Math.floor(t % 60)).slice(-2); return a ? a + ":" + ("0" + b).slice(-2) + ":" + c : b + ":" + c; }
  function vid(u) { var m = /(?:youtu\.be\/|[?&]v=|\/live\/|\/embed\/)([\w-]{6,})/.exec(u || ""); return m ? m[1] : ""; }
  function thumb(v, big) { return v ? '<img class="sd-thumb" src="https://i.ytimg.com/vi/' + h(v) + (big ? "/maxresdefault.jpg" : "/hqdefault.jpg") + '" alt="" loading="' + (big ? "eager" : "lazy") + '" referrerpolicy="no-referrer">' : ""; }
  function rich(t) {
    var out = "", list = false; String(t || "").split(/\n/).forEach(function (l) { l = l.trim(); var b = /^[-•*]\s+(.*)/.exec(l); if (b) { out += (list ? "" : "<ul>") + "<li>" + h(b[1]) + "</li>"; list = true; return; } if (list) { out += "</ul>"; list = false; } if (l) out += /:$/.test(l) ? "<h3>" + h(l.slice(0, -1)) + "</h3>" : "<p>" + h(l) + "</p>"; });
    return out + (list ? "</ul>" : "");
  }
  function progress(p) {
    var A = units(p).filter(function (u) { return u.video; }), n = A.filter(function (u) { return isDone(p, u); }).length; if (!A.length) return "";
    return '<div class="sd-progress"><div class="sd-meter" role="img" aria-label="' + n + " of " + A.length + ' done"><span style="width:' + Math.round(n / A.length * 100) + '%"></span></div><p class="sd-mute sd-small">' + (n === A.length ? "All lessons done. Well done." : n + " of " + A.length + " lessons done") + "</p></div>";
  }
  function path(p, u) { return "#/programmes/" + h(p.slug) + (u ? "/" + u.id : ""); }
  function unitTime(u) { return u.minutes ? mins(u.minutes) : u.s ? slot(u.s) + (u.video ? " · Replay ready" : "") : ""; }
  function lessonRow(p, u, i, now1) { var d = isDone(p, u); return '<li><a href="' + path(p, u) + '"' + (now1 ? ' aria-current="true"' : "") + (d ? ' class="is-done"' : "") + '><i>' + (d ? ico("check") : i + 1) + "</i><span><b>" + h(u.label) + "</b>" + (u.title ? "<span>" + h(u.title) + "</span>" : "") + (u.s && u.notes ? "<em>" + h(u.notes) + "</em>" : "") + "<small>" + h(unitTime(u)) + "</small></span></a></li>"; }
  function cover(p) { var L = p.lessons ? units(p).filter(function (u) { return vid(u.video); }) : [], c = L[1] || L[0], a = art(p.list ? p : site(p)); return '<div class="sd-hero__pic">' + (a || (c ? thumb(vid(c.video), true) : "") + '<img class="sd-hero__logo" src="' + h(app.dataset.logoDark) + '" alt="">') + "</div>"; }
  function teacher(big) { var t = F.teacher || { name: "Janet Gathuru", bio: "" }; return '<div class="sd-teach' + (big ? " is-big" : "") + '"><img src="/assets/img/janet-small.webp" alt="" width="240" height="240" loading="lazy"><p>' + (big ? "" : "<span>Taught by</span> ") + "<b>" + h(t.name) + "</b><small>Founder and CEO of Confident Creator Academy (CCA)</small>" + (big && t.bio ? "<span>" + h(t.bio) + "</span>" : "") + "</p></div>"; }
  function stats(a) { a = a.filter(function (x) { return x[1]; }); return a.length ? '<dl class="sd-stats">' + a.map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + x[1] + "</dd></div>"; }).join("") + "</dl>" : ""; }
  function panelOf(x) { return '<div class="sd-panelbox">' + x + "</div>"; }
  function ticks(a) { return '<ul class="sd-ticks">' + a.filter(Boolean).map(function (x) { return "<li>" + ico("check") + "<span>" + h(x) + "</span></li>"; }).join("") + "</ul>"; }
  // "About this programme". An empty line starts a new block and its first line is the heading. "Part 1: ..." makes a part card, "- ..." a choice.
  function about(t) {
    var B = String(t).trim().split(/\n\s*\n/).map(function (b) { return b.split("\n").map(function (l) { return l.trim(); }).filter(Boolean); });
    if (B.length < 2) return '<p class="sd-big">' + h(t) + "</p>";
    var parts = "", rest = "";
    B.forEach(function (L) {
      var m = /^Part (\d+):\s*(.+)$/i.exec(L[0]), T = L.slice(1).filter(function (l) { return l[0] !== "-"; }), C = L.filter(function (l) { return l[0] === "-"; }).map(function (l) { return l.slice(1).trim().split("|"); });
      if (m) parts += '<li><i aria-hidden="true">' + m[1] + "</i><div><small>Part " + m[1] + "</small><h3>" + h(m[2]) + "</h3>" + (T.length > 1 ? "<b>" + h(T.shift()) + "</b>" : "") + "<p>" + h(T.join(" ")) + "</p></div></li>";
      else rest += '<div class="sd-brand"><h3>' + h(L[0]) + "</h3><p>" + h(T.join(" ")) + "</p>" + (C.length ? "<ul>" + C.map(function (c) { return "<li><b>" + h(c[0].trim()) + "</b>" + (c[1] ? "<span>" + h(c[1].trim()) + "</span>" : "") + "</li>"; }).join("") + "</ul>" : "") + "</div>";
    });
    return '<div class="sd-about">' + (parts ? '<ol class="sd-parts">' + parts + "</ol>" : "") + rest + "</div>";
  }
  function sec(a, b) { return "<section><h2>" + a + "</h2>" + b + "</section>"; }
  function others(skip) {
    var own = D.programmes.concat(D.free).filter(function (p) { return p.open && p.slug !== skip; }), ex = explore().filter(function (p) { return p.slug !== skip; });
    return own.length || ex.length ? '<section class="sd-moreband"><h2>More from CCA</h2>' + ex.map(function (p) { return promo(p, true); }).join("") + (own.length ? '<div class="sd-progs">' + own.map(progCard).join("") + "</div>" : "") + "</section>" : "";
  }
  function site(p) { return F.programmes.filter(function (x) { return p.title.toLowerCase().indexOf(x.title.toLowerCase()) === 0; })[0] || null; }
  function art(x) { return x && x.image ? '<img class="sd-art" src="' + url(x.image) + '" alt="' + h(x.imageAlt) + '" width="1600" height="900">' : ""; }
  function earlyOn(p) { return p.early && +new Date(p.early.ends) > now(); }
  function early(p) { return earlyOn(p) ? '<div class="sd-early" data-offer><div><b>Early bird ' + h(p.early.price) + "</b><span>First " + h(p.early.seats) + " seats or until " + when(p.early.ends, { day: "numeric", month: "long" }) + ", whichever comes first. Then " + h(p.early.then) + '.</span></div><div class="sd-clock" data-until="' + h(p.early.ends) + '" role="timer" aria-label="Time left at the early bird price"></div></div>' : ""; }
  function regBtn(p, words) { return p.checkout ? '<a class="sd-btn" href="' + url(p.checkout) + '" target="_blank" rel="noopener">' + (words || "Register now") + "</a>" : ""; }
  // The programme on sale now. Dates, seats and prices all come from the programme's own details on the website.
  function promo(p, small) {
    return '<section class="sd-promo' + (small ? " is-small" : "") + '" aria-label="' + h(p.title) + ', open for registration"><a class="sd-promo__art" href="#/explore/' + h(p.slug) + '">' + (p.imageArt ? '<img class="sd-art" src="' + url(p.imageArt) + '" alt="">' : art(p)) + '<img class="sd-promo__logo" src="' + h(app.dataset.logoDark) + '" alt="">' + (p.imageArt && p.imageSay.length ? '<span class="sd-promo__say">' + p.imageSay.map(function (x) { return "<span>" + h(x) + "</span>"; }).join(" ") + "</span>" : "") + '</a><div class="sd-promo__in"><p class="sd-open">' + (p.checkout ? "Registration open" : "Coming soon") + "</p><h2>" + h(p.title) + "</h2><p>" + h(p.reach ? "Learn to create content once and use it on LinkedIn, Instagram, Facebook or wherever your clients are. Then bring in enquiries with Meta ads." : p.summary) + '</p><ul class="sd-key"><li><b>' + away(p.starts) + "</b>" + when(p.starts, { weekday: "short", day: "numeric", month: "short" }) + "</li><li><b>" + p.sessions + "</b>live sessions</li>" + (p.seats ? "<li><b>" + p.seats + "</b>seats only</li>" : "") + "</ul>" + early(p) + '<p class="sd-row">' + regBtn(p, "Reserve my seat") + '<a class="sd-btn sd-btn--line" href="#/explore/' + h(p.slug) + '">See what is inside</a></p></div></section>';
  }
  function reach(p) { var r = p && p.reach; return r ? '<section class="sd-reach"><h2>' + h(r.heading) + "</h2><p>" + h(r.text) + '</p><p class="sd-reach__eg">For example, one idea can travel like this:</p><ol>' + r.steps.map(function (x) { return "<li><b>" + h(x.platform) + "</b><span>" + h(x.text) + "</span></li>"; }).join("") + "</ol><p>" + h(r.note) + "</p>" + (r.footnote ? '<p class="sd-reach__foot">* ' + h(r.footnote) + "</p>" : "") + "</section>" : ""; }
  function teachBand() { var t = F.teacher || {}; return '<section class="sd-teacher"><div><img src="/assets/img/janet-portrait.webp" alt="Janet Gathuru" width="640" height="800" loading="lazy"><div><p class="sd-open is-plain">Your teacher</p><h2>' + h(t.name || "Janet Gathuru") + "</h2><p><b>Founder and CEO of Confident Creator Academy (CCA)</b></p><p>" + h(t.about || t.bio || "") + "</p>" + ((t.topics || []).length ? "<ul>" + t.topics.map(function (x) { return "<li>" + h(x) + "</li>"; }).join("") + "</ul>" : "") + '<p class="sd-row"><a class="sd-btn sd-btn--line" href="/about/" target="_blank">More about Janet</a></p></div></div></section>'; }
  function clocks() {
    app.querySelectorAll("[data-until]").forEach(function (b) {
      var left = Math.floor((Date.parse(b.dataset.until) - now()) / 1e3), o = b.closest("[data-offer]"); if (!(left > 0)) { if (o) o.remove(); return; }
      var parts = [[Math.floor(left / 86400), "days"], [Math.floor(left / 3600) % 24, "hours"], [Math.floor(left / 60) % 60, "min"], [left % 60, "sec"]];
      if (!b.children.length) b.innerHTML = parts.map(function (x) { return "<span><b><i></i></b>" + x[1] + "</span>"; }).join("");
      b.querySelectorAll("b").forEach(function (x, i) { var v = ("0" + parts[i][0]).slice(-2); if (x.textContent !== v) x.innerHTML = "<i>" + v + "</i>"; });
    });
  }
  setInterval(clocks, 1000);
  function owned(t) { t = t.toLowerCase(); return D.programmes.some(function (p) { return p.title.toLowerCase().indexOf(t) === 0 && p.status !== "recordings"; }); }
  function explore() { return F.programmes.filter(function (p) { return !owned(p.title) && p.starts && +new Date(p.starts) > now(); }); }


  // On phones and tablets the lesson list stays folded away until it is asked for.
  function small() { return matchMedia("(max-width: 1080px)").matches; }
  // The lesson screen: video, lesson list, notes, resources and discussion together
  function lessonPage(p, u) {
    var A = units(p), i = A.indexOf(A.filter(function (x) { return x.id === u.id; })[0]), pv = A[i - 1], nx = A[i + 1], d = isDone(p, u), R = p.resources.filter(function (r) { return r.unit === u.id; }), hide = false, W = R.concat(p.resources.filter(function (r) { return !r.unit && r.kind !== "replay" && r.kind !== "community"; }));
    if (small()) hide = true; else try { hide = localStorage.getItem("cca-list") === "off"; } catch (e) { /* shown */ }
    U = { p: p, u: u, res: W, tab: U && U.u.id === u.id ? U.tab : "notes", data: U && U.u.id === u.id ? U.data : null };
    return '<div class="sd-room' + (hide ? " is-wide" : "") + '"><div class="sd-room__bar"><a class="sd-iconbtn" href="' + path(p) + '" aria-label="Back to the programme page" title="Back to the programme page">' + ico("back") + "</a><div><b>" + h(names(p.title)[0]) + "</b>" + progress(p) + '</div><button class="sd-btn sd-btn--line" type="button" data-list aria-expanded="' + !hide + '">' + ico("list") + "<span>" + (hide ? "Show lessons" : "Hide lessons") + "</span></button></div>" +
      '<div class="sd-room__main">' + (u.video ? player(u.video, u.label, u.id) : u.s ? sessionCard(u.s, false, true) : '<p class="sd-mute">The video is coming soon.</p>') +
      '<div class="sd-room__head"><div><small>Lesson ' + (i + 1) + " of " + A.length + (unitTime(u) ? " · " + h(unitTime(u)) : "") + "</small><h1>" + h(u.label) + "</h1>" + (u.title ? "<p>" + h(u.title) + "</p>" : "") + '</div><div class="sd-room__go">' + (pv ? '<a class="sd-iconbtn sd-flip" href="' + path(p, pv) + '" aria-label="Previous lesson: ' + h(pv.label) + '">' + ico("next") + "</a>" : "") +
      (u.video ? '<button class="sd-btn sd-btn--line' + (d ? " is-done" : "") + '" type="button" data-done="' + u.id + '" aria-pressed="' + d + '">' + ico("check") + "<span>" + (d ? "Completed" : "Mark complete") + "</span></button>" : "") + (nx ? '<a class="sd-btn" href="' + path(p, nx) + '">Next ' + ico("next") + "</a>" : "") + "</div></div>" +
      '<div class="sd-tabs" role="tablist" aria-label="About this lesson">' + [["notes", "Lesson notes", 0], ["resources", "Resources", W.length], ["talk", "Discussion", 0], ["mine", "My notes", 0]].map(function (x) { return '<button type="button" role="tab" data-ltab="' + x[0] + '" aria-selected="' + (x[0] === U.tab) + '">' + x[1] + (x[0] === "talk" ? " <span data-talkn></span>" : x[2] ? " <span>" + x[2] + "</span>" : "") + "</button>"; }).join("") + '</div><div class="sd-panel" data-panel role="tabpanel"></div></div>' +
      '<aside class="sd-room__list" aria-label="Lessons"><h2>Lessons</h2><ol class="sd-lessons">' + A.map(function (x, k) { return lessonRow(p, x, k, x.id === u.id); }).join("") + "</ol></aside></div>";
  }
  function panel() {
    var b = app.querySelector("[data-panel]"); if (!b || !U) return; var u = U.u, R = U.p.resources.filter(function (r) { return r.unit === u.id; }), rest = U.res.filter(function (r) { return !r.unit; });
    app.querySelectorAll("[data-ltab]").forEach(function (x) { x.setAttribute("aria-selected", String(x.dataset.ltab === U.tab)); });
    var n = U.data ? U.data.comments.length : 0, c = app.querySelector("[data-talkn]"); if (c) c.textContent = n || "";
    if (U.tab === "notes") b.innerHTML = u.notes ? '<div class="sd-notes">' + rich(u.notes) + "</div>" + (R.length ? '<div class="sd-stack">' + R.map(resCard).join("") + "</div>" : "") : '<p class="sd-mute">Notes for this lesson will appear here.</p>';
    if (U.tab === "resources") b.innerHTML = (R.length ? "<h3>For this lesson</h3>" + '<div class="sd-stack">' + R.map(resCard).join("") + "</div>" : "") + (rest.length ? "<h3>" + (rest.every(function (r) { return r.kind === "bonus"; }) ? "Your bonuses" : "For the whole programme") + '</h3><div class="sd-stack">' + rest.map(resCard).join("") + "</div>" : "") || '<p class="sd-mute">Your workbook and resources will appear here.</p>';
    if (U.tab === "mine") b.innerHTML = '<label class="sd-form"><span>Only you can see these. They save by themselves.</span><textarea data-note1 rows="9" maxlength="20000" placeholder="Write what you want to remember">' + h(U.data ? U.data.note : "") + '</textarea></label><p class="sd-mute sd-small" data-saved role="status"></p>';
    if (U.tab === "talk") {
      var all = U.data ? U.data.comments : [], tops = all.filter(function (x) { return !x.parent; });
      var one = function (x) { return '<div class="sd-say' + (x.team ? " is-team" : "") + '"><i>' + h((x.name || "C")[0]) + "</i><div><p><b>" + h(x.name) + "</b> " + (x.team ? '<span class="sd-tag">Teacher</span> ' : "") + '<small class="sd-mute">' + dayOf(x.at) + ", " + time(x.at) + '</small></p><p class="sd-body">' + h(x.body) + "</p><p>" + (x.parent ? "" : '<button class="sd-link" type="button" data-reply="' + x.id + '">Reply</button>') + (x.can_remove ? '<button class="sd-link is-bad" type="button" data-unsay="' + x.id + '">Remove</button>' : "") + "</p></div></div>"; };
      b.innerHTML = '<form class="sd-form" data-form="say"><div data-note></div><label>Ask a question or share what you learned<textarea name="body" rows="3" maxlength="2000" required></textarea><small>People in this programme see your message, first name and last initial.</small></label><div><button class="sd-btn" type="submit">Post</button></div></form><div class="sd-says">' + (tops.length ? tops.slice().reverse().map(function (x) { return "<article>" + one(x) + all.filter(function (y) { return y.parent === x.id; }).map(function (y) { return '<div class="sd-say__re">' + one(y) + "</div>"; }).join("") + '<div data-rebox="' + x.id + '"></div></article>'; }).join("") : '<p class="sd-mute">No messages yet. Be the first to say something.</p>') + "</div>";
    }
  }
  function openUnit() { var id = U.u.id; sb.rpc("open_unit", { p_unit: id }).then(function (r) { if (!U || U.u.id !== id || r.error) return; U.data = r.data; if (U.tab !== "notes" && U.tab !== "resources") panel(); else { var c = app.querySelector("[data-talkn]"); if (c) c.textContent = r.data.comments.length || ""; } }); }
  // What is happening at CCA: the website's open programmes, plus what Janet posts in the Studio
  var TYPES = [["masterclass", "Masterclasses and live classes", "Upcoming class"], ["offer", "Offers", "Offer"], ["event", "Talks and public events", "Event"], ["resource", "New free resources", "Free resource"], ["news", "CCA news", "CCA news"], ["blog", "New articles", "New article"]];
  function typeOf(k) { return TYPES.filter(function (t) { return t[0] === k; })[0]; }
  function prefs() { return '<div class="sd-prefs">' + TYPES.map(function (t) { return '<label class="sd-switch"><input type="checkbox" data-pref="' + t[0] + '"' + (hidden(t[0]) ? "" : " checked") + "><i></i><span>" + t[1] + "</span></label>"; }).join("") + '<p class="sd-mute sd-small">Updates about programmes you joined always show.</p></div>'; }
  function annFrom(a) { return a.audience === "not_joined" ? "Coming up at CCA" : a.programme ? names(a.programme)[0] : "From CCA"; }
  function annCard(a, isNew) { return '<article class="sd-card sd-ann' + (isNew ? " is-new" : "") + '"><span class="sd-tag">' + h(annFrom(a)) + "</span> " + (isNew ? '<span class="sd-tag is-good">New</span> ' : "") + (a.pinned ? '<span class="sd-tag is-warn">Important</span> ' : "") + '<span class="sd-mute sd-small">' + dayOf(a.published_at) + "</span><h3>" + h(a.title) + '</h3><p class="sd-body">' + h(a.body) + "</p>" + (a.link ? '<p class="sd-row"><a class="sd-btn sd-btn--line" href="' + url(a.link) + '"' + (/^\//.test(a.link) ? "" : ' target="_blank" rel="noopener"') + ">" + h(a.link_label || "Open") + "</a></p>" : "") + "</article>"; }
  // A till code already sent and still being checked: no second payment is offered.
  function waiting(p) { return D.purchases.some(function (x) { return x.programme === p.title && x.status === "partial" && (x.payments || []).some(function (t) { return t.kind === "balance" && t.method === "mpesa_manual" && t.status === "pending"; }); }); }
  // Pay to the M-Pesa till without leaving the dashboard: till, name, exact balance, then the code.
  var tillInfo = null;
  function tillPay(id) {
    var p = D.programmes.filter(function (x) { return x.id === id; })[0]; if (!p || !(p.balance > 0)) return;
    var d = document.createElement("dialog"), back = document.activeElement, sent = false; d.className = "sd-ask sd-till"; d.setAttribute("aria-label", "Pay by M-Pesa till");
    d.innerHTML = '<div class="sd-till__top"><button class="sd-till__x" type="button" data-x aria-label="Close">&times;</button><h2>Pay by M-Pesa till</h2><p>' + h(names(p.title)[0]) + '</p></div><div class="sd-till__in"><p class="sd-mute" data-load>Getting the till number…</p></div>';
    app.appendChild(d); d.addEventListener("close", function () { d.remove(); if (sent) load().then(show); else if (back && back.isConnected) back.focus(); });
    d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("[data-x]")) d.close(); var c = e.target.closest("[data-cp]"); if (c && navigator.clipboard) navigator.clipboard.writeText(c.dataset.cp).then(function () { c.textContent = "Copied"; setTimeout(function () { c.textContent = "Copy"; }, 1800); }, function () {}); });
    d.showModal(); var box = d.querySelector(".sd-till__in");
    (tillInfo ? Promise.resolve(tillInfo) : payCall({ action: "till" })).then(function (t) {
      tillInfo = t; var row = function (k, v, c) { return "<div><dt>" + k + "</dt><dd>" + h(v) + (c ? ' <button class="sd-link" type="button" data-cp="' + h(c) + '">Copy</button>' : "") + "</dd></div>"; };
      var me0 = ((D.emails || []).filter(function (x) { return x.current; })[0] || (D.emails || [])[0] || {}).email || "", S = D.student || {}, kept = { name: S.full_name || "", email: me0, phone: S.phone || "", code: "" };
      function details() {
        box.innerHTML = '<dl class="sd-till__dl">' + row("Till number", t.till, t.till) + row("Account name", t.account) + row("Amount to pay", kes(p.balance), String(p.balance)) + '</dl><p class="sd-mute sd-small">On your phone: M-Pesa, Lipa na M-Pesa, Buy Goods and Services.</p><button class="sd-btn" type="button" data-paid>I\'ve completed payment</button>';
        box.querySelector("[data-paid]").onclick = form;
      }
      function form() {
        box.innerHTML = '<form class="sd-form"><label>Full name<input name="name" autocomplete="name" maxlength="100" required value="' + h(kept.name) + '"></label><label>Email address<input name="email" type="email" autocomplete="email" maxlength="150" required value="' + h(kept.email) + '"></label><label>Phone number that paid<input name="phone" type="tel" autocomplete="tel" minlength="9" maxlength="30" required value="' + h(kept.phone) + '"></label><label>M-Pesa transaction code<input name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="14" placeholder="For example SFE4TR9KLM" required value="' + h(kept.code) + '"></label><div data-n></div><button class="sd-btn" type="submit">Confirm my payment</button><button class="sd-link" type="button" data-back>Back to the till number</button></form>';
        var f = box.querySelector("form"), n = f.querySelector("[data-n]"), b = f.querySelector("button"); (kept.name && kept.email && kept.phone ? f.code : f.name).focus();
        var fields = f.elements;
        f.querySelector("[data-back]").onclick = function () { ["name", "email", "phone", "code"].forEach(function (k) { kept[k] = fields[k].value; }); details(); };
        f.onsubmit = function (e) {
          e.preventDefault(); var code = fields.code.value.replace(/\s/g, "").toUpperCase();
          if (!/^(?=.*[0-9])[A-Z0-9]{8,12}$/.test(code)) return note(n, "Please check the code. It is the mix of letters and numbers at the start of your M-Pesa message.", true);
          if (D.preview) return note(n, "This is a preview, so nothing is sent.", true);
          b.disabled = true; note(n, "Sending your details…");
          payCall({ action: "till-code", programme_id: id, code: code, name: fields.name.value.trim(), email: fields.email.value.trim(), phone: fields.phone.value.trim() }).then(function () {
            sent = true; d.setAttribute("aria-label", "We have received your details"); d.querySelector(".sd-till__top h2").textContent = "You're almost there"; d.querySelector(".sd-till__top p").innerHTML = "Here's what happens next.<br>" + h(names(p.title)[0]) + ": " + kes(p.balance);
            box.innerHTML = '<div class="sd-thanks" role="status"><svg viewBox="0 0 48 48" width="56" height="56" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="24" cy="24" r="20"/><path d="m16 25 6 6 11-13"/></svg><h3>Thank you, we\'ve received your details.</h3><p>Your payment is being confirmed. We\'ll email you as soon as it is verified, and your balance updates here in your dashboard.</p><button class="sd-btn" type="button" data-x>Done</button></div>'; d.scrollTop = 0; box.querySelector("[data-x]").focus();
          }, function (x) { b.disabled = false; note(n, x.message, true); });
        };
      }
      details();
    }).catch(function () { box.innerHTML = '<p class="sd-msg is-bad" role="alert">We could not load the till number. Please try again, or use Top Up Balance.</p>'; });
  }
  function balance(p, named) {
    if (!(p.balance > 0)) return "";
    var pct = p.total_fee ? Math.min(100, Math.round(p.amount_paid / p.total_fee * 100)) : 0;
    var closed = p.pay_state === "forfeited", last = p.extended_until || p.grace_ends_at, say = { due: "", grace: "Your payment date has passed. You have a grace period until <b>" + fullTime(last) + "</b>.", extended: "We agreed more time for you, until <b>" + fullTime(last) + "</b>.", review: "Your payment date has passed. Please talk to us about your seat.", forfeited: "The grace period ended on " + fullTime(last) + ", so your reserved seat has been released." }[p.pay_state] || "";
    var by = p.pay_state === "grace" || p.pay_state === "extended" ? last : p.balance_due_at;
    return '<div class="sd-card sd-plancard' + (p.pay_state === "grace" || closed ? " is-late" : "") + '"><h3>Your payment plan' + (named ? ": " + h(names(p.title)[0]) : "") + '</h3><dl class="sd-owed"><div><dt>' + (closed ? "Unpaid balance" : "Balance to pay") + "</dt><dd>" + kes(p.balance) + "</dd></div>" + (closed ? "" : "<div><dt>" + (p.pay_state === "review" ? "Payment date was" : "Pay by") + "</dt><dd>" + (by ? longDay(by) + "<small>" + time(by) + " EAT</small>" : "No date set yet") + "</dd></div>") + '</dl><div class="sd-meter" role="img" aria-label="' + pct + ' percent paid"><span style="width:' + pct + '%"></span></div><p>' + kes(p.amount_paid) + " paid of " + kes(p.total_fee) + ".</p>" + (say ? "<p>" + say + "</p>" : "") + (p.held && !closed ? '<p class="sd-mute">Your seat is reserved. Your joining links, workbook and replays open as soon as your balance is paid.</p>' : "") +
      (waiting(p) && !closed ? '<p class="sd-msg" role="status">We have your M-Pesa code and are confirming it. Your balance updates here once we have checked it, so please don\'t pay again.</p><p class="sd-row">' : closed ? '<p class="sd-row"><a class="sd-btn" target="_blank" rel="noopener" href="' + wa("My seat for " + names(p.title)[0] + " was released and I would like to talk about it.") + '">Talk to us</a>' : '<div data-paynote="' + h(p.id) + '"></div><p class="sd-row"><button class="sd-btn" type="button" data-topup="' + h(p.id) + '">' + ico("wallet") + "Top Up Balance</button>" + (p.pay_state === "due" ? '<a class="sd-btn sd-btn--line" target="_blank" rel="noopener" href="' + wa("I would like to ask for more time to pay my balance for " + names(p.title)[0] + ".") + '">Ask for more time</a>' : "") + '</p><p class="sd-mute sd-small sd-payhow">Pay with M-Pesa or card, secured by Paystack. With M-Pesa, a prompt comes to your phone.</p><p class="sd-row">' + ('<button class="sd-link" type="button" data-till="' + h(p.id) + '">Pay to our M-Pesa till instead</button>')) + (p.held ? '<a class="sd-link" href="/instalment-policy/" target="_blank">Instalment Policy</a>' : "") + "</p></div>";
  }
  // ── Top Up Balance ──
  // The server works out the amount and opens the payment. Here we only show Paystack's window, then ask the server what Paystack confirmed.
  var paying = false;
  function payCall(body) {
    return token().then(function (t) { return fetch(API + "/functions/v1/balance-payment", { method: "POST", headers: { "content-type": "application/json", apikey: KEY, authorization: "Bearer " + t }, body: JSON.stringify(body) }); })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (b) { if (!r.ok) throw new Error(b.error || "Something went wrong. Please try again."); return b; }); }, function () { throw new Error("We could not connect. Please check your internet and try again."); });
  }
  function paystack() {
    return new Promise(function (ok, no) {
      if (window.PaystackPop) return ok(); var s = document.createElement("script"); s.src = "https://js.paystack.co/v2/inline.js";
      s.onload = function () { if (window.PaystackPop) ok(); else s.onerror(); }; s.onerror = function () { s.remove(); no(new Error("The payment window did not open. Please check your internet and try again.")); }; document.head.appendChild(s);
    });
  }
  function payNote(id, t, bad) { var n = app.querySelector('[data-paynote="' + id + '"]'); if (n) note(n, t, bad); }
  function payDone() { paying = false; app.querySelectorAll("[data-topup]").forEach(function (b) { b.disabled = false; }); }
  function remember(x) { try { if (x) localStorage.setItem("cca-topup", JSON.stringify(x)); else localStorage.removeItem("cca-topup"); } catch (e) { /* the server also checks by itself */ } }
  function nameOf(id) { var p = D.programmes.filter(function (x) { return x.id === id; })[0]; return p ? names(p.title)[0] : "Your programme"; }
  function owes(id) { var p = D.programmes.filter(function (x) { return x.id === id; })[0]; return p ? p.balance || 0 : 0; }
  // Paystack has confirmed it: read the account again, so the balance, history and access all come from the saved record.
  function paidUp(id, before, n) {
    return load().then(function () {
      if (owes(id) >= before && n < 4) return new Promise(function (r) { setTimeout(r, 3000); }).then(function () { return paidUp(id, before, n + 1); });
      remember(null); payDone(); var late = owes(id) >= before; show(); if (late) return payNote(id, "Your payment is confirmed. Your balance here updates within a few minutes. Please don't pay again.");
      var v = app.querySelector(".sd-view"), m = document.createElement("div"); m.className = "sd-paidnote"; note(m, "Payment confirmed. Thank you! " + (owes(id) > 0 ? "Your new balance is " + kes(owes(id)) + "." : nameOf(id) + " is paid in full.")); v.insertBefore(m, v.firstChild); m.scrollIntoView({ block: "center" }); cheer(m);
    });
  }
  function follow(x, sent, n) {
    return payCall({ action: "check", programme_id: x.id, reference: x.ref }).then(function (r) { return r.status; }, function () { return "pending"; }).then(function (s) {
      if (s === "verified") return paidUp(x.id, x.owed, 0);
      if (s === "rejected" || s === "none") { remember(null); payDone(); return payNote(x.id, "We could not match this payment to your balance. If money left your account, please WhatsApp us and we will sort it out.", true); }
      if (!sent && s === "cancelled") { payDone(); return payNote(x.id, "Payment not completed, so your balance has not changed. If you did approve an M-Pesa prompt, it updates here by itself in a few minutes.", true); }
      if (!sent && s === "failed") { remember(null); payDone(); return payNote(x.id, "The payment did not go through, so your balance has not changed. You can try again.", true); }
      if (n >= 25) { payDone(); return payNote(x.id, "We are still waiting for Paystack to confirm your payment. Your balance updates by itself, so please don't pay again."); }
      payNote(x.id, "Confirming your payment…"); return new Promise(function (r) { setTimeout(r, n < 5 ? 2500 : 5000); }).then(function () { return follow(x, sent, n + 1); });
    }).catch(function () { payDone(); payNote(x.id, "We could not refresh your balance. Please reload this page before paying again.", true); });
  }
  function topUp(id) {
    if (D.preview) return payNote(id, "This is a preview. The student pays here.");
    if (paying) return; paying = true; app.querySelectorAll("[data-topup]").forEach(function (b) { b.disabled = true; }); payNote(id, "Opening your secure payment…");
    var x = { id: id, owed: owes(id), at: now() };
    Promise.all([payCall({ action: "start", programme_id: id }), paystack()]).then(function (r) {
      if (r[0].paid) return paidUp(id, x.owed, 0);
      x.ref = r[0].reference; remember(x); payNote(id, "");
      if (r[0].amount !== x.owed) payNote(id, "Your balance has been updated to " + kes(r[0].amount) + ".");
      var over = false, end = function (sent) { return function () { if (over) return; over = true; follow(x, sent, 0); }; };
      new window.PaystackPop().resumeTransaction(r[0].access_code, { onSuccess: end(true), onCancel: end(false), onError: end(false) });
    }).catch(function (e) { payDone(); payNote(id, e.message, true); });
  }
  // Someone who left while M-Pesa was still confirming: look again when they come back.
  function resumePay() {
    var x = null; try { x = JSON.parse(localStorage.getItem("cca-topup")); } catch (e) { /* nothing saved */ }
    if (!x || !x.ref || D.preview || paying) return; if (now() - x.at > 1728e5 || !owes(x.id)) return remember(null);
    payCall({ action: "check", programme_id: x.id, reference: x.ref }).then(function (r) { if (r.status === "verified") paidUp(x.id, x.owed, 0); else if (r.status === "pending") payNote(x.id, "Your last payment is still being confirmed. Your balance updates by itself."); else if (r.status !== "cancelled") remember(null); }).catch(function () {});
  }
  function fullTime(d) { return d ? longDay(d) + ", " + time(d) + " EAT" : ""; }
  // Small, always at the top right: what is still to pay, or that everything is paid. Opens the payment history.
  function balChip() {
    var a = app.querySelector("[data-bal]"); if (!a) return; var owe = D.programmes.reduce(function (n, p) { return n + (p.open && p.pay_state !== "forfeited" ? p.balance || 0 : 0); }, 0);
    a.hidden = MODE === "client" || !D.purchases.length; a.classList.toggle("is-owing", owe > 0); a.innerHTML = ico(owe ? "wallet" : "check") + "<span>" + (owe ? "<small>Balance </small>" + kes(owe) : "Paid<small> in full</small>") + "</span>";
    a.setAttribute("aria-label", (owe ? "Balance " + kes(owe) : "Paid in full") + ". See your payments"); a.title = "See your payments"; if (D.purchases.every(function (x) { return x.status === "pending"; })) a.innerHTML = ico("wallet") + "<span>Payments</span>";
  }
  // ── calendars ──
  var FEED = "https://ooffjecrfouhrlttonft.supabase.co/functions/v1/calendar/";
  function calCard(p) {
    var S = p.sessions.filter(function (s) { return s.status !== "cancelled" && +new Date(s.ends_at) > now(); }); if (!p.calendar_key || !S.length) return "";
    var feed = FEED + p.calendar_key + ".ics", ua = navigator.userAgent, droid = /Android/i.test(ua), phone = droid || /iPhone|iPad/i.test(ua), n = S.length;
    var ios = /iPhone|iPad/i.test(ua), sub = feed.replace("https:", "webcal:"), all = (n > 1 ? "all " + n + " sessions" : "your session"), X = p.extra || [], file = ' href="' + feed + (ios ? "" : "?save=1") + '"';
    // One tap for the whole calendar. Computers and iPhones follow it, so changes arrive by themselves. Google's phone app can only take it as a file.
    var B = droid ? [["Add to Google Calendar", file]] : ios ? [["Apple Calendar", ' href="' + sub + '"'], ["Google Calendar", file]] : [["Google Calendar", ' target="_blank" rel="noopener" href="https://calendar.google.com/calendar/render?cid=' + encodeURIComponent(sub) + '"'], ["Apple Calendar", ' href="' + sub + '"']];
    return '<section class="sd-card sd-cal"><span class="sd-cal__ic" aria-hidden="true">' + when(S[0].starts_at, { month: "short" }) + "<b>" + when(S[0].starts_at, { day: "numeric" }) + "</b></span><div><h2>Put the whole programme on your calendar</h2><p>One tap adds " + all + (X.length ? " and your implementation days" : "") + (p.held ? ". Your Google Meet links open once your balance is paid." : ", with every Google Meet link inside.") + '</p><div class="sd-row">' +
      B.map(function (b, k) { return '<a class="sd-btn' + (k ? " sd-btn--line" : "") + '"' + b[1] + ">" + ico("cal") + b[0] + "</a>"; }).join("") + "</div>" +
      '<p class="sd-mute sd-small">' + (droid ? "Open the file that downloads, then tap Add all." : ios ? "For Apple Calendar, tap Subscribe. For Google Calendar, tap Add All and choose your Google calendar." : "In Google Calendar, tap Add. It then shows on your phone too.") + (droid ? " Google Calendar uses your own alert settings." : " Apple Calendar reminds you by itself. Google Calendar uses your own alert settings.") + (p.held ? "" : " We also email you the evening before and one hour before each session.") + "</p></div></section>";
  }
  // ── payments ──
  var HOW = { paystack: "Paystack", mpesa_manual: "M-Pesa till" }, WHAT = { initial: "First payment", balance: "Second instalment" };
  // Payments Janet recorded by hand have no line of their own, so they show as one earlier payment.
  function payRows(x) { var R = x.payments || [], sum = R.reduce(function (n, r) { return n + (r.status === "verified" ? r.amount : 0); }, 0), more = (x.amount_paid || 0) - sum; return R.length ? (more > 0 ? [{ kind: "earlier", method: x.method, code: sum ? "" : x.reference, amount: more, status: "verified", date: x.paid_on || x.date }] : []).concat(R) : x.amount_paid ? [{ kind: "full", method: x.method, code: x.reference, amount: x.amount_paid, status: "verified", date: x.paid_on || x.date }] : []; }
  function payCard(x) {
    var owed = x.status === "partial" ? Math.max(0, (x.total_fee || 0) - (x.amount_paid || 0)) : 0, R = payRows(x), parts = x.plan === "installments";
    return '<section class="sd-card sd-pay"><div class="sd-head"><h2>' + h(names(x.programme)[0]) + '</h2><span class="sd-tag ' + (x.status === "paid" ? "is-good" : "is-warn") + '">' + ({ paid: "Paid in full", partial: kes(owed) + " left", pending: "Payment not confirmed yet", refunded: "Refunded" }[x.status] || h(x.status)) + '</span></div><p class="sd-mute">' + (parts ? "Paid in 2 instalments (Lipa Mdogo Mdogo)" : x.status === "partial" ? "Part paid" : "One payment") + (x.total_fee ? " · Fee " + kes(x.total_fee) : "") + "</p>" +
      (R.length ? '<ul class="sd-payrows">' + R.map(function (r) { var ok = r.status === "verified", no = r.status === "rejected"; return '<li><span class="sd-paydot' + (ok ? " is-ok" : no ? " is-no" : "") + '" aria-hidden="true">' + (ok ? ico("check") : "") + "</span><div><b>" + kes(r.amount) + "</b> <span>" + (parts ? r.kind === "balance" ? "Second instalment" : "First instalment" : r.kind === "balance" ? "Balance payment" : r.kind === "earlier" ? WHAT.initial : x.status === "partial" ? "Part payment" : "Full payment") + "</span><small>" + dayOf(r.date) + (HOW[r.method] ? " · " + HOW[r.method] : "") + (ok ? "" : no ? r.method === "paystack" ? " · Not added to your balance" : " · Not confirmed" : " · Being confirmed") + "</small></div>" + (r.code ? '<div class="sd-code"><small>Transaction code</small><code>' + h(r.code) + '</code><button class="sd-link" type="button" data-copy="' + h(r.code) + '">Copy</button></div>' : "") + "</li>"; }).join("") + "</ul>" : '<p>No payment has been confirmed yet.</p><p class="sd-row"><a class="sd-btn sd-btn--line" target="_blank" rel="noopener" href="' + wa("I registered for " + names(x.programme)[0] + " and would like to check my payment.") + '">Check my payment</a></p>') + '<p class="sd-mute sd-small">Paid as ' + h(x.name || "Not given") + ", " + h(x.email) + "</p></section>";
  }
  // What to do next in this programme. Lives on the programme's own card, never at the top of Home.
  function cardNext(p) {
    var s = upcoming().filter(function (x) { return x.p.slug === p.slug; })[0], u = nextUp(p);
    return s ? '<p class="sd-small"><b>Next session:</b> ' + h(s.title) + (s.description ? ". " + h(s.description) : "") + "<br>" + slot(s) + "</p>" : u ? '<p class="sd-small"><b>Up next:</b> ' + h(u.label) + (u.title ? ", " + h(u.title) : "") + "</p>" : "";
  }
  function progCard(p) {
    var n = names(p.title), d = p.starts_on ? when(p.starts_on, { day: "numeric", month: "short" }) + (p.ends_on ? " to " + dayOf(p.ends_on) : "") : p.status === "recordings" ? "Recorded, watch any time" : "";
    var tag = p.free ? '<span class="sd-tag is-good">Free for you</span>' : !p.open ? '<span class="sd-tag is-warn">Payment not confirmed yet</span>' : p.balance > 0 ? '<span class="sd-tag is-warn">' + kes(p.balance) + " left to pay</span>" : { upcoming: '<span class="sd-tag">Starting soon</span>', live: '<span class="sd-tag is-good">In progress</span>', completed: '<span class="sd-tag">Completed</span>', recordings: '<span class="sd-tag is-good">Ready to watch</span>' }[isShop(p) ? "" : p.status] || "";
    var pic = art(site(p)); return '<article class="sd-card sd-prog">' + (pic && p.open !== false ? '<div class="sd-cover is-art">' + pic + "</div>" : '<div class="sd-cover"><div><b>' + h(n[0]) + "</b><small>" + h(d) + '</small></div><img src="' + h(app.dataset.logoDark) + '" alt="" loading="lazy"></div>') + '<div class="sd-prog__in">' + tag + (n[1] || p.subtitle ? "<h3>" + h(n[1] || p.subtitle) + "</h3>" : "") + '<p class="sd-mute">' + h(p.summary || "") + "</p>" +
      (p.open ? '' + (units(p).some(function (u) { return u.video; }) ? progress(p) : "") + cardNext(p) + '<div class="sd-row"><a class="sd-btn" href="#/programmes/' + h(p.slug) + '">' + (isShop(p) ? "Open resource" : "Open programme") + "</a>" + (nextUp(p) ? '<a class="sd-btn sd-btn--line" href="' + path(p, nextUp(p)) + '">' + (p.done.length ? "Continue" : "Start") + "</a>" : "") + "</div>" : '<a class="sd-btn sd-btn--line" target="_blank" rel="noopener" href="' + wa("I registered for " + n[0] + " and would like to check my payment.") + '">Check my payment</a>') + "</div></article>";
  }

  function planRow(x) { return '<li><span class="sd-date">' + when(x.starts, { weekday: "short" }) + "<b>" + when(x.starts, { day: "numeric" }) + "</b>" + when(x.starts, { month: "short" }) + "</span><div><h4>" + h(x.title) + "</h4><p>" + h(x.text) + "</p><small>" + longDay(x.starts) + ", " + time(x.starts) + (x.minutes ? " to " + time(+new Date(x.starts) + x.minutes * 6e4) : "") + " EAT</small></div></li>"; }

  // ── pages ──
  var pages = {
    "": function () {
      if (MODE === "client") return pages.client();
      var up = upcoming(), hr = +when(now(), { hour: "numeric", hour12: false }) % 24, hi = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening", mine = joined(), open = mine.filter(function (p) { return p.open; }), kept = shop(), owe = D.programmes.filter(function (p) { return p.open && p.balance > 0; }), s = up[0], n = "";
      function card(k, t, d, b) { return '<section class="sd-card sd-next" data-loop="learn"><p>' + k + "</p><h2>" + t + "</h2><p>" + d + '</p><div class="sd-row">' + b + "</div></section>"; }
      // Only a class this person has joined can appear here, and it always says which programme it belongs to.
      if (s) { var live = state(s) === "live", today = live || key(s.starts_at) === key(now());
        n = card(h(names(s.p.title)[0]) + " · " + (live ? "Happening now" : today ? "Today" : "Your next session, " + away(s.starts_at).toLowerCase()), h(s.title), (s.description ? h(s.description) + "<br>" : "") + slot(s), (today ? s.meet_url ? '<a class="sd-btn" target="_blank" rel="noopener" href="' + url(s.meet_url) + '">Join on Google Meet</a>' : "<p>Your joining link will appear here.</p>" : "") + '<a class="sd-btn' + (today ? " sd-btn--line" : "") + '" href="#/programmes/' + h(s.p.slug) + '">Open programme</a>' + (up.length > 1 ? '<a class="sd-btn sd-btn--line" href="#/sessions">See all sessions</a>' : "")); }
      var certs = D.certificates.filter(function (c) { return certState(c) === "valid"; }).length, posts = hidden("blog") ? [] : F.articles, sell = hidden("masterclass") ? [] : explore();
      title((hi + (first() ? ", " + h(first()) : "")) + ".", open.length || kept.length ? "Here is what is happening in your CCA account." : "Welcome to CCA. Your free account is ready.");
      var facts = [["programmes", open.length, open.length === 1 ? "Programme" : "Programmes"], ["sessions", up.length, up.length === 1 ? "Session booked" : "Sessions booked"], ["certificates", certs, certs === 1 ? "Certificate" : "Certificates"]].concat(kept.length ? [["resources", kept.length, kept.length === 1 ? "Resource" : "Resources"]] : []);
      if (facts.some(function (f) { return f[1]; })) T.f = '<div class="sd-facts">' + facts.map(function (f) { return '<a href="#/' + f[0] + '"><b>' + f[1] + "</b>" + f[2] + "</a>"; }).join("") + "</div>";
      var news = D.announcements.filter(function (a) { return a.category === "update" || !hidden(a.category); }).filter(function (a) { return !(a.audience === "not_joined" && sell.length); }), old = seen();
      var cal = mine.filter(function (p) { return p.open; }).map(calCard).filter(Boolean)[0] || "";
      return (n || owe.length || cal ? '<div class="sd-stack sd-first">' + n + cal + owe.map(function (p) { return balance(p, owe.length > 1); }).join("") + "</div>" : "") +
        (sell.length ? '<section class="sd-section"><div class="sd-head"><h2>Coming up at CCA</h2></div>' + sell.map(function (p, i) { return promo(p, i > 0); }).join("") + "</section>" : "") +
        (mine.length ? '<section class="sd-section"><div class="sd-head"><h2>My programmes</h2>' + (mine.length > 3 ? '<a href="#/programmes">See all ' + mine.length + "</a>" : "") + '</div><div class="sd-progs">' + mine.slice(0, 3).map(progCard).join("") + "</div></section>" : kept.length ? "" : welcome()) +
        (kept.length ? '<section class="sd-section"><div class="sd-head"><h2>My resources</h2>' + (kept.length > 3 ? '<a href="#/resources">See all ' + kept.length + "</a>" : "") + '</div><div class="sd-progs">' + kept.slice(0, 3).map(progCard).join("") + "</div></section>" : "") +
        (news.length || prefsOpen ? '<section class="sd-section"><div class="sd-head"><h2>Announcements</h2><span class="sd-row sd-row--tight"><button class="sd-link" type="button" data-prefs aria-expanded="' + prefsOpen + '">Choose what you see</button>' + (news.length > 3 ? '<a href="#/announcements">See all ' + news.length + "</a>" : "") + "</span></div>" + (prefsOpen ? '<div class="sd-card">' + prefs() + "</div>" : "") + '<div class="sd-stack">' + news.slice(0, 3).map(function (a) { return annCard(a, +new Date(a.published_at) > old); }).join("") + "</div></section>" : "") +
        (D.free.length ? '<section class="sd-section"><div class="sd-head"><h2>Free for you</h2>' + (D.free.length > 3 ? '<a href="#/free">See all</a>' : "") + '</div><div class="sd-progs">' + D.free.slice(0, 3).map(progCard).join("") + "</div></section>" : "") +
        (posts.length ? '<section class="sd-section"><div class="sd-head"><h2>Fresh from the desk</h2><div class="sd-arrows"><a href="/blog/" target="_blank">See all</a><button type="button" class="sd-iconbtn sd-flip" data-cca-step="-1" aria-label="Previous articles. Hold to move faster" title="Back. Hold to move faster">' + ico("next") + '</button><button type="button" class="sd-iconbtn" data-cca-step="1" aria-label="More articles. Hold to move faster" title="Forward. Hold to move faster">' + ico("next") + '</button></div></div><div class="cca-loop-carousel sd-desk" data-cca-carousel aria-label="Newest articles"><div data-cca-carousel-track>' + posts.map(function (a, k) { return '<article class="fresh__card fresh__card--' + k % 3 + '"><a href="' + url(a.url) + '" target="_blank"><span class="fresh__meta">' + h(a.kind) + '</span><span class="fresh__title">' + h(a.title) + '</span><span class="fresh__ex">' + h(a.summary) + '</span><span class="fresh__foot"><time>' + dayOf(a.published) + '</time><span class="fresh__go">Read</span></span></a></article>'; }).join("") + "</div></div></section>" : "");
    },
    programmes: function (slug, t) {
      if (!slug) { title("My programmes", "Everything you have joined with CCA, in one place."); return (joined().length ? '<div class="sd-progs">' + joined().map(progCard).join("") + "</div>" : none()) + (explore().length ? '<section class="sd-moreband"><h2>More from CCA</h2>' + explore().map(function (p) { return promo(p, true); }).join("") + "</section>" : ""); }
      var p = D.programmes.concat(D.free).filter(function (x) { return x.slug === slug && x.open; })[0];
      if (!p) { title("Programme not found", "It may belong to another email address."); return none(); }
      var A = units(p), one = A.filter(function (u) { return u.id === t; })[0]; if (one) return lessonPage(p, one);
      var n = names(p.title), nu = nextUp(p), S = p.sessions.map(function (s) { return Object.assign({ p: p }, s); }), nxt = S.filter(function (s) { var x = state(s); return x === "live" || x === "next"; })[0];
      var tot = p.lessons.reduce(function (a, l) { return a + (l.minutes || 0); }, 0) + p.sessions.reduce(function (a, s) { return a + (s.status === "cancelled" ? 0 : (new Date(s.ends_at) - new Date(s.starts_at)) / 6e4); }, 0);
      var com = p.resources.filter(function (r) { return r.kind === "community"; }), res = p.resources.filter(function (r) { return r.kind !== "community"; }), wb = res.filter(function (r) { return r.kind === "workbook"; }).length, bo = res.filter(function (r) { return r.kind === "bonus"; }).length, vids = A.some(function (u) { return u.video; });
      var side = '<div class="sd-card sd-side1">' + (nxt && !nu ? "<p>" + (state(nxt) === "live" ? "Happening now" : "Next live session · " + away(nxt.starts_at)) + "</p><h2>" + h(nxt.title) + "</h2>" + (nxt.description ? "<p>" + h(nxt.description) + "</p>" : "") + '<p class="sd-mute">' + slot(nxt) + "</p>" + (nxt.meet_url ? '<a class="sd-btn" target="_blank" rel="noopener" href="' + url(nxt.meet_url) + '">Join on Google Meet</a>' : '<p class="sd-mute sd-small">Your joining link will appear here.</p>')
        : vids ? "<p>" + (p.free ? "Free for you" : "You own this programme") + "</p><h2>" + (nu ? p.done.length ? "Keep going" : "Ready when you are" : "You did it") + "</h2>" + progress(p) + (nu ? '<div class="sd-upnext"><small>Up next</small><b>' + h(nu.label) + "</b><span>" + h(nu.title) + '</span></div><a class="sd-btn" href="' + path(p, nu) + '">' + ico("play") + (p.done.length ? "Continue" : "Start") + "</a>" : '<a class="sd-btn sd-btn--line" href="' + path(p, A[0]) + '">Watch again</a>') : isShop(p) ? '<h2>Yours to keep</h2><p class="sd-mute">Open or download it any time from this page.</p>' : '<h2>Your lessons are coming</h2><p class="sd-mute">They will appear here.</p>') +
        com.map(function (r) { return '<a class="sd-btn sd-btn--line" href="' + url(r.url) + '" target="_blank" rel="noopener">' + ico("community") + "Join the WhatsApp community</a>"; }).join("") + "</div>";
      return '<p class="sd-crumb"><a href="#/' + (p.free ? "free" : isShop(p) ? "resources" : "programmes") + '">' + (p.free ? "Free resources" : isShop(p) ? "My resources" : "My programmes") + '</a></p><section class="sd-hero is-band"><div>' + (p.badge ? '<span class="sd-tag is-good">' + h(p.badge) + "</span>" : S.length ? '<span class="sd-tag is-good">Live on Google Meet</span>' : "") + "<h1>" + h(p.subtitle || n[0]) + "</h1><p>" + h((p.subtitle ? n[0] + ". " : n[1] ? n[1] + ". " : "") + (p.summary || "")) + "</p>" + teacher() +
        stats([[S.length && !p.lessons.length ? "Live sessions" : "Lessons", A.length], ["Class time", tot ? mins(Math.round(tot)) : ""], ["Workbooks", wb], ["Bonuses", bo]]) + "</div>" + cover(p) + "</section>" +
        '<div class="sd-course"><div class="sd-inside">' + balance(p) + calCard(p) + (p.about ? sec("About this programme", about(p.about)) : "") + (p.outcomes ? sec("What you will be able to do", panelOf(ticks(p.outcomes.split("\n")))) : "") +
        (!A.length ? "" : sec(S.length && !p.lessons.length ? "Sessions" : "Lessons", '<ol class="sd-lessons is-page">' + A.map(function (u, k) { return lessonRow(p, u, k); }).join("") + "</ol>")) + (res.length ? sec(isShop(p) ? "Your files" : "Notes, workbooks and resources", '<div class="sd-stack">' + res.map(resCard).join("") + "</div>") : "") + reach(site(p)) +
        D.announcements.filter(function (a) { return a.programme_slug === slug; }).slice(0, 2).map(function (a) { return annCard(a); }).join("") + "</div><aside>" + side + "</aside></div>" + teachBand() + others(slug);
    },
    // A programme they have not joined yet. Everything here comes from the website's own programme page.
    explore: function (slug) {
      var p = F.programmes.filter(function (x) { return x.slug === slug; })[0]; if (!p) { title("Programme not found", "It may have closed."); return none(); }
      var tot = p.list.reduce(function (a, s) { return a + (s.minutes || 0); }, 0);
      var parts = [["organic_content", "Part 1", "Content that brings the right people to you"], ["meta_ads", "Part 2", "Meta ads"]], split = p.list.every(function (x) { return x.part; });
      var row = planRow;
      var plan = split ? parts.map(function (a, k) { return '<div class="sd-part"><h3><small>' + a[1] + "</small>" + a[2] + '</h3><ol class="sd-plan">' + p.list.filter(function (x) { return x.part === a[0]; }).map(row).join("") + "</ol></div>" + (k === 0 && p.partNote ? '<p class="sd-between"><b>Time to practise</b>' + h(p.partNote) + "</p>" : ""); }).join("") : '<ol class="sd-plan">' + p.list.map(row).join("") + "</ol>";
      return '<p class="sd-crumb"><a href="#/programmes">My programmes</a></p><section class="sd-hero is-band"><div><p class="sd-open">' + (p.checkout ? "Registration open" : "Coming soon") + "</p><h1>" + h(p.title) + "</h1><p>" + h(p.subtitle) + "</p>" + teacher() + stats([["Starts", when(p.starts, { day: "numeric", month: "long" })], ["Live sessions", p.sessions], ["Class time", tot ? mins(tot) : ""], ["Seats", p.seats || ""]]) + '<p class="sd-row">' + regBtn(p, "Reserve my seat") + "</p></div>" + cover(p) + "</section>" +
        '<div class="sd-course"><div class="sd-inside">' + sec("About this programme", '<p class="sd-big">' + h(p.summary) + "</p>") + (p.outcomes.length ? sec("What you will leave with", panelOf(ticks(p.outcomes))) : "") + reach(p) + (p.list.length ? sec("Your sessions", plan) : "") + (p.includes.length ? sec("What is included", ticks(p.includes)) : "") + (p.audience ? '<section class="sd-who"><h2>Who it is for</h2><p>' + h(p.audience) + "</p></section>" : "") +
        '</div><aside><div class="sd-card sd-side1 is-sell"><p class="sd-open">' + (p.checkout ? "Registration open" : "Coming soon") + "</p><h2>Join this programme</h2>" + early(p) + (p.price.length ? '<dl class="sd-price">' + p.price.filter(function (x) { return !(earlyOn(p) && x.label === "Early bird"); }).map(function (x) { return "<dt>" + h(x.label) + "</dt><dd>" + h(x.text) + "</dd>"; }).join("") + "</dl>" : "") + regBtn(p) + '<a class="sd-btn sd-btn--line" target="_blank" rel="noopener" href="' + wa("I have a question about " + p.title + ".") + '">Ask a question</a><p class="sd-mute sd-small">Register now opens the payment choices straight away. Pay with ' + h((D.emails.filter(function (e) { return e.current; })[0] || {}).email || "your sign-in email") + " and your programme opens here by itself.</p></div></aside></div>" + teachBand() + others(slug);
    },
    payments: function () {
      var P = D.purchases, paid = P.reduce(function (n, x) { return n + (x.status === "refunded" ? 0 : x.amount_paid || 0); }, 0), owe = D.programmes.filter(function (p) { return p.open && p.balance > 0; }), left = owe.reduce(function (n, p) { return n + (p.pay_state === "forfeited" ? 0 : p.balance); }, 0), due = owe.filter(function (p) { return p.pay_state !== "forfeited" && p.balance_due_at; })[0];
      title("Payments", "What you have paid, what is left and every transaction code.");
      if (!P.length) return empty("No payments yet", "When you join a programme, your payments and transaction codes appear here. Paid with another email? Add it in Settings.");
      return '<dl class="sd-paysum"><div><dt>Paid so far</dt><dd>' + kes(paid) + "</dd></div><div" + (left ? ' class="is-owing"' : "") + "><dt>Balance</dt><dd>" + kes(left) + "</dd></div><div><dt>" + (left ? "Pay by" : "Status") + "</dt><dd>" + (left && due ? when(due.pay_state === "due" ? due.balance_due_at : due.extended_until || due.grace_ends_at || due.balance_due_at, { day: "numeric", month: "short" }) + "<small>" + time(due.pay_state === "due" ? due.balance_due_at : due.extended_until || due.grace_ends_at || due.balance_due_at) + " EAT</small>" : left ? "Ask us" : "All clear") + "</dd></div></dl>" +
        '<div class="sd-stack">' + owe.map(function (p) { return balance(p, owe.length > 1); }).join("") + '</div><section class="sd-section"><h2>Payment history</h2><div class="sd-stack">' + P.map(payCard).join("") + '</div></section><p class="sd-mute sd-small">Something not right? <a target="_blank" rel="noopener" href="' + wa("I have a question about my payments.") + '">WhatsApp us</a>.' + (owe.some(function (p) { return p.held; }) ? ' Read the <a href="/instalment-policy/" target="_blank">Instalment Policy</a>.' : "") + '</p>';
    },
    resources: function () { title("My resources", "Templates and guides you bought from CCA."); return shop().length ? '<div class="sd-progs">' + shop().map(progCard).join("") + "</div>" : empty("No resources yet", "Templates and guides you buy will appear here."); },
    free: function () { return title("Free resources", "Free webinars and resources, open to everyone with a CCA account.") + (D.free.length ? '<div class="sd-progs">' + D.free.map(progCard).join("") + "</div>" : empty("Nothing here yet", "Free webinars and resources will appear here.")); },
    sessions: function () {
      var up = upcoming(), past = sessions().filter(function (s) { return state(s) === "past"; }).reverse(), off = sessions().filter(function (s) { return state(s) === "cancelled" && +new Date(s.ends_at) > now(); });
      return title("Live sessions", "All times are East Africa Time.") + '<div class="sd-stack">' + joined().filter(function (p) { return p.open; }).map(calCard).join("") + (up.length || off.length ? (explore().length ? "<h2>Your sessions</h2>" : "") + off.concat(up).sort(function (a, b) { return new Date(a.starts_at) - new Date(b.starts_at); }).map(function (s) { return sessionCard(s, true); }).join("") : empty("You have not booked a live session yet", explore().length ? "The next classes at CCA are below. Once you join one, its sessions and joining links move up here." : "When you join a live programme, its dates and joining links appear here.")) + "</div>" +
        explore().map(function (p) { return '<section class="sd-section"><div class="sd-head"><h2>Coming up at CCA</h2></div><div class="sd-card sd-soon"><div class="sd-soon__top"><div><p class="sd-open">' + (p.checkout ? "Registration open" : "Coming soon") + "</p><h3>" + h(p.title) + '</h3><p class="sd-mute">You have not joined this one yet. Joining links are for registered students only.</p></div><p class="sd-row">' + regBtn(p, "Reserve my seat") + '<a class="sd-btn sd-btn--line" href="#/explore/' + h(p.slug) + '">See what is inside</a></p></div><ol class="sd-plan">' + p.list.map(planRow).join("") + "</ol></div></section>"; }).join("") +
        (past.length ? '<section class="sd-section"><h2>Past sessions</h2><div class="sd-stack">' + past.map(function (s) { return sessionCard(s, true); }).join("") + "</div></section>" : "");
    },
    announcements: function () {
      var old = seen(), from = []; D.announcements.forEach(function (a) { if (from.indexOf(annFrom(a)) < 0) from.push(annFrom(a)); }); if (from.indexOf(annOf) < 0) annOf = "";
      var out = title("Announcements", "Updates for the programmes you joined, and news from CCA.") + (from.length > 1 ? '<div class="sd-chips" role="group" aria-label="Show announcements from">' + [""].concat(from).map(function (f) { return '<button type="button" data-annof="' + h(f) + '" aria-pressed="' + (f === annOf) + '">' + (f ? h(f) : "All") + "</button>"; }).join("") + "</div>" : "") +
        '<div class="sd-stack">' + (D.announcements.length ? D.announcements.filter(function (a) { return !annOf || annFrom(a) === annOf; }).map(function (a) { return annCard(a, +new Date(a.published_at) > old); }).join("") : empty("Nothing here yet", "Schedule changes, new resources and CCA news will appear here.")) + "</div>";
      if (!D.preview) { sb.rpc("note_activity", { p_kind: "news" }).then(function () {}); try { localStorage.setItem("cca-seen", String(now())); } catch (e) { /* private mode */ } }
      return out;
    },
    certificates: function () {
      var on = D.certificates.filter(function (c) { return certState(c) === "valid"; }), off = D.certificates.filter(function (c) { return certState(c) !== "valid"; });
      function one(c) {
        var q = encodeURIComponent(c.code), st = certState(c), again = explore().length ? "#/explore/" + h(explore()[0].slug) : "/learn/";
        return '<article class="sd-card sd-cert' + (st === "valid" ? "" : " is-off") + '">' + ico("cert") + "<div>" + (st === "valid" ? '<span class="sd-tag is-good">Active</span>' : st === "expired" ? '<span class="sd-tag is-warn">Expired</span>' : '<span class="sd-tag is-warn">Revoked</span>') + "<h3>" + h(c.programme || "CCA certificate") + '</h3><p class="sd-mute">Awarded to ' + h(c.full_name) + " on " + dayOf(c.issued_on) + (c.expires_on ? (st === "expired" ? ". Expired after " : ". Valid until ") + dayOf(c.expires_on) : "") + '</p><p class="sd-mute sd-small">Certificate no. ' + h(c.code) + (st === "valid" ? ' · <a href="/verify/?code=' + q + '" target="_blank">Check it is genuine</a>' : "") + "</p>" +
          (st === "expired" ? '<p class="sd-small">Some CCA subjects change quickly, so this certificate had an end date. Complete updated training to earn a new one.</p>' : st === "revoked" ? '<p class="sd-small">CCA has withdrawn this certificate, so it can no longer be used or shared.</p>' : "") + '</div><div class="sd-ses__go">' +
          (st === "valid" ? '<a class="sd-btn" href="/certificate/?code=' + q + '" target="_blank">View and download</a>' : st === "expired" ? '<a class="sd-btn sd-btn--line" href="' + again + '">See current training</a>' : '<a class="sd-btn sd-btn--line" target="_blank" rel="noopener" href="' + wa("I have a question about certificate " + c.code + ".") + '">Ask about this</a>') + "</div></article>";
      }
      return title("Certificates", "View, download or share your certificates.") + '<div class="sd-stack">' + (on.length ? on.map(one).join("") : empty(off.length ? "No active certificates" : "No certificates yet", "When you complete a programme and your certificate is issued, it appears here.")) + "</div>" +
        (off.length ? '<section class="sd-section"><h2>No longer active</h2><div class="sd-stack">' + off.map(one).join("") + "</div></section>" : "");
    },
    settings: function () {
      var s = D.student;
      return title("Settings", "Your details, your sign-in emails and your purchases.") + '<div class="sd-cols">' +
        '<section class="sd-card sd-swap"><h2>Your account</h2><p>You are using your <b>' + MODE + " account</b>. " + (MODE === "client" ? "Your programmes, lessons and certificates are in your student account." : D.client_records.length ? "Your project record with CCA is in your client account." : "If you also work with CCA one to one, your project record is in your client account.") + '</p><p class="sd-row"><button class="sd-btn" type="button" data-swap>Switch to ' + (MODE === "client" ? "Student" : "Client") + ' Account</button></p></section>' +
        '<section class="sd-card"><h2>Your photo</h2><div class="sd-photo">' + face(true) + '<div><p class="sd-mute">Optional. Only you and CCA can see it.</p><div data-photonote></div><p class="sd-row"><label class="sd-btn sd-btn--line sd-file">' + ico("camera") + "<span>" + (s.photo_path ? "Change photo" : "Add a photo") + '</span><input type="file" accept="image/*" data-photo></label>' + (s.photo_path ? '<button class="sd-link" type="button" data-nophoto>Remove</button>' : "") + "</p></div></div></section>" +
        '<section class="sd-card"><h2>Your details</h2><form class="sd-form" data-form="details"><div data-note></div><label>Full name<input name="name" required minlength="2" maxlength="120" autocomplete="name" value="' + h(s.full_name) + '"><small>Changed your name? Update it here any time.</small></label>' +
        '' + tel("phone", "Main phone number", s.phone) + '<label class="sd-check"><input type="checkbox" name="same"' + (s.whatsapp_same ? " checked" : "") + '><span>This is also my WhatsApp number</span></label><div data-wa' + (s.whatsapp_same ? " hidden" : "") + ">" + tel("whatsapp", "WhatsApp number", s.whatsapp) + "</div>" +
        tel("phone2", "Second phone number (optional)", s.phone2) + '<p class="sd-mute sd-small">To remove a number, clear the box and save.</p><p class="sd-mute sd-small">Certificates already issued, and the details you gave when you paid, stay the same.</p><div><button class="sd-btn" type="submit">Save my details</button></div></form></section>' +
        '<section class="sd-card"><h2>Sign-in emails</h2><p class="sd-mute">Any of these opens this same account. Removing one never removes your purchases or certificates.</p><div data-emailnote></div><ul class="sd-list">' + D.emails.map(function (e) { return "<li><span>" + h(e.email) + "</span><span class=\"sd-listgo\">" + (e.current ? '<span class="sd-tag is-good">Signed in now</span>' : (e.confirmed ? "" : '<span class="sd-tag">From your purchase</span>') + (D.emails.length > 1 && !D.preview ? '<button class="sd-link is-bad" type="button" data-unmail="' + h(e.email) + '">Remove</button>' : "")) + "</span></li>"; }).join("") + "</ul>" + (D.emails.length > 1 ? '<p class="sd-mute sd-small">To remove the email you are signed in with, sign in with another one first.</p>' : "") + '<div class="sd-section" data-link style="margin-top:18px">' + linkBox() + "</div></section>" +
        '<section class="sd-card"><h2>Your organisation (optional)</h2><p class="sd-mute">Learning as part of a business or team? Add the name people know it by. It does not need to be legally registered.</p><form class="sd-form" data-form="org" style="margin-top:14px"><div data-note></div><label>Organisation name<input name="org" maxlength="120" autocomplete="organization" value="' + h(ORG ? ORG.name : "") + '"' + (ORG && ORG.role === "member" ? " disabled" : "") + '></label><label>Type<select name="kind"' + (ORG && ORG.role === "member" ? " disabled" : "") + ">" + ORGS.map(function (o) { return '<option value="' + o[0] + '"' + (ORG && ORG.kind === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></label>" + (ORG && ORG.role === "member" ? "" : '<div><button class="sd-btn" type="submit">Save</button></div>') + "</form></section>" +
        '<section class="sd-card"><h2>What shows on your Home page</h2>' + prefs() + "</section>" +
        '<section class="sd-card"><h2>Your purchases</h2>' + (D.purchases.length ? D.purchases.map(function (x) { return '<div style="padding:14px 0;border-top:1px solid var(--line);margin-top:14px"><h3>' + h(names(x.programme)[0]) + '</h3><dl class="sd-dl"><dt>Status</dt><dd>' + ({ paid: "Paid in full", partial: "Part paid", pending: "Payment not confirmed yet", refunded: "Refunded" }[x.status] || h(x.status)) + "</dd><dt>Amount paid</dt><dd>" + kes(x.amount_paid) + (x.total_fee ? " of " + kes(x.total_fee) : "") + "</dd><dt>Date</dt><dd>" + dayOf(x.date) + "</dd>" + (x.reference ? "<dt>Reference</dt><dd>" + h(x.reference) + "</dd>" : "") + "<dt>Name at checkout</dt><dd>" + h(x.name || "Not given") + "</dd><dt>Email at checkout</dt><dd>" + h(x.email) + "</dd><dt>Phone at checkout</dt><dd>" + h(x.phone || "Not given") + "</dd></dl></div>"; }).join("") : '<p class="sd-mute" style="margin-top:8px">No purchases on this account yet. Paid with a different email? Add it above.</p>') + "</section>" +
        (D.preview ? "" : '<section class="sd-card"><h2>Password (optional)</h2><p class="sd-mute">An email code always works. Set a password only if you prefer one.</p><form class="sd-form" data-form="password" style="margin-top:14px"><div data-note></div><input type="email" autocomplete="username" value="' + h(me) + '" hidden><label>New password<input type="password" name="pw" required minlength="10" autocomplete="new-password"><small>At least 10 characters.</small></label><div><button class="sd-btn sd-btn--line" type="submit">Save password</button></div></form></section>') +
        (D.preview ? "" : '<section class="sd-card" data-security><h2>Sign-in security</h2><p class="sd-mute">Loading…</p></section>') +
        '<section class="sd-card"><h2>Your information</h2><p>To get a copy of your information, or to close your account, email <a href="mailto:' + MAIL + '?subject=My%20CCA%20account">' + MAIL + '</a>. You can also read our <a href="/privacy/">privacy policy</a>.</p><p class="sd-mute sd-small">While you are signed in, CCA can see when you visit, the lessons you finish and the CCA articles and news you read. It helps us know what is useful.</p><p class="sd-row"><button class="sd-btn sd-btn--line" type="button" data-out>Sign out</button></p></section></div>';
    },
    help: function () {
      function q(a, b) { return '<details class="sd-card"><summary>' + a + "</summary><p>" + b + "</p></details>"; }
      return title("Help", "Quick answers, and a direct line to us.") + '<section class="sd-card"><ol class="sd-steps"><li><h3>Open your programme</h3><p class="sd-mute">Go to My programmes and tap the one you want.</p></li><li><h3>Join live</h3><p class="sd-mute">Your Google Meet link is under Live sessions. You can add every date to your calendar there too.</p></li><li><h3>Catch up</h3><p class="sd-mute">Each lesson has its video, notes and workbook together.</p></li><li><h3>Get your certificate</h3><p class="sd-mute">Once issued, find it under Certificates.</p></li></ol></section>' +
        '<section class="sd-section"><h2>Common questions</h2><div class="sd-stack">' + q("I paid, but I can't see my programme", 'You may have signed in with a different email. Open <a href="#/settings">Settings</a>, go to "Add another email", and enter the one you used. If you paid by manual M-Pesa, your programme opens once we confirm the payment.') + q("How do I join a live session?", 'Open <a href="#/sessions">Live sessions</a> and tap the Google Meet link. On the day, a Join button also shows on your Home page.') + q("Where can I see my balance and payments?", 'Tap your balance at the top right, or open <a href="#/payments">Payments</a>. To pay what is left, tap Top Up Balance. Every payment is listed with its date and transaction code.') + q("I missed a session", "Open your programme, then the session you missed. Its replay, notes and resources are together there.") + q("How do I sign in next time?", "Enter your email, then the code we send you. You don't need a password.") + q("Can someone check my certificate?", 'Yes. Anyone can enter its number at <a href="/verify/" target="_blank">our certificate checker</a>.') + "</div></section>" +
        '<section class="sd-section"><div class="sd-card sd-next"><p>Still stuck?</p><h2>Talk to us on WhatsApp</h2><p>Your name and email are added so we can find your account. Please never send a password or sign-in code.</p><div class="sd-row"><a class="sd-btn" target="_blank" rel="noopener" href="' + wa() + '">Open WhatsApp</a><a class="sd-btn sd-btn--line" href="mailto:' + MAIL + '">Email us</a></div></div></section>';
    },
    client: function () {
      title("My projects.", "Your work with CCA, in one place.");
      return D.client_records.length ? '<div class="sd-stack">' + D.client_records.map(function (c) { return '<section class="sd-card"><h2>' + h(c.name) + "</h2>" + (c.started_on ? '<p class="sd-mute">Working together since ' + dayOf(c.started_on) + "</p>" : "") + (c.touchpoints.length ? '<ol class="sd-timeline">' + c.touchpoints.map(function (t) { return '<li><span class="sd-mute sd-small">' + dayOf(t.happened_on) + " · " + h(t.kind) + "</span><h3>" + h(t.title) + "</h3>" + (t.details ? "<p>" + h(t.details) + "</p>" : "") + (t.link ? '<a href="' + url(t.link) + '" target="_blank" rel="noopener">Open</a>' : "") + "</li>"; }).join("") + "</ol>" : '<p class="sd-mute">Your project updates will appear here.</p>') + "</section>"; }).join("") + "</div>"
        : empty("No client projects on this account yet", "When you work with CCA one to one, your project and its updates appear here.", '<div class="sd-row" style="justify-content:center"><a class="sd-btn" href="/work/">See how we work with clients</a><button class="sd-btn sd-btn--line" type="button" data-swap>Switch to Student Account</button></div>');
    }
  };
  var annOf = "";
  var ORGS = [["business", "Business"], ["company", "Registered company"], ["nonprofit", "Non-profit"], ["school", "School or college"], ["faith", "Church or faith group"], ["government", "Government"], ["community", "Community or club"], ["other", "Other"]];
  function title(t, p) { T = { t: t, p: p || "" }; return ""; }
  // Country code list. Names come from the browser, so no names are kept here.
  var CC = "KE254 UG256 TZ255 RW250 BI257 SS211 ET251 SO252 ZA27 NG234 GH233 ZM260 ZW263 MW265 MZ258 BW267 NA264 LS266 SZ268 AO244 CD243 CG242 CM237 CI225 SN221 ML223 BF226 BJ229 TG228 NE227 TD235 CF236 GA241 GQ240 GN224 GW245 SL232 LR231 GM220 CV238 ST239 MR222 MA212 DZ213 TN216 LY218 EG20 SD249 ER291 DJ253 KM269 MG261 MU230 SC248 GB44 US1 CA1 IE353 FR33 DE49 NL31 BE32 LU352 CH41 AT43 IT39 ES34 PT351 SE46 NO47 DK45 FI358 IS354 PL48 CZ420 SK421 HU36 RO40 BG359 GR30 CY357 MT356 HR385 SI386 RS381 BA387 ME382 MK389 AL355 EE372 LV371 LT370 UA380 BY375 MD373 RU7 GE995 AM374 AZ994 TR90 IL972 PS970 LB961 SY963 JO962 IQ964 IR98 SA966 YE967 OM968 AE971 QA974 BH973 KW965 IN91 PK92 BD880 LK94 NP977 BT975 MV960 AF93 KZ7 UZ998 TM993 KG996 TJ992 MN976 CN86 HK852 MO853 TW886 JP81 KR82 TH66 VN84 KH855 LA856 MM95 MY60 SG65 ID62 PH63 BN673 TL670 AU61 NZ64 PG675 FJ679 SB677 VU678 WS685 TO676 BR55 AR54 CL56 CO57 PE51 EC593 BO591 PY595 UY598 VE58 GY592 SR597 MX52 GT502 BZ501 SV503 HN504 NI505 CR506 PA507 CU53 HT509 DO1 JM1 TT1 BB1 BS1 GD1 LC1 VC1 AG1 DM1 KN1".split(" ").map(function (x) { return [x.slice(0, 2), x.slice(2)]; });
  function tel(name, label, v) {
    v = v || ""; var hit = CC.filter(function (c) { return v.indexOf("+" + c[1]) === 0; }).sort(function (a, b) { return b[1].length - a[1].length; })[0] || (v ? null : CC[0]), dn; try { dn = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) { /* codes only */ }
    if (!hit) hit = CC[0]; var nm = v.indexOf("+" + hit[1]) === 0 ? v.slice(hit[1].length + 1) : v.replace(/^\+/, "");
    return '<fieldset class="sd-tel"><legend>' + label + '</legend><select name="' + name + '_cc" aria-label="Country code">' + CC.map(function (c, i) { return '<option value="' + c[1] + '"' + (c === hit ? " selected" : "") + ' data-short="+' + c[1] + '">+' + c[1] + " " + h(dn ? dn.of(c[0]) : c[0]) + "</option>" + (i === 5 ? "<hr>" : ""); }).join("") + '</select><input name="' + name + '" maxlength="24" autocomplete="tel-national" inputmode="tel" aria-label="' + label + '" placeholder="712 345 678" value="' + h(nm) + '"></fieldset>';
  }
  function full(f, name) { var v = f[name].value.replace(/[^\d+]/g, ""), cc = f[name + "_cc"].value; if (!v) return ""; if (v[0] === "+") return v; v = v.replace(/^0+/, ""); return "+" + (cc.length > 1 && v.indexOf(cc) === 0 && v.length > 10 ? "" : cc) + v; }
  // A free account with nothing bought yet: what it already gives them, all of it real and open today.
  function welcome() {
    var x = [["blog", "Read", "Articles on marketing and visibility", "/blog/"], ["bulb", "The Clarity Clinic", "Real marketing questions, answered", "/clarity-clinic/"], ["masterclass", "Coming up", "Every CCA class, with its dates", "#/sessions"]];
    return '<section class="sd-section"><div class="sd-head"><h2>Your free CCA account</h2></div><div class="sd-tiles">' + x.map(function (a) { return '<a class="sd-card" href="' + a[3] + '"' + (a[3][0] === "/" ? ' target="_blank"' : "") + ">" + ico(a[0]) + "<b>" + a[1] + "</b><span>" + a[2] + "</span></a>"; }).join("") + '</div><p class="sd-mute sd-paid">Bought a programme with a different email? <a href="#/settings">Add that email in Settings</a> and it opens here.</p></section>';
  }
  function none() { return '<section class="sd-section" style="margin-top:16px">' + empty("No programmes on this account yet", 'Paid with a different email? Add it in Settings and your programme appears here.', '<div class="sd-row" style="justify-content:center"><a class="sd-btn" href="#/settings">I paid with a different email</a><a class="sd-btn sd-btn--line" href="/learn/">See what you can join</a></div>') + "</section>"; }
  function linkBox() { return D.preview ? '<p class="sd-mute">The student can add another email here.</p>' : '<h3>Add another email</h3><p class="sd-mute">Paid with a different email? Add it here. We send a code there to make sure it is yours, then its purchases join this account.</p><form class="sd-form" data-form="link" style="margin-top:12px"><div data-note></div><label>The other email<input type="email" name="email" required autocomplete="off" inputmode="email"></label><div><button class="sd-btn" type="submit">Send the code</button></div></form><p class="sd-mute sd-small" style="margin-top:10px">Can\'t open that inbox any more? <a target="_blank" rel="noopener" href="' + wa("I paid with an email I can no longer open. My payment reference is: ") + '">Send us your payment reference</a> and we will check it by hand.</p>'; }

  function route() { var m = location.hash.replace(/^#\/?/, "").split("/"); return pages[m[0]] ? [m[0], decodeURIComponent(m[1] || ""), decodeURIComponent(m[2] || "")] : ["", "", ""]; }
  // The branded opening screen. It lifts once there is something to see, and never flashes past too quickly.
  function lift() {
    var l = document.getElementById("ld"); if (!l || l.dataset.up) return; l.dataset.up = "1";
    setTimeout(function () { l.classList.add("ld--out"); setTimeout(function () { l.classList.add("ld--gone"); window.dispatchEvent(new Event("cca:loader-finished")); }, quiet ? 0 : 850); }, quiet ? 0 : Math.max(0, 1500 - performance.now()));
  }
  function show(focus) {
    if (!D) return; if (!shell) frame(); lift();
    var r = route(), v = app.querySelector(".sd-view"), page = r[0] + "/" + r[1] + "/" + r[2], same = page === prev, enter = prev === "" || (focus && !same); prev = page;
    T = null; var html = pages[r[0]](r[1], r[2]), top = app.querySelector(".sd-banner"), room = html.indexOf('<div class="sd-room') === 0;
    v.innerHTML = (D.preview ? '<p class="sd-preview">Studio preview: this is what ' + h(D.student.full_name || "this student") + ' sees. <a href="/studio/">Back to Studio</a></p>' : "") + html;
    top.hidden = !T; root.classList.toggle("in-room", !T); if (T) { top.querySelector("[data-h1]").innerHTML = T.t; top.querySelector("[data-lead]").innerHTML = T.p; top.querySelector("[data-facts]").innerHTML = T.f || ""; } top.classList.toggle("has-facts", !!(T && T.f)); top.classList.toggle("is-inner", r[0] !== "");
    if (enter && T) setTimeout(function () { window.dispatchEvent(new Event("cca:drop")); }, 30);
    if (room) { panel(); openUnit(); } else U = null;
    if (r[0] === "settings") security(r[1] === "security" && enter);
    if (window.ccaCarousel) window.ccaCarousel();
    clocks();
    marks(); alive(v, enter, focus);
    if (!focus) return;
    var tabs = null, on = null;
    v.focus({ preventScroll: true }); window.scrollTo(0, 0); requestAnimationFrame(function () { window.scrollTo(0, 0); });
  }
  // Movement, as on the CCA website. Off for calm mode, reduced motion and data saver.
  function alive(v, enter, tabbed) {
    if (quiet) return;
    var L = v.querySelector("[data-loop]"), save = navigator.connection && navigator.connection.saveData;
    if (L && !save) { var m = document.createElement("video"); m.muted = m.loop = m.playsInline = true; m.setAttribute("aria-hidden", "true"); m.tabIndex = -1; m.src = "/assets/video/bg/" + L.dataset.loop + (innerWidth < 700 ? "-mobile" : "-desktop") + ".mp4?v=8"; L.insertBefore(m, L.firstChild); m.oncanplay = function () { L.classList.add("has-loop"); }; var pl = m.play(); if (pl && pl.catch) pl.catch(function () {}); }
    if (!enter) return;
    v.querySelectorAll(".sd-promo, .sd-card, .sd-hero > *, .sd-inside > section, .sd-teacher > div").forEach(function (el, i) {
      if (el.parentElement.closest(".sd-rise")) return; el.classList.add("sd-rise"); el.style.animationDelay = Math.min(i * 55, 440) + "ms";
      el.addEventListener("animationend", function (e) { if (e.target === el) { el.classList.remove("sd-rise"); el.style.animationDelay = ""; } });
    });
    if (enter) app.querySelectorAll(".sd-facts b").forEach(function (b) { var n = +b.textContent, t0 = 0; if (!n) return; requestAnimationFrame(function f(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / 700); b.textContent = Math.round(n * k); if (k < 1) requestAnimationFrame(f); }); });
  }
  function cheer(el) {
    if (quiet) return; var r = el.getBoundingClientRect(), c = document.createElement("div"); c.className = "sd-cheer"; c.style.left = r.left + r.width / 2 + "px"; c.style.top = r.top + "px";
    for (var i = 0; i < 22; i++) { var a = Math.PI * (1.1 + .8 * i / 21), d = 70 + (i * 37) % 90; c.innerHTML += '<i style="--x:' + Math.round(Math.cos(a) * d) + "px;--y:" + Math.round(Math.sin(a) * d) + "px;--r:" + (i * 67 % 360) + 'deg"></i>'; }
    document.body.appendChild(c); setTimeout(function () { c.remove(); }, 1300);
  }
  // The website's own list of open programmes and new articles. The dashboard still opens if it is slow or missing.
  function feed() { return Promise.race([fetch("/dashboard-feed.json").then(function (r) { return r.json(); }).then(function (x) { F = x; }).catch(function () {}), new Promise(function (r) { setTimeout(r, 1800); })]); }
  function org() { return viewAs ? Promise.resolve() : sb.rpc("my_organisation").then(function (r) { ORG = r.data || null; }); }
  function token() { return sb.auth.getSession().then(function (r) { return r.data.session && r.data.session.access_token; }); }
  function load() {
    return sb.rpc("student_portal", viewAs ? { p_view_as: viewAs } : {}).then(function (r) {
      if (r.error) throw r.error; D = r.data; getPhoto(); return D;
    });
  }

  // ── actions ──
  app.addEventListener("click", function (e) {
    var cp = e.target.closest("[data-copy]");
    var tu = e.target.closest("[data-topup]"); if (tu) { topUp(tu.dataset.topup); return; }
    var tl = e.target.closest("[data-till]"); if (tl) { tillPay(tl.dataset.till); return; }
    if (cp) { var done = function () { cp.textContent = "Copied"; setTimeout(function () { cp.textContent = "Copy"; }, 1800); }; if (navigator.clipboard) navigator.clipboard.writeText(cp.dataset.copy).then(done, function () {}); return; }
    var t = e.target;
    if (t.closest("[data-out]")) { sb.auth.signOut({ scope: "local" }).then(function () { location.href = "/dashboard/"; }); return; }
    if (t.closest("[data-more]")) { sheet(); return; }
    if (t.closest("[data-mode],[data-tone]")) { var n = root.getAttribute("data-theme") === "dark" ? "light" : "dark"; root.setAttribute("data-theme", n); try { localStorage.setItem("cca-theme", n); } catch (x) { /* not remembered */ } modeMark(); return; }
    var ao = t.closest("[data-annof]"); if (ao) { annOf = ao.dataset.annof; show(); return; }
    var here = t.closest("[data-nav]"); if (here && here.dataset.nav === location.hash.replace(/^#\/?/, "")) window.scrollTo({ top: 0, behavior: quiet ? "auto" : "smooth" });
    if (t.closest("[data-swap]")) { MODE = MODE === "client" ? "student" : "client"; try { localStorage.setItem("cca-mode", MODE); } catch (x) { /* this visit only */ } location.hash = "#/"; location.reload(); return; }
    if (t.closest("[data-menu]")) { sheet(); return; }
    if (t.closest("[data-list]")) { var rm = app.querySelector(".sd-room"), w = rm.classList.toggle("is-wide"), lb = t.closest("[data-list]"); lb.setAttribute("aria-expanded", String(!w)); lb.querySelector("span").textContent = w ? "Show lessons" : "Hide lessons"; if (!small()) try { localStorage.setItem("cca-list", w ? "off" : "on"); } catch (x) { /* not remembered */ } return; }
    var lt = t.closest("[data-ltab]"); if (lt) { saveNote(); U.tab = lt.dataset.ltab; panel(); return; }
    var rp = t.closest("[data-reply]"); if (rp) { var bx = app.querySelector('[data-rebox="' + rp.dataset.reply + '"]'); bx.innerHTML = '<form class="sd-form sd-say__re" data-form="say" data-parent="' + rp.dataset.reply + '"><div data-note></div><label>Your reply<textarea name="body" rows="2" maxlength="2000" required></textarea></label><div><button class="sd-btn" type="submit">Reply</button></div></form>'; bx.querySelector("textarea").focus(); return; }
    var us = t.closest("[data-unsay]"); if (us) { ask("Remove this message?", "It will disappear for everyone in the programme.", "Yes, remove it", "Keep it").then(function (y) { if (y) sb.rpc("remove_comment", { p_id: us.dataset.unsay }).then(openUnit); }); return; }
    if (t.closest("[data-stay]")) { clearInterval(auto); app.querySelector(".sd-video__out").remove(); return; }
    if (t.closest("[data-prefs]")) { prefsOpen = !prefsOpen; show(); app.querySelector("[data-prefs]").focus(); return; }
    var pl = t.closest("[data-play]"); if (pl) { play(pl.parentElement); return; }
    var dn = t.closest("[data-done]"); if (dn) { if (!D.preview) setDone(U.p.done.indexOf(U.u.id) < 0); return; }
    var um = t.closest("[data-unmail]"); if (um) {
      ask("Remove " + um.dataset.unmail + "?", "This email will no longer open your account. Your purchases and certificates stay. You can add it again any time with a code.", "Yes, remove it", "Keep it").then(function (y) {
        if (!y) return; um.disabled = true; sb.rpc("remove_my_email", { p_email: um.dataset.unmail }).then(function (r) { if (r.error) { um.disabled = false; return note(app.querySelector("[data-emailnote]"), r.error.message, true); } return load().then(function () { show(); note(app.querySelector("[data-emailnote]"), um.dataset.unmail + " no longer opens this account."); }); });
      }); return;
    }
    if (t.closest("[data-nophoto]")) { var old = D.student.photo_path; if (D.preview) return; sb.rpc("set_my_photo", { p_path: null }).then(function (r) { if (r.error) return; sb.storage.from("student-photos").remove([old]); D.student.photo_path = null; photo = ""; faces(); show(); }); return; }
    var f = t.closest("[data-file]"); if (f) { busy(f, "Preparing…"); sb.storage.from("student-files").createSignedUrl(f.dataset.file, 300, { download: true }).then(function (r) { busy(f); if (r.error || !r.data) f.textContent = "Not available, please WhatsApp us"; else location.href = r.data.signedUrl; }); }
  });
  var auto = 0, noteT = 0;
  function setDone(on) {
    var p = U.p, id = U.u.id, has = p.done.indexOf(id) > -1, b = app.querySelector("[data-done]"); if (on === has) return; if (b) b.disabled = true;
    sb.rpc("set_my_progress", { p_unit: id, p_done: on }).then(function (r) {
      if (b) b.disabled = false; if (r.error) return; if (on) { p.done.push(id); if (b) cheer(b); } else p.done.splice(p.done.indexOf(id), 1); if (!U || U.u.id !== id || !b) return;
      b.setAttribute("aria-pressed", String(on)); b.classList.toggle("is-done", on); b.querySelector("span").textContent = on ? "Completed" : "Mark complete"; app.querySelector(".sd-room__bar .sd-progress").outerHTML = progress(p);
      var A = units(p); app.querySelector(".sd-room__list ol").innerHTML = A.map(function (x, k) { return lessonRow(p, x, k, x.id === id); }).join("");
    });
  }
  // When a video finishes: mark it complete, then offer the next lesson with a short countdown.
  function ended(box) {
    if (!U || box.dataset.unit !== U.u.id || box.querySelector(".sd-video__out")) return; keep(U.u.id, 0); if (!D.preview) setDone(true);
    var A = units(U.p), nx = A[A.findIndex(function (x) { return x.id === U.u.id; }) + 1]; if (!nx || !nx.video) return; var n = 8, go = path(U.p, nx);
    box.insertAdjacentHTML("beforeend", '<div class="sd-video__out"><p>Up next: <b>' + h(nx.label) + '</b><br><span data-in>Starting in 8 seconds</span></p><div class="sd-row"><a class="sd-btn" href="' + go + '">Watch now</a><button class="sd-btn sd-btn--line" type="button" data-stay>Stay here</button></div></div>');
    clearInterval(auto); auto = setInterval(function () { var c = box.querySelector("[data-in]"); if (!c || !box.isConnected) return clearInterval(auto); n--; c.textContent = "Starting in " + n + " second" + (n === 1 ? "" : "s"); if (n < 1) { clearInterval(auto); location.hash = go; } }, 1000);
  }
  function saveNote() { clearTimeout(noteT); var t = app.querySelector("[data-note1]"), id = U && U.u.id; if (!t || D.preview || !U.data || t.value === U.data.note) return; var v = t.value, m = app.querySelector("[data-saved]"); U.data.note = v; sb.rpc("save_my_note", { p_unit: id, p_body: v }).then(function (r) { if (m) m.textContent = r.error ? "Not saved. Please check your connection." : "Saved"; }); }
  app.addEventListener("input", function (e) { if ("note1" in e.target.dataset) { app.querySelector("[data-saved]").textContent = "Saving…"; clearTimeout(noteT); noteT = setTimeout(saveNote, 900); } });
  window.addEventListener("pagehide", function () { if (U) saveNote(); });
  document.addEventListener("click", function (e) { var m = app.querySelector(".sd-me[open]"); if (m && !m.contains(e.target)) m.open = false; });

  // Plays inside the dashboard. If YouTube does not allow that for a video, shows a clear button to watch it there.
  function play(box) {
    var m = box.dataset.video, f = document.createElement("iframe"); f.title = "Recording"; f.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin";
    f.src = "https://www.youtube-nocookie.com/embed/" + m + (m.indexOf("?") > 0 ? "&" : "?") + (box.dataset.unit && spot(box.dataset.unit) ? "start=" + spot(box.dataset.unit) + "&" : "") + "autoplay=1&rel=0&enablejsapi=1&origin=" + encodeURIComponent(location.origin);
    f.onload = function () { f.contentWindow.postMessage('{"event":"listening","id":1}', "*"); };
    box.querySelector("[data-play]").hidden = true; box.appendChild(f); f.focus();
  }
  window.addEventListener("message", function (e) {
    if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return; var d; try { d = JSON.parse(e.data); } catch (x) { return; }
    var fr = Array.prototype.filter.call(app.querySelectorAll(".sd-video iframe"), function (f) { return f.contentWindow === e.source; })[0], inf = d.info;
    if (fr && fr.parentElement.dataset.unit) { var bx = fr.parentElement; if (d.event === "onStateChange" && inf === 0 || inf && inf.playerState === 0) ended(bx); else if (inf && inf.currentTime > 20) { var nowT = Math.floor(inf.currentTime / 5); if (bx.dataset.t !== String(nowT)) { bx.dataset.t = nowT; if (!inf.duration || inf.duration - inf.currentTime > 30) keep(bx.dataset.unit, inf.currentTime); } } }
    if (d.event !== "onError" || [100, 101, 150, 153].indexOf(+(d.info && d.info.errorCode || d.info)) < 0) return;
    app.querySelectorAll(".sd-video iframe").forEach(function (f) { if (f.contentWindow !== e.source) return; var b = f.parentElement; f.remove(); b.insertAdjacentHTML("beforeend", '<div class="sd-video__out"><p>This recording opens on YouTube.</p><a class="sd-btn" href="' + b.dataset.open + '" target="_blank" rel="noopener">Watch on YouTube</a></div>'); });
  });
  app.addEventListener("error", function (e) { var i = e.target; if (!i.classList || !i.classList.contains("sd-thumb")) return; if (/maxres/.test(i.src)) i.src = i.src.replace("maxresdefault", "hqdefault"); else i.remove(); }, true);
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
    if (k === "details") sb.rpc("update_my_profile", { p_name: f.name.value, p_phone: full(f, "phone"), p_phone2: full(f, "phone2"), p_whatsapp_same: f.same.checked, p_whatsapp: full(f, "whatsapp") }).then(function (r) { busy(b); if (r.error) return note(n, r.error.message || "We could not save that. Please try again.", true); Object.assign(D.student, r.data); show(); if (!photo) faces(); n = app.querySelector('[data-form="details"] [data-note]'); note(n, "Saved."); n.scrollIntoView({ block: "center" }); });
    if (k === "org") sb.rpc("save_my_organisation", { p_name: f.org.value, p_kind: f.kind.value }).then(function (r) { busy(b); if (r.error) return note(n, r.error.message, true); ORG = r.data; note(n, "Saved."); });
    if (k === "say") { var uid = U.u.id; sb.rpc("add_comment", { p_unit: uid, p_body: f.body.value, p_parent: f.dataset.parent || null }).then(function (r) { busy(b); if (r.error) return note(n, r.error.message, true); if (U && U.u.id === uid) { U.data = r.data; panel(); } }); }
    if (k === "password") sb.auth.updateUser({ password: f.pw.value }).then(function (r) { busy(b); f.pw.value = ""; note(n, r.error ? r.error.message : "Password saved.", !!r.error); });
    if (k === "link") { var em = f.email.value.trim().toLowerCase(); if (D.emails.some(function (x) { return x.email === em && x.confirmed; })) { busy(b); return note(n, "That email is already on this account."); }
      token().then(function (t) { return call({ action: "link-start", email: em }, t); }).then(function () {
        var box = app.querySelector("[data-link]"); box.innerHTML = '<h3>Enter the code</h3><p class="sd-mute">We sent it to <b>' + h(em) + '</b>. It lasts 15 minutes.</p><form class="sd-form" data-form="code" data-email="' + h(em) + '" style="margin-top:12px"><div data-note></div><label>Code from the email<input class="is-code" name="code" required inputmode="numeric" autocomplete="one-time-code" maxlength="8"></label><div><button class="sd-btn" type="submit">Connect this email</button></div></form>'; box.querySelector("input").focus();
      }).catch(function (x) { busy(b); note(n, x.message, true); }); }
    if (k === "code") token().then(function (t) { return call({ action: "link-confirm", email: f.dataset.email, code: f.code.value }, t); }).then(load).then(function () { show(); note(app.querySelector("[data-link] [data-note]"), f.dataset.email + " is now connected. Any purchases on it are in My programmes."); }).catch(function (x) { busy(b); note(n, x.message || "Please try again.", true); });
  });
  window.addEventListener("hashchange", function () { show(true); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && D && !D.preview && !paying && now() - last > 300000) { last = now(); load().then(function () { if (["settings"].indexOf(route()[0]) < 0) show(); resumePay(); }).catch(function () {}); } });

  var topBtn = document.querySelector("[data-to-top]");
  if (topBtn) {
    window.addEventListener("scroll", function () { topBtn.classList.toggle("is-visible", window.scrollY > 500); }, { passive: true });
    topBtn.onclick = function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: quiet ? "auto" : "smooth" }); var v = app.querySelector(".sd-view"); if (v) v.focus({ preventScroll: true }); };
  }

  // ── start ──
  var last = 0, started = "";
  function begin(session) {
    if (!session) { started = ""; door(hashErr ? "That sign-in link has expired. Please ask for a code." : "", true); hashErr = null; return; }
    me = (session.user.email || "").toLowerCase(); if (started === me) return; started = me; last = now();
    if (/access_token|error=/.test(location.hash) || location.pathname.indexOf("/account") === 0) history.replaceState(null, "", "/dashboard/" + location.search + (/^#\//.test(location.hash) ? location.hash : ""));
    app.innerHTML = '<p class="sd-wait" role="status">Opening your CCA dashboard…</p>'; shell = false;
    sb.auth.mfa.getAuthenticatorAssuranceLevel().then(function (l) { if (l.data && l.data.nextLevel === "aal2" && l.data.currentLevel !== "aal2") stepApp(session); else open(); });
  }
  function open() {
    Promise.all([load(), feed(), org()]).then(function () { show(); resumePay(); if (!viewAs) { sb.rpc("note_device").then(function () {}); sb.rpc("note_activity", { p_kind: "visit" }).then(function () {}); } }).catch(function (e) {
      started = ""; if (/JWT|expired|Please sign in/i.test(e.message || "")) { sb.auth.signOut({ scope: "local" }); return; }
      lift(); app.innerHTML = '<p class="sd-wait">We could not open your dashboard just now.<br><button class="sd-link" type="button" onclick="location.reload()">Try again</button> or <a href="' + WA + '">WhatsApp us</a>.</p>';
    });
  }
  sb.auth.onAuthStateChange(function (ev, s) { if (ev === "INITIAL_SESSION" || ev === "SIGNED_IN" || ev === "SIGNED_OUT") setTimeout(function () { begin(s); }, 0); });
})();
