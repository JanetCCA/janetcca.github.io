// CCA portal: Janet's studio (/studio/), certificates (/certificate/) and certificate check (/verify/). The student dashboard is student.js.
(function () {
  "use strict";
  var URL_ = "https://ooffjecrfouhrlttonft.supabase.co";
  var KEY = "sb_publishable_K_32ngC-3_0HFFkRdzMVIA_qmb2w7wh";
  var root = document.querySelector("[data-portal]");
  if (!root || !window.supabase) return;
  var page = root.getAttribute("data-portal");
  var sb = window.supabase.createClient(URL_, KEY, { auth: { flowType: "implicit", persistSession: true, detectSessionInUrl: true } });

  // ── helpers ──
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function kes(n) { return n == null || n === "" ? "—" : "KES " + Number(n).toLocaleString("en-KE"); }
  function day(d) { if (!d) return "—"; var x = new Date(d); return isNaN(x) ? esc(d) : x.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); }
  function el(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; }
  function skillsBlock(c) {
    var list = c.skills || [];
    if (!list.length) return "";
    return '<section class="pt-card cert-skills"><p class="pt-kick">What ' + esc(c.full_name) + ' can do</p><h2>Skills covered</h2><ul>' +
      list.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") +
      '</ul><p class="pt-note">These are the skills covered in the ' + esc(c.programme || "programme") + '.</p></section>';
  }
  function slugify(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60); }
  function say(msg, bad) { var n = root.querySelector(".pt-msg"); if (!n) { n = el('<p class="pt-msg" role="status"></p>'); root.prepend(n); } n.textContent = msg; n.classList.toggle("is-bad", !!bad); n.hidden = !msg; if (msg) setTimeout(function () { if (n.textContent === msg) n.hidden = true; }, 5000); }
  function formData(f) { var o = {}; new FormData(f).forEach(function (v, k) { o[k] = typeof v === "string" ? v.trim() : v; }); return o; }
  function nz(v) { return v === "" || v == null ? null : v; }
  function num(v) { return v === "" || v == null ? null : Number(v); }
  var STATUS = { pending: "Awaiting payment", partial: "Part paid", paid: "Paid", refunded: "Refunded", rejected: "Not confirmed" };
  var KINDS = ["enquiry", "call", "meeting", "email", "proposal", "invoice", "payment", "delivery", "report", "result", "note"];


  // ── certificate generator (public, by code) ──
  function loadImg(src) { return new Promise(function (res, rej) { var i = new Image(); i.crossOrigin = "anonymous"; i.onload = function () { res(i); }; i.onerror = rej; i.src = src; }); }
  function wrap(ctx, text, maxW) { var words = String(text || "").split(/\s+/), lines = [], line = ""; words.forEach(function (w) { var t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }); if (line) lines.push(line); return lines; }
  function longDate(d) { var x = new Date(d); return isNaN(x) ? String(d || "") : x.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }); }
  function drawCert(c, tplUrl) {
    var W = 2000, Hh = 1414, cv = document.createElement("canvas"); cv.width = W; cv.height = Hh;
    var x = cv.getContext("2d"), serif = '"Cormorant Garamond", Georgia, serif';
    var fontsReady = (document.fonts && document.fonts.load) ? Promise.all([document.fonts.load("600 120px " + serif), document.fonts.load("italic 500 120px " + serif)]).catch(function () {}) : Promise.resolve();
    return fontsReady.then(function () {
      if (tplUrl) return loadImg(tplUrl).then(function (img) { x.drawImage(img, 0, 0, W, Hh); return true; }).catch(function () { return false; });
      return false;
    }).then(function (hasTpl) {
      x.textAlign = "center"; x.textBaseline = "alphabetic";
      if (!hasTpl) {
        x.fillStyle = "#FEF2EA"; x.fillRect(0, 0, W, Hh);
        var g = x.createRadialGradient(W / 2, Hh * .45, 50, W / 2, Hh * .45, W * .7); g.addColorStop(0, "rgba(252,205,172,.55)"); g.addColorStop(1, "rgba(252,205,172,0)"); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
        x.strokeStyle = "#231810"; x.lineWidth = 14; x.strokeRect(46, 46, W - 92, Hh - 92);
        x.strokeStyle = "#AE7F62"; x.lineWidth = 3; x.strokeRect(84, 84, W - 168, Hh - 168);
        return loadImg("/assets/img/cca-logo-light.png").then(function (logo) { var lw = 420, lh = logo.height * lw / logo.width; x.drawImage(logo, (W - lw) / 2, 150, lw, lh); }).catch(function () {}).then(function () {
          x.fillStyle = "#AE7F62"; x.font = "600 40px " + serif; x.letterSpacing = "10px"; x.fillText("CERTIFICATE OF COMPLETION", W / 2, 400); x.letterSpacing = "0px";
          x.fillStyle = "#613D28"; x.font = "italic 500 46px " + serif; x.fillText("This certifies that", W / 2, 500);
          x.fillStyle = "#231810"; var fs = 150; x.font = "600 " + fs + "px " + serif; while (x.measureText(c.full_name).width > W - 400 && fs > 70) { fs -= 6; x.font = "600 " + fs + "px " + serif; } x.fillText(c.full_name, W / 2, 680);
          x.strokeStyle = "#AE7F62"; x.lineWidth = 2; x.beginPath(); x.moveTo(W / 2 - 420, 730); x.lineTo(W / 2 + 420, 730); x.stroke();
          x.fillStyle = "#613D28"; x.font = "italic 500 46px " + serif; x.fillText("has successfully completed", W / 2, 820);
          x.fillStyle = "#231810"; x.font = "600 62px " + serif; wrap(x, c.programme || "", W - 500).slice(0, 3).forEach(function (l, i) { x.fillText(l, W / 2, 910 + i * 74); });
          x.fillStyle = "#613D28"; x.font = "500 40px " + serif; x.fillText("Awarded " + longDate(c.issued_on) + (c.expires_on ? "  ·  Valid until " + longDate(c.expires_on) : ""), W / 2, 1150);
          x.textAlign = "left"; x.fillStyle = "#231810"; x.font = "italic 600 54px " + serif; x.fillText("Janet Gathuru", 230, 1225);
          x.strokeStyle = "#231810"; x.lineWidth = 2; x.beginPath(); x.moveTo(230, 1250); x.lineTo(700, 1250); x.stroke();
          x.fillStyle = "#613D28"; x.font = "500 32px " + serif; x.fillText("Founder & CEO, Confident Creator Academy", 230, 1295);
          x.textAlign = "right"; x.fillStyle = "#613D28"; x.font = "500 32px " + serif; x.fillText("Certificate no. " + c.code, W - 230, 1250); x.fillText("Check it at confidentcreatoracademy.com/verify", W - 230, 1295);
          return cv;
        });
      }
      // On a Canva design: name, programme, date and code over the blank areas
      x.fillStyle = "#231810"; var fs2 = 140; x.font = "600 " + fs2 + "px " + serif; while (x.measureText(c.full_name).width > W - 500 && fs2 > 70) { fs2 -= 6; x.font = "600 " + fs2 + "px " + serif; } x.fillText(c.full_name, W / 2, Hh * .5);
      x.font = "600 56px " + serif; wrap(x, c.programme || "", W - 600).slice(0, 2).forEach(function (l, i) { x.fillText(l, W / 2, Hh * .62 + i * 66); });
      x.font = "500 34px " + serif; x.fillStyle = "#613D28"; x.fillText("Awarded " + longDate(c.issued_on) + (c.expires_on ? "  ·  Valid until " + longDate(c.expires_on) : "") + "  ·  Certificate no. " + c.code, W / 2, Hh * .86);
      return cv;
    });
  }
  if (page === "certificate") {
    var qs = new URLSearchParams(location.search), code = qs.get("code"), sample = qs.get("sample");
    var box = root;
    function show(c) {
      drawCert(c, c.template_url).then(function (cv) {
        var url = cv.toDataURL("image/png"), y = new Date(c.issued_on);
        var li = "https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=" + encodeURIComponent(c.programme || "Certificate") + "&organizationName=" + encodeURIComponent("Confident Creator Academy") + "&issueYear=" + y.getFullYear() + "&issueMonth=" + (y.getMonth() + 1) + (c.expires_on ? "&expirationYear=" + c.expires_on.slice(0, 4) + "&expirationMonth=" + +c.expires_on.slice(5, 7) : "") + "&certUrl=" + encodeURIComponent(location.origin + "/verify/?code=" + c.code) + "&certId=" + encodeURIComponent(c.code);
        box.innerHTML = '<figure class="cert-fig"><img class="cert-img cert-print" alt="Certificate for ' + esc(c.full_name) + '" src="' + url + '"></figure>' +
          (sample ? '<p class="pt-note">This is a sample, so you can see how the design looks.</p>' :
          '<div class="pt-row cert-actions"><a class="btn" download="CCA-certificate-' + esc(c.code) + '.png" href="' + url + '">Download image</a><button type="button" class="btn btn--ghost" data-print>Save as PDF</button><a class="btn btn--ghost" href="' + li + '" target="_blank" rel="noopener">Add to LinkedIn</a></div>' +
          '<p class="pt-note">Anyone can check this certificate is genuine at <a href="/verify/?code=' + encodeURIComponent(c.code) + '">confidentcreatoracademy.com/verify</a> with code ' + esc(c.code) + '.</p>');
        box.insertAdjacentHTML("beforeend", skillsBlock(c));
        var pb = box.querySelector("[data-print]"); if (pb) pb.onclick = function () { window.print(); };
      });
    }
    if (sample) {
      var pid = qs.get("programme");
      (pid ? sb.from("programmes").select("title,cert_template_url").eq("id", pid).single() : Promise.resolve({ data: null })).then(function (pr) {
        sb.from("settings").select("value").eq("key", "default_cert_template").maybeSingle().then(function (st) {
          var p = pr.data || {};
          show({ code: "CCA-SAMPLE", full_name: "Wanjiru Kamau", programme: p.title || "From Expertise to Clients Masterclass", issued_on: new Date().toISOString().slice(0, 10), status: "valid", template_url: p.cert_template_url || (st.data && st.data.value) || null });
        });
      });
      return;
    }
    if (!code) { box.innerHTML = '<div class="pt-card"><h2>Find your certificate</h2><p>Sign in to <a href="/account/">your account</a> to see and download your certificates.</p></div>'; return; }
    sb.rpc("verify_certificate", { p_code: code }).then(function (r) {
      var c = r.data && r.data[0];
      if (r.error || !c) { box.innerHTML = '<div class="pt-card is-bad"><h2>Certificate not found</h2><p>Check the code, or sign in to <a href="/account/">your account</a>.</p></div>'; return; }
      if (c.status !== "valid") { box.innerHTML = c.status === "expired" ? '<div class="pt-card is-bad"><h2>This certificate has expired</h2><p>It was valid until ' + day(c.expires_on) + '. Completing updated training earns a new certificate.</p><p><a class="btn" href="/learn/">See current training</a></p></div>' : '<div class="pt-card is-bad"><h2>This certificate has been revoked</h2><p>Confident Creator Academy has withdrawn it. <a href="/contact/">Contact us</a> if you think this is a mistake.</p></div>'; return; }
      show(c);
    });
    return;
  }

  // ── certificate check (public) ──
  if (page === "verify") {
    var vf = root.querySelector("form"), out = root.querySelector(".pt-out");
    function check(code) {
      if (!code) return;
      out.innerHTML = "<p>Checking…</p>";
      sb.rpc("verify_certificate", { p_code: code }).then(function (r) {
        var c = r.data && r.data[0];
        if (r.error || !c) { out.innerHTML = '<div class="pt-card is-bad"><h2>No certificate found</h2><p>Check the code and try again. Codes look like CCA-2027-0001.</p></div>'; return; }
        out.innerHTML = '<div class="pt-card ' + (c.status === "valid" ? "is-ok" : "is-bad") + '"><p class="pt-kick">' + (c.status === "valid" ? "Valid certificate" : c.status === "expired" ? "This certificate has expired" : "This certificate has been revoked") + "</p><h2>" + esc(c.full_name) + "</h2><p>" + esc(c.programme || "") + "</p><p>Issued " + day(c.issued_on) + (c.expires_on ? (c.status === "expired" ? " · Expired after " : " · Valid until ") + day(c.expires_on) : "") + " · Code " + esc(c.code) + "</p>" + (c.status === "valid" ? '<a class="btn" href="/certificate/?code=' + encodeURIComponent(c.code) + '">View certificate</a>' : c.status === "expired" ? "<p>It was genuinely issued by Confident Creator Academy, and its validity period has ended.</p>" : "<p>Confident Creator Academy has withdrawn it. It should not be accepted as proof of completion.</p>") + "</div>";
        if (c.status === "valid") out.insertAdjacentHTML("beforeend", skillsBlock(c));
      });
    }
    vf.addEventListener("submit", function (e) { e.preventDefault(); check(vf.code.value.trim()); });
    var q = new URLSearchParams(location.search).get("code"); if (q) { vf.code.value = q; check(q); }
    return;
  }

  // ── sign in ──
  function signInView(intro) {
    root.innerHTML = '<div class="pt-card pt-signin"><h2>Sign in</h2><p>' + intro + '</p>' +
      '<form class="pt-form"><label>Your email address<input type="email" name="email" required autocomplete="email" inputmode="email"></label>' +
      '<button class="btn" type="submit">Email me a code</button></form>' +
      '<p class="pt-note">or</p><button class="btn btn--ghost" type="button" data-google>Continue with Google</button>' +
      '<p class="pt-note">No password needed. We email you a code to type here.</p></div>';
    var f = root.querySelector("form");
    root.querySelector("[data-google]").addEventListener("click", function () {
      sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } }).then(function (r) {
        if (r.error) say("Google sign-in is not ready yet: " + r.error.message, true);
      });
    });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = f.email.value.trim().toLowerCase(), b = f.querySelector("button");
      b.disabled = true; b.textContent = "Sending…";
      fetch(URL_ + "/functions/v1/student-auth", { method: "POST", headers: { "content-type": "application/json", apikey: KEY }, body: JSON.stringify({ action: "sign-in", email: email }) }).then(function (r) { return r.json(); }).then(function (r) {
        if (!r.ok) throw new Error(r.error || "Please try again, or continue with Google.");
        root.querySelector(".pt-signin").innerHTML = "<h2>Enter your code</h2><p>We sent it to <b>" + esc(email) + '</b>. Check spam if it does not arrive.</p><form class="pt-form"><label>Code from the email<input name="code" required inputmode="numeric" autocomplete="one-time-code" maxlength="10"></label><button class="btn" type="submit">Sign in</button></form>';
        var c = root.querySelector("form"); c.code.focus();
        c.onsubmit = function (ev) { ev.preventDefault(); sb.auth.verifyOtp({ email: email, token: c.code.value.replace(/\D/g, ""), type: "email" }).then(function (x) { if (x.error) say("That code did not work. Please check it and try again.", true); }); };
      }).catch(function (er) { b.disabled = false; b.textContent = "Email me a code"; say("We could not send the code: " + er.message, true); });
    });
  }
  function bar(email, extra) {
    return '<div class="pt-bar"><span>Signed in as <b>' + esc(email) + "</b></span>" + (extra || "") + '<button type="button" class="pt-link" data-out>Sign out</button></div>';
  }
  root.addEventListener("click", function (e) { if (e.target.closest("[data-out]")) sb.auth.signOut().then(function () { location.reload(); }); });

  function start() {
    sb.auth.getSession().then(function (r) {
      var s = r.data && r.data.session;
      if (!s) { signInView("Your private CCA studio. Only Janet's addresses can open it."); return; }
      var email = (s.user.email || "").toLowerCase();
      sb.auth.mfa.getAuthenticatorAssuranceLevel().then(function (l) { if (l.data && l.data.nextLevel === "aal2" && l.data.currentLevel !== "aal2") appCode(email); else { studio(email); sb.rpc("note_device").then(function () {}); } });
    });
  }
  // Two-step verification is on for this address: ask for the phone app's code before the Studio opens.
  function appCode(email) {
    root.dataset.ready = "1";
    root.innerHTML = bar(email) + '<div class="pt-card pt-signin"><h2>One more step</h2><p>Open the authenticator app on your phone and type the 6-number code for <b>CCA</b>.</p><form class="pt-form"><label>Code from your app<input name="code" required inputmode="numeric" autocomplete="one-time-code" maxlength="7"></label><button class="btn" type="submit">Open the Studio</button></form></div>';
    var f = root.querySelector("form"), b = f.querySelector("button"); f.code.focus();
    f.onsubmit = function (e) {
      e.preventDefault(); b.disabled = true;
      sb.auth.mfa.listFactors().then(function (r) { var t = ((r.data && r.data.all) || []).filter(function (x) { return x.factor_type === "totp" && x.status === "verified"; })[0]; if (!t) return sb.auth.signOut({ scope: "local" }).then(function () { location.reload(); });
        return sb.auth.mfa.challengeAndVerify({ factorId: t.id, code: f.code.value.replace(/\D/g, "") }).then(function (x) { b.disabled = false; if (x.error) { say("That code did not work. Codes change every 30 seconds, so type the newest one.", true); f.code.select(); } else start(); }); });
    };
  }
  sb.auth.onAuthStateChange(function (ev) { if (ev === "SIGNED_IN" && !root.dataset.ready) { root.dataset.ready = "1"; setTimeout(start, 0); } });
  start();

  // ── Janet's studio ──
  function studio(email) {
    root.dataset.ready = "1";
    sb.rpc("is_admin").then(function (r) {
      if (r.data !== true) { root.innerHTML = bar(email) + '<div class="pt-card"><h2>This page is private</h2><p>It opens only for Janet. Looking for your own account? <a href="/dashboard/">Open your student dashboard</a>.</p></div>'; return; }
      var tabs = [["overview", "Overview"], ["payments", "Payments"], ["people", "People"], ["programmes", "Programmes"], ["announce", "Announcements"], ["talk", "Discussions"], ["students", "Students"], ["clients", "Clients"], ["certs", "Certificates"], ["cases", "Case studies"]];
      var cur = location.hash === "#payments" ? "payments" : sessionStorage.getItem("stTab") || "overview", state = { prog: "", client: null };
      root.innerHTML = bar(email, '<a class="pt-link" href="/dashboard/">My student view</a><a class="pt-link" href="/dashboard/#/settings/security">Sign-in security</a>') +
        '<div class="pt-switch pt-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '">' + t[1] + "</button>"; }).join("") + '<a class="pt-link" href="/admin/" style="margin-left:auto;align-self:center">Website admin &rarr;</a></div><div class="pt-view"></div>';
      var V = root.querySelector(".pt-view");
      function mark(t) { cur = t; sessionStorage.setItem("stTab", t); root.querySelectorAll("[data-tab]").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.tab === t); }); }
      function go(t) { mark(t); ({ overview: overview, payments: payments, people: people, programmes: progs, announce: announce, talk: talk, students: students, clients: clients, certs: certs, cases: cases })[t](); }
      root.querySelector(".pt-tabs").addEventListener("click", function (e) { var b = e.target.closest("[data-tab]"); if (b) { if (b.dataset.tab !== "clients") state.client = null; state.from = b.dataset.tab; go(b.dataset.tab); } });
      function done(r, ok) { if (r.error) { say(r.error.message, true); return false; } if (ok) say(ok); return true; }
      function uploadTpl(file, name) {
        var ext = (file.name.split(".").pop() || "png").toLowerCase(), path = name + "-" + Date.now() + "." + ext;
        return sb.storage.from("cert-templates").upload(path, file, { upsert: true, contentType: file.type || "image/png" }).then(function (r) { if (r.error) throw r.error; return sb.storage.from("cert-templates").getPublicUrl(path).data.publicUrl; });
      }
      var TPL_HELP = "In Canva, export your certificate as a PNG, A4 landscape, with the space for the name, masterclass and date left empty. The website writes those in for each student.";

      // Overview: the at-a-glance dashboard
      function overview() {
        V.innerHTML = "<p>Loading…</p>";
        Promise.all([
          sb.from("programmes").select("*").order("starts_on", { ascending: true, nullsFirst: false }),
          sb.from("enrolments").select("id,programme_id,full_name,email,phone,status,amount_paid,total_fee,notes,source,created_at,student_id,is_test,programmes(title)").order("created_at", { ascending: false }),
          sb.from("clients").select("id,name,company,email,phone,status"),
          sb.from("touchpoints").select("client_id,happened_on,kind,title").order("happened_on", { ascending: false }).limit(6),
          sb.from("certificates").select("id"),
          sb.from("sync_log").select("ok,source,detail,problems,happened_at").order("happened_at", { ascending: false }).limit(12)
        ]).then(function (res) {
          var P = res[0].data || [], ALL = res[1].data || [], E = ALL.filter(function (e) { return !e.is_test; }), C = res[2].data || [], T = res[3].data || [], K = res[4].data || [];
          var paid = E.filter(function (e) { return e.status === "paid"; }), part = E.filter(function (e) { return e.status === "partial"; }), pend = E.filter(function (e) { return e.status === "pending"; });
          var money = E.reduce(function (a, e) { return a + (e.amount_paid || 0); }, 0);
          var owed = part.reduce(function (a, e) { return a + Math.max(0, (e.total_fee || 0) - (e.amount_paid || 0)); }, 0);
          var today = new Date().toISOString().slice(0, 10);
          var next = P.filter(function (p) { return p.starts_on && p.starts_on >= today; })[0];
          var nextE = next ? E.filter(function (e) { return e.programme_id === next.id; }) : [];
          var days = next ? Math.ceil((new Date(next.starts_on) - new Date(today)) / 864e5) : 0;
          var cname = {}; C.forEach(function (c) { cname[c.id] = c.company || c.name; });
          var hour = new Date().getHours(), hello = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
          V.innerHTML =
            '<div class="pt-hello"><h2>' + hello + ', Janet.</h2><p>Here is CCA at a glance.</p></div>' + connection(res[5].data || []) +
            '<div class="pt-search"><input type="search" placeholder="Search every student and client by name, email or phone" data-all><div class="pt-results"></div></div>' +
            '<div class="pt-kpis">' +
              '<div class="pt-kpi"><span>' + kes(money) + '</span><small>Collected</small></div>' +
              '<div class="pt-kpi"><span>' + paid.length + '</span><small>Paid students</small></div>' +
              '<div class="pt-kpi"><span>' + (pend.length + part.length) + '</span><small>Awaiting payment' + (owed ? " · " + kes(owed) + " owed" : "") + '</small></div>' +
              '<div class="pt-kpi"><span>' + C.filter(function (c) { return c.status === "active"; }).length + '</span><small>Active clients · ' + C.length + ' in total</small></div>' +
              '<div class="pt-kpi"><span>' + K.length + '</span><small>Certificates issued</small></div>' +
            '</div>' +
            (next ? '<section class="pt-card pt-next"><p class="pt-kick">Next up · ' + (days === 0 ? "today" : days === 1 ? "tomorrow" : "in " + days + " days") + '</p><h3>' + esc(next.title) + '</h3><p>' + day(next.starts_on) + (next.ends_on ? " to " + day(next.ends_on) : "") + '</p>' +
              '<dl class="pt-stats"><div><dt>Registered</dt><dd>' + nextE.length + '</dd></div><div><dt>Paid</dt><dd>' + nextE.filter(function (e) { return e.status === "paid"; }).length + '</dd></div><div><dt>Collected</dt><dd>' + kes(nextE.reduce(function (a, e) { return a + (e.amount_paid || 0); }, 0)) + '</dd></div></dl>' +
              '<button type="button" class="pt-link" data-goprog="' + next.id + '">See its students</button></section>' : "") +
            '<div class="pt-two-col"><section class="pt-card"><h3>Latest registrations</h3>' + (E.length ? '<ul class="pt-feed">' + E.slice(0, 6).map(function (e) { return '<li><b>' + esc(e.full_name || e.email) + '</b><span>' + esc(e.programmes ? e.programmes.title : "") + '</span><span class="pt-pill is-' + e.status + '">' + esc(STATUS[e.status] || e.status) + '</span></li>'; }).join("") + "</ul>" : "<p>None yet.</p>") + '</section>' +
            '<section class="pt-card"><h3>Latest client touchpoints</h3>' + (T.length ? '<ul class="pt-feed">' + T.map(function (t) { return '<li><b>' + esc(cname[t.client_id] || "") + '</b><span>' + esc(t.title) + '</span><span class="pt-note">' + day(t.happened_on) + '</span></li>'; }).join("") + "</ul>" : "<p>None yet. Open Clients to add one.</p>") + '</section></div>' +
            '<section class="pt-card pt-quick"><h3>Quick actions</h3><div class="pt-row"><button type="button" class="btn" data-q="announce">Write an announcement</button><button type="button" class="btn" data-q="students">Add a student</button><button type="button" class="btn" data-q="clients">Add a client</button><button type="button" class="btn" data-q="certs">Issue a certificate</button></div></section>';
          var box = V.querySelector("[data-all]"), out = V.querySelector(".pt-results");
          box.oninput = function () {
            var q = box.value.trim().toLowerCase(); if (q.length < 2) { out.innerHTML = ""; return; }
            var hs = E.filter(function (e) { return [e.full_name, e.email, e.phone].join(" ").toLowerCase().indexOf(q) > -1; }).slice(0, 8).map(function (e) { return '<li><button type="button" data-hit-s="' + e.id + '"><b>' + esc(e.full_name || e.email) + '</b> · student · ' + esc(e.programmes ? e.programmes.title : "") + ' · ' + esc(STATUS[e.status] || e.status) + '</button></li>'; });
            var hc = C.filter(function (c) { return [c.name, c.company, c.email, c.phone].join(" ").toLowerCase().indexOf(q) > -1; }).slice(0, 8).map(function (c) { return '<li><button type="button" data-hit-c="' + c.id + '"><b>' + esc(c.company || c.name) + '</b> · client · ' + esc(c.status) + '</button></li>'; });
            out.innerHTML = hs.length || hc.length ? '<ul>' + hs.concat(hc).join("") + '</ul>' : '<p class="pt-note">Nobody matches.</p>';
          };
          V.onclick = function (e) {
            var g = e.target.closest("[data-goprog]"); if (g) { state.prog = g.dataset.goprog; go("students"); return; }
            var hs = e.target.closest("[data-hit-s]"); if (hs) { mark("students"); studentBook(E.filter(function (x) { return x.id === hs.dataset.hitS; })[0].student_id, P); return; }
            var hc = e.target.closest("[data-hit-c]"); if (hc) { state.client = hc.dataset.hitC; mark("clients"); clientBook(hc.dataset.hitC); return; }
            var q = e.target.closest("[data-q]");
            if (q) { if (q.dataset.q === "students") { mark("students"); enrolForm({ programme_id: state.prog }, P); } else if (q.dataset.q === "clients") { state.client = null; mark("clients"); clientForm({}); } else if (q.dataset.q === "announce") { mark("announce"); annForm({}, P); } else go("certs"); }
          };
        });
      }

      // Payments: every registration, what they paid, whether they got their email, and M-Pesa till payments waiting for a yes or no
      function payApi(body) {
        return sb.auth.getSession().then(function (r) { var t = r.data.session ? r.data.session.access_token : ""; return fetch(URL_ + "/functions/v1/studio-payments", { method: "POST", headers: { "content-type": "application/json", apikey: KEY, authorization: "Bearer " + t }, body: JSON.stringify(body) }); })
          .then(function (r) { return r.json().catch(function () { return {}; }).then(function (b) { if (!r.ok) throw new Error(b.error || "Something went wrong. Please try again."); return b; }); }, function () { throw new Error("We could not connect. Please check your internet and try again."); });
      }
      function waitingCount() {
        sb.from("payment_entries").select("id", { count: "exact", head: true }).eq("method", "mpesa_manual").eq("status", "pending").then(function (r) { var b = root.querySelector('[data-tab="payments"]'); if (b && !r.error) b.textContent = "Payments" + (r.count ? " (" + r.count + ")" : ""); });
      }
      function payments() {
        V.onclick = null; V.innerHTML = "<p>Loading…</p>"; waitingCount();
        payApi({ action: "list" }).then(function (R) {
          if (cur !== "payments") return;
          var rows = [], sync = {};
          (R.here || []).forEach(function (e) { if (e.source === "january-checkout") sync[e.source_ref] = e; });
          (R.january || []).forEach(function (p) {
            var e = sync[p.id] || {}, st = { verified: "paid", access_granted: "paid", partially_paid: "partial", rejected: "rejected" }[p.status] || "pending";
            rows.push({ jan: p.id, student: e.student_id, test: e.is_test, name: p.full_name, email: p.email, phone: p.phone, title: e.programmes ? e.programmes.title : "From Expertise to Clients", status: st, paid: Number(p.amount_paid) || 0, total: Number(p.total_fee || p.amount), at: p.created_at, seen: e.students && e.students.last_seen_at, mailed: p.access_email_sent_at, mailErr: p.access_email_error,
              pay: p.transactions.map(function (t) { return { id: t.id, kind: t.kind, method: t.method, code: t.transaction_code || t.reference, amount: Number(t.amount), status: t.status, at: t.created_at, note: t.notes && /^Paid by /.test(t.notes) ? t.notes : "" }; }) });
          });
          (R.here || []).forEach(function (e) {
            if (e.source === "january-checkout" && R.january_ok) return;
            rows.push({ student: e.student_id, test: e.is_test, name: e.full_name, email: e.email, phone: e.phone, title: e.programmes ? e.programmes.title : "", status: e.status, paid: e.amount_paid || 0, total: e.total_fee, at: e.created_at, seen: e.students && e.students.last_seen_at, mailed: e.students && e.students.invited_at,
              pay: (e.payment_entries || []).map(function (t) { return { id: /^till:/.test(t.id) ? t.id : "", kind: t.kind, method: t.method, code: t.code, amount: t.amount, status: t.status, at: t.happened_at, note: t.payer ? "Paid by " + t.payer : "" }; }) });
          });
          rows.sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
          var wait = []; rows.forEach(function (r) { r.pay.forEach(function (t) { if (t.status === "pending" && t.method === "mpesa_manual" && t.id) wait.push({ r: r, t: t }); }); r.quit = r.status === "pending" && !r.pay.some(function (t) { return t.status === "pending" && t.method === "mpesa_manual"; }); });
          wait.sort(function (a, b) { return new Date(a.t.at) - new Date(b.t.at); });
          var lab = function (r) { return r.quit ? "Started, did not pay" : r.status === "pending" ? "Waiting for you" : STATUS[r.status] || r.status; };
          var groups = [["paid", "Paid"], ["partial", "Part paid"], ["wait", "Waiting for you"], ["quit", "Started, did not pay"], ["rejected", "Not confirmed"]], inG = function (r, g) { return g === "quit" ? r.quit : g === "wait" ? wait.some(function (w) { return w.r === r; }) : r.status === g; };
          V.innerHTML = '<div class="pt-head"><h2>Payments</h2><button type="button" class="btn btn--ghost" data-again>Refresh</button></div>' +
            (R.january_ok ? "" : '<div class="pt-card is-bad"><h3>The January checkout did not answer</h3><p>January payments below may be a few minutes old, and cannot be approved right now. Please tap Refresh in a minute.</p></div>') +
            '<div class="pt-card"><h3>Waiting for your approval</h3>' + (wait.length ? '<p class="pt-note">Find each code in your M-Pesa messages first. When you approve, the student is emailed their dashboard link.</p><ul class="pt-paylist">' + wait.map(function (w) {
              return "<li><div><b>" + esc(w.r.name || w.r.email) + "</b> · " + kes(w.t.amount) + '<br>M-Pesa code: <b class="pt-code">' + esc(w.t.code || "None") + '</b><br><small>' + esc(w.r.email) + (w.r.phone ? " · " + esc(w.r.phone) : "") + "<br>" + esc(w.r.title) + " · " + (w.t.kind === "balance" ? "balance" : w.r.total > w.t.amount ? "first instalment" : "full payment") + " · sent " + dayTime(w.t.at) + (w.t.note ? "<br>" + esc(w.t.note) : "") + '</small></div><div class="pt-row"><button type="button" class="btn" data-yes="' + esc(w.t.id) + '">Approve</button><button type="button" class="pt-link is-bad" data-no="' + esc(w.t.id) + '">Reject</button></div></li>';
            }).join("") + "</ul>" : "<p>Nothing is waiting. You are up to date.</p>") + "</div>" +
            '<div class="pt-filters"><select data-g aria-label="Show"><option value="">Everyone (' + rows.length + ")</option>" + groups.map(function (g) { var n = rows.filter(function (r) { return inG(r, g[0]); }).length; return n ? '<option value="' + g[0] + '">' + g[1] + " (" + n + ")</option>" : ""; }).join("") + '</select><input type="search" placeholder="Search name, email, phone or code" data-q></div><div class="pt-tablewrap"></div>';
          var tw = V.querySelector(".pt-tablewrap"), gs = V.querySelector("[data-g]"), q = V.querySelector("[data-q]");
          function draw() {
            var t = q.value.trim().toLowerCase(), L = rows.filter(function (r) { return (!gs.value || inG(r, gs.value)) && (!t || [r.name, r.email, r.phone].concat(r.pay.map(function (x) { return x.code; })).join(" ").toLowerCase().indexOf(t) > -1); });
            tw.innerHTML = L.length ? '<table class="pt-table is-people"><thead><tr><th>Student</th><th>Payment</th><th>Paid</th><th>Access email</th><th></th></tr></thead><tbody>' + L.map(function (r) {
              var ok = r.status === "paid" || r.status === "partial";
              return "<tr><td><b>" + esc(r.name || "No name given") + "</b><br><small>" + esc(r.email) + (r.phone ? "<br>" + esc(r.phone) : "") + '</small></td><td><span class="pt-pill is-' + (r.quit ? "quit" : r.status) + '">' + esc(lab(r)) + "</span><br><small>" + esc(String(r.title).split(":")[0]) + "<br>" + day(r.at) + (r.test ? "<br>Your test, not counted" : "") + "</small></td><td>" + kes(r.paid) + (r.total ? " / " + kes(r.total) : "") + (r.pay.length ? "<br><small>" + r.pay.map(function (x) { return (x.method === "paystack" ? "Paystack" : "M-Pesa") + (x.code && x.method !== "paystack" ? " " + esc(x.code) : "") + ": " + (x.status === "verified" ? "confirmed" : x.status === "pending" ? "waiting" : "not confirmed"); }).join("<br>") + "</small>" : "") + "</td><td>" +
                (ok ? (r.mailed ? "Sent " + dayTime(r.mailed) : "<b>Not sent</b>") + (r.mailErr && !r.mailed ? "<br><small>Reason: " + esc(r.mailErr) + "</small>" : "") + "<br><small>" + (r.seen ? "Opened their dashboard" : "Has not opened their dashboard") + "</small>" : "<small>Sent once their payment is confirmed</small>") + "</td><td>" + (r.student ? '<button type="button" class="pt-link" data-open="' + r.student + '">Open</button>' : "") + (ok && (r.jan || r.student) ? '<br><button type="button" class="pt-link" data-mail="' + (r.jan ? "j:" + r.jan : "s:" + r.student) + '">' + (r.mailed ? "Send email again" : "Send email") + "</button>" : "") + "</td></tr>";
            }).join("") + '</tbody></table><p class="pt-note">' + L.length + " shown</p>" : "<p>Nobody matches.</p>";
          }
          gs.onchange = draw; q.oninput = draw; draw();
          V.onclick = function (e) {
            var o = e.target.closest("[data-open]"), yes = e.target.closest("[data-yes]"), no = e.target.closest("[data-no]"), m = e.target.closest("[data-mail]"), b = yes || no || m;
            if (e.target.closest("[data-again]")) { payments(); return; }
            if (o) { state.from = "payments"; sb.from("programmes").select("id,title").order("starts_on", { ascending: false, nullsFirst: false }).then(function (r) { studentBook(o.dataset.open, r.data || []); }); return; }
            if (!b) return;
            if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = yes ? "Tap again to approve" : no ? "Tap again to reject" : "Tap again to send"; return; }
            b.disabled = true; b.textContent = m ? "Sending…" : "Saving…";
            if (m && m.dataset.mail[0] === "s") { invite([m.dataset.mail.slice(2)]).then(payments); return; }
            (m ? payApi({ action: "email", id: m.dataset.mail.slice(2) }).then(function (r) { say(r.sent ? "Email sent." : "The email was not sent. Reason: " + (r.reason || "unknown"), !r.sent); })
              : payApi({ action: "decide", id: b.dataset.yes || b.dataset.no, approve: !!yes }).then(function (r) { if (no) say("Rejected. No email was sent."); else if (r.email && r.email.sent) say("Approved. The student has been emailed their dashboard link."); else say("Approved" + (r.email && r.email.reason === "already sent or not paid" ? ". They already have their access email." : ", but the email was not sent. Use Send email in the list below."), !!(r.email && r.email.reason && r.email.reason !== "already sent or not paid")); }))
              .catch(function (x) { say(x.message, true); }).then(payments);
          };
        }).catch(function (x) { if (cur === "payments") { V.innerHTML = '<div class="pt-card"><p>' + esc(x.message) + '</p><button type="button" class="btn" data-again>Try again</button></div>'; V.onclick = function (e) { if (e.target.closest("[data-again]")) payments(); }; } });
      }

      // Everyone: accounts of every kind, unfinished sign-ins, clients, and who can open this Studio
      function people() {
        V.onclick = null; V.innerHTML = "<p>Loading…</p>";
        Promise.all([sb.rpc("studio_people"), sb.from("programmes").select("id,title").order("starts_on", { ascending: false, nullsFirst: false })]).then(function (res) {
          if (!done(res[0])) { V.innerHTML = "<p>We could not load this just now. Please refresh the page.</p>"; return; }
          var L = res[0].data.people, A = res[0].data.access, O = res[0].data.organisations, P = res[1].data || [], DAY = 864e5;
          L.forEach(function (p) {
            var t = [], ago = p.last_seen ? (Date.now() - new Date(p.last_seen)) / DAY : null;
            if (p.team) t.push("CCA team"); if (p.current) t.push("Current student"); if (p.alumni) t.push("Alumni"); if (p.client) t.push("Client"); if (p.shop) t.push("Shop customer"); if (p.pending) t.push("Awaiting payment"); if (p.sample) t.push("Test or sample");
            if (!t.length) t.push(p.signed_in ? "Free member" : p.login_id ? "Unfinished sign-in" : "No sign-in yet");
            p.tags = t; p.use = ago === null ? "Never signed in" : ago <= 30 ? "Active" : ago <= 90 ? "Quiet" : "Inactive";
          });
          function count(k) { return L.filter(function (p) { return p.tags.indexOf(k) > -1 || p.use === k; }).length; }
          var kinds = ["CCA team", "Current student", "Alumni", "Client", "Shop customer", "Free member", "Awaiting payment", "Unfinished sign-in", "No sign-in yet", "Test or sample"].filter(count), uses = ["Active", "Quiet", "Inactive", "Never signed in"].filter(count);
          function when(d) { return new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Africa/Nairobi" }); }
          V.innerHTML = '<div class="pt-head"><h2>People</h2></div><p class="pt-note">Everyone with a CCA account, everyone who started to sign in, and your clients. Newsletter-only subscribers are in Kit, so they are not here.</p>' +
            '<div class="pt-card"><h3>Who can open this Studio</h3><ul class="pt-feed">' + A.map(function (a) { return "<li><b>" + esc(a.email) + (a.you ? " (you)" : "") + '</b><span>Owner: can see and change everything</span><span class="pt-note">Two-step verification: ' + (a.two_step ? "on" : "<b>off</b>") + " · Last sign-in: " + (a.last ? when(a.last) : "never") + "</span></li>"; }).join("") + '</ul><p class="pt-note">Nobody else can. Everyone in the list below sees only their own account.</p></div>' +
            (O.length ? '<div class="pt-card"><h3>Organisations</h3><ul class="pt-feed">' + O.map(function (o) { return "<li><b>" + esc(o.name) + "</b><span>" + (o.members || []).map(function (m) { return esc(m.name || "Unnamed") + " (" + esc(m.role) + ")"; }).join(", ") + "</span></li>"; }).join("") + "</ul></div>" : "") +
            '<div class="pt-filters"><select data-kind aria-label="Show"><option value="">Everyone (' + L.length + ')</option><optgroup label="Who they are">' + kinds.map(function (k) { return '<option value="' + k + '">' + k + " (" + count(k) + ")</option>"; }).join("") + '</optgroup><optgroup label="How active">' + uses.map(function (k) { return '<option value="' + k + '">' + k + " (" + count(k) + ")</option>"; }).join("") + '</optgroup></select><input type="search" placeholder="Search name, email or phone" data-q></div><div class="pt-tablewrap"></div><p class="pt-note">Active: here in the last 30 days. Quiet: 31 to 90 days ago. Inactive: more than 90 days ago. Visits, articles and news are counted from 24 December 2026, only while someone is signed in. An article counts when they reach the end.</p>';
          var tw = V.querySelector(".pt-tablewrap"), ks = V.querySelector("[data-kind]"), q = V.querySelector("[data-q]"); ks.value = state.kind || "";
          function did(p) {
            var x = []; if (p.visits) x.push("Here on " + p.visits + (p.visits === 1 ? " day" : " days") + " in the last 30"); if (p.lessons) x.push(p.lessons + (p.lessons === 1 ? " lesson" : " lessons") + " done"); if (p.articles) x.push(p.articles + (p.articles === 1 ? " article" : " articles") + " read"); if (p.news_at) x.push("Read announcements " + day(p.news_at)); if (p.messages) x.push(p.messages + (p.messages === 1 ? " message" : " messages"));
            var r = (p.recent || []).filter(function (v) { return v.kind !== "visit"; });
            return (x.length ? x.join("<br>") : "Nothing yet") + (r.length ? "<details><summary>Latest</summary>" + r.map(function (v) { return "<small>" + day(v.at) + ": " + (v.kind === "article" ? "read " + esc(v.item) : "read announcements") + "</small>"; }).join("<br>") + "</details>" : "");
          }
          function draw() {
            state.kind = ks.value; var t = q.value.trim().toLowerCase(), rows = L.filter(function (p) { return (!ks.value || p.tags.indexOf(ks.value) > -1 || p.use === ks.value) && (!t || [p.name, p.emails.join(" "), p.phone].join(" ").toLowerCase().indexOf(t) > -1); });
            tw.innerHTML = rows.length ? '<table class="pt-table is-people"><thead><tr><th>Person</th><th>Who they are</th><th>Last here</th><th>Activity</th><th></th></tr></thead><tbody>' + rows.map(function (p) {
              return "<tr><td><b>" + esc(p.name || "No name given") + "</b><br><small>" + p.emails.map(esc).join("<br>") + (p.phone ? "<br>" + esc(p.phone) : "") + "</small></td><td>" + p.tags.map(function (k) { return '<span class="pt-pill' + (k === "Current student" || k === "CCA team" ? " is-paid" : k === "Unfinished sign-in" || k === "Awaiting payment" ? " is-partial" : "") + '">' + k + "</span>"; }).join(" ") + "</td><td>" + (p.last_seen ? when(p.last_seen) + "<br><small>" + p.use + "</small>" : p.login_id ? "Never got in<br><small>Asked for a code " + when(p.joined) + "</small>" : p.invited_at ? "Not yet<br><small>Invited " + day(p.invited_at) + "</small>" : "Not yet") + "<br><small>On the list since " + day(p.joined) + (p.two_step ? "<br>Two-step on" : "") + "</small></td><td>" + did(p) + "</td><td>" + (p.student_id ? '<button type="button" class="pt-link" data-open="' + p.student_id + '">Open</button>' : p.login_id && !p.signed_in && !p.team ? '<button type="button" class="pt-link is-bad" data-wipe="' + p.login_id + '">Delete</button>' : "") + "</td></tr>";
            }).join("") + '</tbody></table><p class="pt-note">' + rows.length + " shown</p>" : "<p>Nobody matches.</p>";
          }
          ks.onchange = draw; q.oninput = draw; draw();
          V.onclick = function (e) {
            var o = e.target.closest("[data-open]"), w = e.target.closest("[data-wipe]");
            if (o) { state.from = "people"; studentBook(o.dataset.open, P); }
            if (w) { if (!w.dataset.sure) { w.dataset.sure = "1"; w.textContent = "Tap again to delete"; } else sb.rpc("studio_remove_login", { p_user: w.dataset.wipe }).then(function (r) { if (done(r, "Deleted. Any code sent to it no longer works.")) people(); }); }
          };
        });
      }

      // Masterclasses
      function progs() {
        V.innerHTML = "<p>Loading…</p>";
        Promise.all([sb.from("programmes").select("*").order("starts_on", { ascending: false, nullsFirst: false }), sb.from("enrolments").select("programme_id,status,amount_paid").eq("is_test", false)]).then(function (res) {
          var P = res[0].data || [], E = res[1].data || [];
          V.innerHTML = '<div class="pt-head"><h2>Programmes</h2><button class="btn" type="button" data-new>Add a programme</button></div>' +
            '<div class="pt-grid">' + P.map(function (p) {
              var mine = E.filter(function (e) { return e.programme_id === p.id; }), paid = mine.filter(function (e) { return e.status === "paid" || e.status === "partial"; });
              var money = mine.reduce(function (a, e) { return a + (e.amount_paid || 0); }, 0);
              return '<article class="pt-card pt-prog"><p class="pt-kick">' + esc(p.status) + "</p><h3>" + esc(p.title) + "</h3><p>" + (p.starts_on ? day(p.starts_on) : "Dates not set") + (p.ends_on ? " to " + day(p.ends_on) : "") + "</p>" +
                '<dl class="pt-stats"><div><dt>Registered</dt><dd>' + mine.length + "</dd></div><div><dt>Paid</dt><dd>" + paid.length + "</dd></div><div><dt>Collected</dt><dd>" + kes(money) + "</dd></div></dl>" +
                '<div class="pt-row"><button type="button" class="pt-link" data-open="' + p.id + '">See students</button><button type="button" class="pt-link" data-edit="' + p.id + '">Edit details</button></div><div class="pt-row"><button type="button" class="btn" data-inside="' + p.id + '">Open lessons and resources</button></div></article>';
            }).join("") + "</div>";
          V.onclick = function (e) {
            var o = e.target.closest("[data-open]"), ed = e.target.closest("[data-edit]");
            if (o) { state.prog = o.dataset.open; go("students"); }
            if (ed) progForm(P.filter(function (p) { return p.id === ed.dataset.edit; })[0]);
            var ins = e.target.closest("[data-inside]"); if (ins) inside(P.filter(function (p) { return p.id === ins.dataset.inside; })[0]);
            if (e.target.closest("[data-new]")) progForm(null);
          };
        });
      }
      function progForm(p) {
        p = p || {};
        V.onclick = null;
        V.innerHTML = '<div class="pt-card"><h2>' + (p.id ? "Edit programme" : "Add a programme") + '</h2><form class="pt-form">' +
          '<label>Title<input name="title" required value="' + esc(p.title) + '"></label>' +
          '<label>Short description (students see this)<textarea name="summary" rows="2" maxlength="300">' + esc(p.summary) + "</textarea></label>" +
          '<label>Full name of the programme (optional, shows large on its page)<input name="subtitle" maxlength="160" value="' + esc(p.subtitle) + '"></label><label>Small label (optional)<input name="badge" maxlength="60" placeholder="Recorded live with a real class" value="' + esc(p.badge) + '"></label>' +
          '<label>About this programme<textarea name="about" rows="4">' + esc(p.about) + '</textarea></label><label>What students will be able to do (one per line)<textarea name="outcomes" rows="5">' + esc(p.outcomes) + "</textarea></label>" +
          '<label>Type<select name="kind">' + options([["masterclass", "Masterclass"], ["course", "Course"], ["programme", "Programme"], ["workshop", "Workshop"], ["resource", "Shop resource (template or guide)"]], p.kind || "masterclass") + "</select></label>" +
          '<div class="pt-two"><label>Starts<input type="date" name="starts_on" value="' + esc(p.starts_on) + '"></label><label>Ends<input type="date" name="ends_on" value="' + esc(p.ends_on) + '"></label></div>' +
          '<div class="pt-two"><label>Price (KES)<input type="number" min="0" name="price_kes" value="' + esc(p.price_kes) + '"></label><label>Status<select name="status">' + ["upcoming", "live", "completed", "recordings"].map(function (k) { return "<option" + (p.status === k ? " selected" : "") + ">" + k + "</option>"; }).join("") + "</select></label></div>" +
          '<label>Instalment balance due (East Africa Time, optional)<input type="datetime-local" name="balance_due_at" value="' + eat(p.balance_due_at) + '"></label>' +
          '<label class="pt-check"><input type="checkbox" name="is_free"' + (p.is_free ? " checked" : "") + '> Free for everyone with a CCA account</label><p class="pt-note">Tick this only for free webinars and free resources. Everyone who signs in can then open everything inside.</p>' +
          '<label>Certificates stay valid for<select name="cert_valid_months">' + options([["", "No expiry date"], ["6", "6 months"], ["12", "1 year"], ["18", "18 months"], ["24", "2 years"], ["36", "3 years"], ["60", "5 years"]].concat([null, 6, 12, 18, 24, 36, 60].indexOf(p.cert_valid_months || null) < 0 ? [[String(p.cert_valid_months), p.cert_valid_months + " months"]] : []), String(p.cert_valid_months || "")) + '</select></label><p class="pt-note">This applies to certificates you issue from now on. Ones already issued keep their dates.</p>' +
          '<label>Private notes (only you see these)<textarea name="notes" rows="3">' + esc(p.notes) + "</textarea></label>" +
          '<label>Certificate design for this masterclass (optional)<input type="file" name="tpl" accept="image/png,image/jpeg"></label><p class="pt-note">' + TPL_HELP + ' Leave it empty to use your main certificate design.</p>' +
          (p.cert_template_url ? '<p class="pt-note"><img class="pt-tpl" alt="" src="' + esc(p.cert_template_url) + '"><br><label class="pt-check"><input type="checkbox" name="tpl_remove"> Remove this design</label></p>' : "") +
          (p.id ? '<p><a class="pt-link" target="_blank" href="/certificate/?sample=1&programme=' + p.id + '">Preview a sample certificate</a></p>' : "") +
          '<div class="pt-row"><button class="btn" type="submit">Save</button><button type="button" class="pt-link" data-back>Cancel</button></div></form></div>';
        V.querySelector("[data-back]").onclick = progs;
        V.querySelector("form").onsubmit = function (e) {
          e.preventDefault(); var d = formData(e.target);
          var row = { title: d.title, summary: nz(d.summary), subtitle: nz(d.subtitle), badge: nz(d.badge), about: nz(d.about), outcomes: nz(d.outcomes), balance_due_at: toUtc(d.balance_due_at), kind: d.kind, starts_on: nz(d.starts_on), ends_on: nz(d.ends_on), price_kes: num(d.price_kes), cert_valid_months: num(d.cert_valid_months), status: d.status, notes: nz(d.notes), is_free: e.target.is_free.checked };
          var f = e.target.tpl.files && e.target.tpl.files[0], btn = e.target.querySelector('[type="submit"]'); btn.disabled = true; btn.textContent = "Saving…";
          var pre = f ? uploadTpl(f, slugify(d.title) || "programme").then(function (u) { row.cert_template_url = u; }) : Promise.resolve();
          if (!f && e.target.tpl_remove && e.target.tpl_remove.checked) row.cert_template_url = null;
          pre.then(function () {
            var q = p.id ? sb.from("programmes").update(row).eq("id", p.id) : sb.from("programmes").insert(Object.assign({ slug: slugify(d.title) + "-" + Date.now().toString(36) }, row));
            return q.then(function (r) { if (done(r, "Saved.")) progs(); });
          }).catch(function (err) { say("Upload failed: " + (err.message || err), true); }).then(function () { btn.disabled = false; btn.textContent = "Save"; });
        };
      }

      // ── shared by the screens below ──
      function eat(d) { return d ? new Date(new Date(d).getTime() + 3 * 36e5).toISOString().slice(0, 16) : ""; }
      function toUtc(v) { return v ? v + ":00+03:00" : null; }
      function dayTime(d) { return new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Nairobi", weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(d)); }
      function seenText(s) { return !s ? "" : s.last_seen_at ? "Signed in " + day(s.last_seen_at) : s.invited_at ? "Invited " + day(s.invited_at) : "Not yet"; }
      function options(list, cur) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === (cur || "") ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join(""); }
      function service(body) {
        return sb.auth.getSession().then(function (r) { return fetch(URL_ + "/functions/v1/student-auth", { method: "POST", headers: { "content-type": "application/json", apikey: KEY, authorization: "Bearer " + r.data.session.access_token }, body: JSON.stringify(body) }); })
          .then(function (r) { return r.json().then(function (b) { if (!r.ok) throw new Error(b.error || "Please try again."); return b; }); });
      }
      function invite(ids) { return service({ action: "invite", students: ids }).then(function (r) { say(r.sent.length + " sent." + (r.failed.length ? " " + r.failed.length + " could not be sent." : ""), !!r.failed.length); }).catch(function (e) { say(e.message, true); }); }
      function connection(L) {
        var pull = L.filter(function (l) { return l.source === "pull"; }), ok = L.filter(function (l) { return l.ok; })[0], bad = pull.length >= 3 && pull.slice(0, 3).every(function (l) { return !l.ok; }), lost = [];
        if (L[0] && L[0].problems) lost = L[0].problems;
        if (lost.length) return '<section class="pt-card is-bad"><h3>' + lost.length + (lost.length === 1 ? " payment needs" : " payments need") + ' your attention</h3><p>These came from the checkout but could not be added to a programme:</p><ul class="pt-list">' + lost.map(function (x) { return "<li>" + esc(x.ref || "No reference") + ": " + esc(x.why) + "</li>"; }).join("") + "</ul></section>";
        if (bad) return '<section class="pt-card is-bad"><h3>The checkout connection needs attention</h3><p>New payments may not reach the student dashboard. Last worked: ' + (ok ? dayTime(ok.happened_at) : "not yet") + '. Buyers can still use the backup link in their email. Reason: ' + esc(pull[0].detail || "unknown") + "</p></section>";
        return ok ? '<p class="pt-note">Checkout connection working. Last checked ' + dayTime(ok.happened_at) + ".</p>" : "";
      }

      // ── one programme: its sessions and resources ──
      var RK = [["replay", "Recording or replay"], ["workbook", "Workbook"], ["notes", "Notes"], ["slides", "Presentation slides"], ["template", "Template"], ["bonus", "Bonus"], ["community", "WhatsApp or community"], ["link", "Other link"]];
      function inside(p) {
        V.onclick = null; V.innerHTML = "<p>Loading…</p>";
        Promise.all([sb.from("programme_sessions").select("*").eq("programme_id", p.id).order("starts_at"), sb.from("programme_resources").select("*").eq("programme_id", p.id).order("position"), sb.from("programme_lessons").select("*").eq("programme_id", p.id).order("position")]).then(function (res) {
          var S = res[0].data || [], R = res[1].data || [], L = res[2].data || []; p.units = L.map(function (l) { return ["l:" + l.id, l.label || l.title]; }).concat(S.map(function (s) { return ["s:" + s.id, s.title]; }));
          function where(r) { var k = r.lesson_id ? "l:" + r.lesson_id : r.session_id ? "s:" + r.session_id : "", u = p.units.filter(function (x) { return x[0] === k; })[0]; return u ? " · " + u[1] : " · Whole programme"; }
          V.innerHTML = '<button type="button" class="pt-link" data-back>← All programmes</button><div class="pt-head"><h2>' + esc(p.title) + '</h2></div>' +
            '<section class="pt-card"><div class="pt-head"><h3>Live sessions</h3><button type="button" class="btn" data-news>Add a session</button></div>' +
            (S.length ? '<form class="pt-form" data-meet><label>Use one Google Meet link for every session<input type="url" name="u" placeholder="https://meet.google.com/..." pattern="https://.*"></label><div class="pt-row"><button class="btn btn--ghost" type="submit">Add this link to all ' + S.length + " sessions</button></div></form>" +
              '<ul class="pt-feed" style="margin-top:20px">' + S.map(function (s) { return "<li><b>" + esc(s.title) + "</b><span>" + dayTime(s.starts_at) + " EAT</span><span class=\"pt-note\">" + (s.status === "cancelled" ? "Cancelled · " : "") + (s.published ? "" : "Hidden · ") + (s.meet_url ? "Meet link added" : "No Meet link yet") + " · " + (s.replay_url ? "Replay added" : "No replay yet") + '</span><span><button type="button" class="pt-link" data-s="' + s.id + '">Edit</button></span></li>'; }).join("") + "</ul>" : "<p>No sessions yet. Recorded programmes don't need any.</p>") + "</section>" +
            '<section class="pt-card"><div class="pt-head"><h3>Recorded lessons</h3><button type="button" class="btn" data-newl>Add a recorded lesson</button></div>' +
            (L.length ? '<ul class="pt-feed">' + L.map(function (l) { return "<li><b>" + esc(l.label || l.title) + "</b><span>" + esc(l.label ? l.title : "") + '</span><span class="pt-note">' + (l.published ? "" : "Hidden · ") + (l.video_url ? "Video added" : "No video yet") + " · " + (l.notes ? "Notes added" : "No notes yet") + '</span><span><button type="button" class="pt-link" data-l="' + l.id + '">Edit</button></span></li>'; }).join("") + "</ul>" : "<p>For recorded programmes: add one for each day, such as Introduction, Day 1 and Day 2. Each gets its own page with its video, notes and workbook.</p>") + "</section>" +
            '<section class="pt-card"><div class="pt-head"><h3>Resources</h3><button type="button" class="btn" data-newr>Add a resource</button></div>' +
            (R.length ? '<ul class="pt-feed">' + R.map(function (r) { return "<li><b>" + esc(r.title) + "</b><span>" + esc(RK.filter(function (k) { return k[0] === r.kind; })[0][1] + where(r)) + (r.published ? "" : " · Hidden") + '</span><span class="pt-note" style="overflow-wrap:anywhere">' + (r.file_path ? "Uploaded file" : esc(r.url)) + '</span><span><button type="button" class="pt-link" data-r="' + r.id + '">Edit</button></span></li>'; }).join("") + "</ul>" : "<p>Nothing here yet. Add recordings, workbooks, bonuses or your WhatsApp group link.</p>") + "</section>";
          V.onclick = function (e) {
            var s = e.target.closest("[data-s]"), r = e.target.closest("[data-r]");
            if (e.target.closest("[data-back]")) progs();
            if (e.target.closest("[data-news]")) sessionForm({}, p); if (e.target.closest("[data-newr]")) resourceForm({ position: R.length + 1 }, p);
            var l = e.target.closest("[data-l]"); if (l) lessonForm(L.filter(function (x) { return x.id === l.dataset.l; })[0], p); if (e.target.closest("[data-newl]")) lessonForm({ position: L.length + 1 }, p);
            if (s) sessionForm(S.filter(function (x) { return x.id === s.dataset.s; })[0], p);
            if (r) resourceForm(R.filter(function (x) { return x.id === r.dataset.r; })[0], p);
          };
          var m = V.querySelector("[data-meet]"); if (m) m.onsubmit = function (e) { e.preventDefault(); var u = m.u.value.trim(); if (!u) return; sb.from("programme_sessions").update({ meet_url: u }).eq("programme_id", p.id).then(function (r) { if (done(r, "Meet link added to every session.")) inside(p); }); };
        });
      }
      function wire(table, x, p, build) {
        V.onclick = null; V.querySelector("[data-back]").onclick = function () { inside(p); };
        var del = V.querySelector("[data-del]"); if (del) del.onclick = function () { if (confirmTwice(del)) sb.from(table).delete().eq("id", x.id).then(function (r) { if (done(r, "Deleted.")) inside(p); }); };
        V.querySelector("form").onsubmit = function (e) {
          e.preventDefault(); var f = e.target, b = f.querySelector('[type="submit"]'); b.disabled = true; b.textContent = "Saving…";
          Promise.resolve().then(function () { return build(f, formData(f)); }).then(function (row) { return x.id ? sb.from(table).update(row).eq("id", x.id) : sb.from(table).insert(Object.assign({ programme_id: p.id }, row)); })
            .then(function (r) { b.disabled = false; b.textContent = "Save"; if (done(r, "Saved. Students can see it now.")) inside(p); }).catch(function (er) { b.disabled = false; b.textContent = "Save"; say(er.message || String(er), true); });
        };
      }
      function foot(x) { return '<label class="pt-check"><input type="checkbox" name="published"' + (x.id && !x.published ? "" : " checked") + '> Students can see this</label><div class="pt-row"><button class="btn" type="submit">Save</button><button type="button" class="pt-link" data-back>Cancel</button>' + (x.id ? '<button type="button" class="pt-link is-bad" data-del>Delete</button>' : "") + "</div></form></div>"; }
      function sessionForm(s, p) {
        V.innerHTML = '<div class="pt-card"><h2>' + (s.id ? "Edit session" : "Add a session") + '</h2><p class="pt-note">' + esc(p.title) + '</p><form class="pt-form"><label>Title<input name="title" required maxlength="200" value="' + esc(s.title) + '"></label><label>What it covers<textarea name="description" rows="3">' + esc(s.description) + "</textarea></label>" +
          '<div class="pt-two"><label>Starts (East Africa Time)<input type="datetime-local" name="starts_at" required value="' + eat(s.starts_at) + '"></label><label>Ends<input type="datetime-local" name="ends_at" required value="' + eat(s.ends_at) + '"></label></div>' +
          '<label>Google Meet link<input type="url" name="meet_url" pattern="https://.*" placeholder="https://meet.google.com/..." value="' + esc(s.meet_url) + '"></label><label>Replay link (YouTube, after the session)<input type="url" name="replay_url" pattern="https://.*" placeholder="https://youtu.be/..." value="' + esc(s.replay_url) + '"></label>' +
          '<label>Status<select name="status">' + options([["scheduled", "Going ahead"], ["cancelled", "Cancelled"]], s.status) + "</select></label>" + foot(s);
        var f = V.querySelector("form"); f.starts_at.onchange = function () { if (f.starts_at.value && (!f.ends_at.value || f.ends_at.value <= f.starts_at.value)) f.ends_at.value = eat(new Date(new Date(toUtc(f.starts_at.value)).getTime() + 54e5)); };
        wire("programme_sessions", s, p, function (f, d) { if (d.ends_at <= d.starts_at) throw new Error("The end time must be after the start time."); return { title: d.title, description: nz(d.description), starts_at: toUtc(d.starts_at), ends_at: toUtc(d.ends_at), meet_url: nz(d.meet_url), replay_url: nz(d.replay_url), status: d.status, published: f.published.checked }; });
      }
      function lessonForm(l, p) {
        V.innerHTML = '<div class="pt-card"><h2>' + (l.id ? "Edit recorded lesson" : "Add a recorded lesson") + '</h2><p class="pt-note">' + esc(p.title) + '</p><form class="pt-form"><label>Short name on the tab<input name="label" maxlength="40" placeholder="Day 1" value="' + esc(l.label) + '"></label><label>Title<input name="title" required maxlength="200" value="' + esc(l.title) + '"></label>' +
          '<label>YouTube link<input type="url" name="video_url" pattern="https://.*" placeholder="https://youtu.be/..." value="' + esc(l.video_url) + '"></label><p class="pt-note">In YouTube Studio, keep "Allow embedding" ticked so it plays inside the dashboard.</p><label>Length in minutes (optional)<input type="number" name="minutes" min="1" max="1000" value="' + esc(l.minutes) + '"></label>' +
          '<label>Notes for students<textarea name="notes" rows="9">' + esc(l.notes) + '</textarea></label><p class="pt-note">Start a line with a dash (-) for a bullet. End a line with a colon (:) for a small heading.</p><label>Order on the page<input type="number" name="position" min="0" value="' + esc(l.position == null ? 1 : l.position) + '"></label>' + foot(l);
        wire("programme_lessons", l, p, function (f, d) { return { label: nz(d.label), title: d.title, video_url: nz(d.video_url), minutes: num(d.minutes), notes: nz(d.notes), position: num(d.position) || 0, published: f.published.checked }; });
      }
      function resourceForm(r, p) {
        V.innerHTML = '<div class="pt-card"><h2>' + (r.id ? "Edit resource" : "Add a resource") + '</h2><p class="pt-note">' + esc(p.title) + '</p><form class="pt-form"><label>Type<select name="kind">' + options(RK, r.kind || "workbook") + '</select></label><label>Title<input name="title" required maxlength="200" value="' + esc(r.title) + '"></label><label>Where does it belong?<select name="unit">' + options([["", "Whole programme"]].concat(p.units || []), r.lesson_id ? "l:" + r.lesson_id : r.session_id ? "s:" + r.session_id : "") + '</select></label><label>Short note for students<textarea name="description" rows="2">' + esc(r.description) + "</textarea></label>" +
          '<label>Link (YouTube, Google Drive or WhatsApp)<input type="url" name="url" pattern="https://.*" placeholder="https://" value="' + esc(r.url) + '"></label><label>Or upload a file, up to 50 MB<input type="file" name="file"></label><p class="pt-note">' + (r.file_path ? "A file is already uploaded. Choose another to replace it. " : "") + "Uploaded files open only for students who paid. A Drive or YouTube link can be passed on by anyone who has it.</p>" +
          '<label>Order on the page<input type="number" name="position" min="0" value="' + esc(r.position == null ? 1 : r.position) + '"></label>' + foot(r);
        wire("programme_resources", r, p, function (f, d) {
          var file = f.file.files[0], row = { kind: d.kind, title: d.title, description: nz(d.description), url: nz(d.url), position: num(d.position) || 0, published: f.published.checked, lesson_id: d.unit.slice(0, 2) === "l:" ? d.unit.slice(2) : null, session_id: d.unit.slice(0, 2) === "s:" ? d.unit.slice(2) : null };
          if (!file) { if (!row.url && !r.file_path) throw new Error("Add a link or choose a file."); if (row.url) row.file_path = null; return row; }
          if (file.size > 52428800) throw new Error("That file is over 50 MB. Put it in Google Drive and add the link instead.");
          var ext = (/\.([a-z0-9]{1,6})$/i.exec(file.name) || [0, "bin"])[1].toLowerCase(), path = p.id + "/" + (slugify(file.name.replace(/\.[^.]+$/, "")) || "file") + "-" + Date.now().toString(36) + "." + ext;
          return sb.storage.from("student-files").upload(path, file, { contentType: file.type || undefined }).then(function (u) { if (u.error) throw u.error; row.file_path = path; row.url = null; return row; });
        });
      }

      // ── lesson discussions ──
      function talk() {
        V.onclick = null; V.innerHTML = "<p>Loading…</p>";
        sb.from("lesson_comments").select("*,students(full_name),programmes(title,slug)").order("created_at", { ascending: false }).limit(60).then(function (res) {
          var C = res.data || [];
          V.innerHTML = '<div class="pt-head"><h2>Discussions</h2></div><p class="pt-note">Questions and comments students leave under lessons, newest first. Your replies show as "Janet, CCA".</p>' + (C.length ? C.map(function (c) {
            return '<article class="pt-card"><p class="pt-kick">' + esc(c.programmes ? c.programmes.title : "") + "</p><h3>" + esc(c.from_team ? "Janet, CCA" : c.students ? c.students.full_name || "Student" : "Student") + '</h3><p style="white-space:pre-line">' + esc(c.body) + '</p><p class="pt-note">' + dayTime(c.created_at) + (c.parent_id ? " · Reply" : "") + '</p><form class="pt-form" data-say="' + c.id + '" data-unit="' + c.unit_id + '"><label>Reply<textarea name="b" rows="2" maxlength="2000" required></textarea></label><div class="pt-row"><button class="btn" type="submit">Post reply</button><button type="button" class="pt-link is-bad" data-gone="' + c.id + '">Remove message</button></div></form></article>';
          }).join("") : '<div class="pt-card"><p>No messages yet. They appear here when a student writes under a lesson.</p></div>');
          V.querySelectorAll("[data-say]").forEach(function (f) { f.onsubmit = function (e) { e.preventDefault(); sb.rpc("add_comment", { p_unit: f.dataset.unit, p_body: f.b.value, p_parent: f.dataset.say }).then(function (r) { if (done(r, "Reply posted.")) talk(); }); }; });
          V.onclick = function (e) { var g = e.target.closest("[data-gone]"); if (g && confirmTwice(g)) sb.rpc("remove_comment", { p_id: g.dataset.gone }).then(function (r) { if (done(r, "Removed.")) talk(); }); };
        });
      }

      // ── announcements ──
      function announce() {
        V.onclick = null; V.innerHTML = "<p>Loading…</p>";
        Promise.all([sb.from("programmes").select("id,title").order("starts_on", { ascending: false, nullsFirst: false }), sb.from("announcements").select("*,programmes(title)").order("published_at", { ascending: false })]).then(function (res) {
          var P = res[0].data || [], A = res[1].data || [];
          V.innerHTML = '<div class="pt-head"><h2>Announcements</h2><button class="btn" type="button" data-new>Write an announcement</button></div><p class="pt-note">Students see these when they sign in. They are not emailed.</p>' + (A.length ? A.map(function (a) {
            var on = !a.published ? "Hidden" : new Date(a.published_at) > new Date() ? "Appears " + dayTime(a.published_at) : a.expires_at && new Date(a.expires_at) < new Date() ? "Ended " + day(a.expires_at) : "Live since " + day(a.published_at);
            return '<article class="pt-card"><p class="pt-kick">' + esc(a.programmes ? a.programmes.title : "All students") + (a.audience === "balance" ? " · only those with a balance" : a.audience === "not_joined" ? " · only people who have not joined" : "") + "</p><h3>" + esc(a.title) + '</h3><p style="white-space:pre-line">' + esc(a.body) + '</p><p class="pt-note">' + on + (a.pinned ? " · Marked important" : "") + '</p><button type="button" class="pt-link" data-a="' + a.id + '">Edit</button></article>';
          }).join("") : '<div class="pt-card"><p>No announcements yet. Your first one could welcome students to their new dashboard.</p></div>');
          V.onclick = function (e) { var a = e.target.closest("[data-a]"); if (a) annForm(A.filter(function (x) { return x.id === a.dataset.a; })[0], P); if (e.target.closest("[data-new]")) annForm({}, P); };
        });
      }
      var KINDS = [["update", "Programme update (always shows)"], ["masterclass", "Masterclass or live class"], ["offer", "Offer"], ["event", "Talk or public event"], ["resource", "New free resource"], ["news", "CCA news"]];
      function annForm(a, P) {
        V.onclick = null;
        V.innerHTML = '<div class="pt-card"><h2>' + (a.id ? "Edit announcement" : "Write an announcement") + '</h2><form class="pt-form"><label>What kind is it?<select name="category">' + options(KINDS, a.category || "update") + '</select></label><p class="pt-note">Students can choose which kinds show on their Home page. Your open programmes and new articles come from the website by themselves, so you do not need to post those.</p><label>Who is it for?<select name="programme_id">' + options([["", "All students"]].concat(P.map(function (p) { return [p.id, p.title]; })), a.programme_id) + '</select></label><label>Show it to<select name="audience">' + options([["all", "Everyone in that group"], ["balance", "Only those with a balance to pay"], ["not_joined", "Only people who have not joined it yet"]], a.audience) + '</select></label><label>Title<input name="title" required maxlength="200" value="' + esc(a.title) + '"></label><label>Message<textarea name="body" rows="5" required>' + esc(a.body) + "</textarea></label>" +
          '<div class="pt-two"><label>Button link (optional)<input name="link" pattern="(https://|/).*" title="Start with https:// or /" placeholder="https://" value="' + esc(a.link) + '"></label><label>Button words<input name="link_label" maxlength="40" value="' + esc(a.link_label) + '"></label></div>' +
          '<div class="pt-two"><label>Appears from (East Africa Time)<input type="datetime-local" name="published_at" value="' + eat(a.published_at) + '"></label><label>Disappears (optional)<input type="datetime-local" name="expires_at" value="' + eat(a.expires_at) + '"></label></div><p class="pt-note">Leave "Appears from" empty to show it straight away.</p>' +
          '<label class="pt-check"><input type="checkbox" name="pinned"' + (a.pinned ? " checked" : "") + "> Mark as important and keep it at the top</label>" + foot(a).replace(">Save<", ">Publish<");
        V.querySelector("[data-back]").onclick = announce;
        var del = V.querySelector("[data-del]"); if (del) del.onclick = function () { if (confirmTwice(del)) sb.from("announcements").delete().eq("id", a.id).then(function (r) { if (done(r, "Deleted.")) announce(); }); };
        V.querySelector("form").onsubmit = function (e) {
          e.preventDefault(); var f = e.target, d = formData(f); if (d.audience === "not_joined" && !d.programme_id) return say("Choose which programme they have not joined.", true);
          var row = { category: d.category, programme_id: nz(d.programme_id), audience: d.audience, title: d.title, body: d.body, link: nz(d.link), link_label: nz(d.link_label), pinned: f.pinned.checked, published: f.published.checked, published_at: toUtc(d.published_at) || new Date().toISOString(), expires_at: toUtc(d.expires_at) };
          (a.id ? sb.from("announcements").update(row).eq("id", a.id) : sb.from("announcements").insert(row)).then(function (r) { if (done(r, "Saved.")) announce(); });
        };
      }

      // ── one student: purchases, original payment details, emails ──
      function studentBook(id, P) {
        V.onclick = null; V.innerHTML = "<p>Loading…</p>";
        Promise.all([sb.from("students").select("*,student_emails(email,added_via,verified_at),organisation_members(role,organisations(name))").eq("id", id).single(), sb.from("enrolments").select("*,programmes(title,balance_due_at,grace_ends_at),payment_entries(kind,method,code,amount,status,happened_at),payment_records(checkout_name,checkout_email,checkout_phone,reference,method,amount_paid,status,paid_on)").eq("student_id", id).order("created_at", { ascending: false })]).then(function (res) {
          var s = res[0].data, E = res[1].data || []; if (!s) { students(); return; }
          var M = s.student_emails || [], paid = E.some(function (e) { return e.status === "paid" || e.status === "partial"; });
          V.innerHTML = '<button type="button" class="pt-link" data-back>← Back</button><div class="pt-card"><h2>' + esc(s.full_name || "Student") + "</h2><p>" + esc([s.phone || "No phone number", s.phone2].filter(Boolean).join(" · ")) + (s.phone && !s.whatsapp_same && s.whatsapp ? "<br>WhatsApp: " + esc(s.whatsapp) : "") + (s.organisation_members || []).map(function (m) { return "<br>Organisation: " + esc(m.organisations ? m.organisations.name : ""); }).join("") + '</p><p class="pt-note">Dashboard: ' + seenText(s) + '</p><div class="pt-row"><a class="btn" href="/dashboard/?as=' + encodeURIComponent(s.id) + '">See what they see</a>' + (paid ? '<button type="button" class="btn btn--ghost" data-invite>' + (s.invited_at ? "Send the invitation again" : "Send dashboard invitation") + "</button>" : "") + "</div></div>" +
            '<div class="pt-card"><h2>Purchases</h2>' + E.map(function (e) { var r = (e.payment_records || [])[0]; return '<div style="border-top:1px solid var(--line);padding:14px 0"><h3>' + esc(e.programmes ? e.programmes.title : "") + '</h3><p><span class="pt-pill is-' + e.status + '">' + esc(STATUS[e.status] || e.status) + "</span> " + kes(e.amount_paid) + (e.total_fee ? " of " + kes(e.total_fee) : "") + (e.is_test ? " · your test, not counted" : "") + "</p>" + owing(e) + ((e.payment_entries || []).length ? '<ul class="pt-feed">' + e.payment_entries.map(function (t) { return "<li><b>" + kes(t.amount) + "</b> " + (t.kind === "balance" ? "second instalment" : e.total_fee > t.amount ? "first instalment" : "full payment") + '<span class="pt-note">' + day(t.happened_at) + " · " + (t.method === "paystack" ? "Paystack" : "M-Pesa") + (t.code ? " · " + esc(t.code) : "") + " · " + (t.status === "verified" ? "confirmed" : t.status === "rejected" ? "not confirmed" : "waiting") + "</span></li>"; }).join("") + "</ul>" : "") +
              '<p class="pt-note"><b>Original payment details</b><br>' + (r ? "Name: " + esc(r.checkout_name || "Not given") + "<br>Email: " + esc(r.checkout_email) + "<br>Phone: " + esc(r.checkout_phone || "Not given") + "<br>Reference: " + esc(r.reference || "None") + (r.method ? " (" + (r.method === "paystack" ? "Paystack" : "M-Pesa") + ")" : "") + "<br>Date: " + day(r.paid_on || e.created_at) : "Added by hand. Name: " + esc(e.full_name || "Not given") + ", email: " + esc(e.email) + ", phone: " + esc(e.phone || "Not given")) + '</p><button type="button" class="pt-link" data-edit="' + e.id + '">Edit this enrolment</button></div>'; }).join("") + "</div>" +
            '<div class="pt-card"><h2>Sign-in emails</h2><p class="pt-note">Any of these opens this account.</p><ul class="pt-feed">' + M.map(function (m) { return "<li><b>" + esc(m.email) + "</b><span class=\"pt-note\">" + (m.verified_at ? "Confirmed" : "Not used to sign in yet") + "</span>" + (M.length > 1 ? '<span><button type="button" class="pt-link is-bad" data-unlink="' + esc(m.email) + '">Separate this email</button></span>' : "") + "</li>"; }).join("") + '</ul><form class="pt-form" style="margin-top:16px"><label>Connect another email<input type="email" name="email" required></label><p class="pt-note">Only do this after you have matched the payment reference in Paystack or M-Pesa. A matching name or phone number is not enough. Purchases made with that email move to this student.</p><div class="pt-row"><button class="btn btn--ghost" type="submit">Connect this email</button></div></form></div>';
          V.onclick = function (e) {
            var ed = e.target.closest("[data-edit]"), un = e.target.closest("[data-unlink]"), iv = e.target.closest("[data-invite]");
            if (e.target.closest("[data-back]")) (state.from === "people" ? people : state.from === "payments" ? payments : students)();
            if (ed) enrolForm(E.filter(function (x) { return x.id === ed.dataset.edit; })[0], P);
            if (un) { if (!un.dataset.sure) { un.dataset.sure = "1"; un.textContent = "Tap again to separate"; } else sb.rpc("studio_unlink_email", { p_email: un.dataset.unlink }).then(function (r) { if (done(r, "Separated into its own account.")) studentBook(id, P); }); }
            if (iv) { if (!iv.dataset.sure) { iv.dataset.sure = "1"; iv.textContent = "Tap again to send"; } else { iv.disabled = true; iv.textContent = "Sending…"; invite([id]).then(function () { studentBook(id, P); }); } }
          };
          // Only shown when this student has two-step verification on.
          sb.rpc("studio_two_step", { p_student: id }).then(function (r) {
            var fm = V.querySelector("form"); if (r.data !== true || !fm || !V.querySelector("[data-back]")) return;
            var x = el('<div style="margin-top:14px"><p><b>Two-step verification is on.</b></p><p class="pt-note">If they lost their phone, check it is really them first: call the number you already have. Then turn it off here, and they can sign in with their email and set it up again.</p><button type="button" class="pt-link is-bad">Turn off for this student</button></div>'), b = x.querySelector("button"); fm.before(x);
            b.onclick = function () { if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Tap again to turn it off"; return; } sb.rpc("studio_two_step", { p_student: id, p_off: true }).then(function (q) { if (done(q, "Two-step verification is off for this student.")) x.remove(); }); };
          });
          V.querySelector("form").onsubmit = function (e) { e.preventDefault(); var b = e.target.querySelector("button"); if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Tap again to connect"; return; } sb.rpc("studio_link_email", { p_student: id, p_email: e.target.email.value.trim() }).then(function (r) { if (done(r, "Connected.")) studentBook(id, P); }); };
        });
      }

      // Case studies: one page per project, numbers kept up to date
      function cases() {
        V.innerHTML = "<p>Loading…</p>";
        sb.from("case_studies").select("*").order("created_at", { ascending: false }).then(function (r) {
          var C = r.data || [];
          function sec(h, t) { return t ? "<h4>" + h + "</h4><p>" + esc(t).replace(/\n/g, "<br>") + "</p>" : "<h4>" + h + '</h4><p class="pt-note">Not written yet.</p>'; }
          V.innerHTML = '<div class="pt-head"><h2>Case studies</h2></div><p class="pt-note">One page per project. The numbers update each week. Tap "How we got these numbers" to see why each one matters.</p>' +
            (C.length ? C.map(function (c) {
              var m = c.metrics || [], lg = (c.log || []).slice().reverse();
              return '<article class="pt-card"><p class="pt-kick">' + esc(c.status) + "</p><h3>" + esc(c.title) + "</h3>" +
                (c.metrics_updated_at ? '<p class="pt-note">Numbers updated ' + day(c.metrics_updated_at) + "</p>" : "") +
                '<dl class="pt-stats">' + m.map(function (x) { return "<div><dt>" + esc(x.label) + "</dt><dd>" + esc(x.value) + "</dd></div>"; }).join("") + "</dl>" +
                '<details><summary>How we got these numbers</summary><ul>' + m.map(function (x) { return "<li><b>" + esc(x.label) + "</b> (" + esc(x.source) + "): " + esc(x.why) + "</li>"; }).join("") + "</ul></details>" +
                sec("Goal", c.goal) + sec("What success meant", c.success) + sec("What we did", c.what_we_did) + sec("What I learned", c.learned) + sec("What I would change", c.change_next) +
                (lg.length ? "<h4>Log</h4><ul>" + lg.map(function (l) { return "<li>" + esc(l.date) + ": " + esc(l.note) + "</li>"; }).join("") + "</ul>" : "") +
                '<div class="pt-row"><button type="button" class="pt-link" data-cedit="' + c.id + '">Edit the story</button></div></article>';
            }).join("") : "<p>No case studies yet.</p>");
          V.onclick = function (e) { var b = e.target.closest("[data-cedit]"); if (b) caseForm(C.filter(function (c) { return c.id === b.dataset.cedit; })[0]); };
        });
      }
      function caseForm(c) {
        V.onclick = null;
        function ta(n, l) { return "<label>" + l + '<textarea name="' + n + '" rows="4">' + esc(c[n]) + "</textarea></label>"; }
        V.innerHTML = '<div class="pt-card"><h2>' + esc(c.title) + '</h2><form class="pt-form"><label>Status<select name="status">' + ["draft", "in-progress", "finished", "published"].map(function (k) { return "<option" + (c.status === k ? " selected" : "") + ">" + k + "</option>"; }).join("") + "</select></label>" +
          ta("goal", "Goal") + ta("success", "What success meant") + ta("what_we_did", "What we did") + ta("learned", "What I learned") + ta("change_next", "What I would change") +
          '<label>Add a line to the log (optional)<input name="newlog" placeholder="What happened today"></label>' +
          '<div class="pt-row"><button class="btn" type="submit">Save</button><button type="button" class="pt-link" data-back>Cancel</button></div></form></div>';
        V.querySelector("[data-back]").onclick = cases;
        V.querySelector("form").onsubmit = function (e) {
          e.preventDefault(); var d = formData(e.target), log = (c.log || []).slice();
          if (nz(d.newlog)) log.push({ date: new Date().toISOString().slice(0, 10), note: d.newlog });
          sb.from("case_studies").update({ status: d.status, goal: nz(d.goal), success: nz(d.success), what_we_did: nz(d.what_we_did), learned: nz(d.learned), change_next: nz(d.change_next), log: log, updated_at: new Date().toISOString() }).eq("id", c.id).then(function (r) { if (done(r, "Saved.")) cases(); });
        };
      }

      // Students
      function students() {
        V.innerHTML = "<p>Loading…</p>";
        Promise.all([sb.from("programmes").select("id,title").order("starts_on", { ascending: false, nullsFirst: false }), sb.from("enrolments").select("*,programmes(title)").order("created_at", { ascending: false }), sb.from("students").select("id,invited_at,last_seen_at")]).then(function (res) {
          var P = res[0].data || [], E = res[1].data || [], SM = {}; (res[2].data || []).forEach(function (s) { SM[s.id] = s; });
          var due = []; E.forEach(function (e) { var s = SM[e.student_id]; if (s && !e.is_test && (e.status === "paid" || e.status === "partial") && !s.invited_at && !s.last_seen_at && due.indexOf(s.id) < 0) due.push(s.id); });
          V.innerHTML = '<div class="pt-head"><h2>Students</h2><button class="btn" type="button" data-new>Add a student</button></div>' +
            '<div class="pt-filters"><select data-prog><option value="">All programmes</option>' + P.map(function (p) { return '<option value="' + p.id + '"' + (state.prog === p.id ? " selected" : "") + ">" + esc(p.title) + "</option>"; }).join("") + '</select><input type="search" placeholder="Search name, email or phone" data-q></div><div class="pt-tablewrap"></div>' + (due.length ? '<div class="pt-card"><h3>Invite students to their dashboard</h3><p>' + due.length + (due.length === 1 ? " paid student has" : " paid students have") + ' not been invited or signed in yet. Each gets one email with a link and how to sign in.</p><div class="pt-row"><button type="button" class="btn" data-invite-all>Send ' + due.length + (due.length === 1 ? " invitation" : " invitations") + "</button></div></div>" : "");
          var tw = V.querySelector(".pt-tablewrap"), qs = V.querySelector("[data-q]"), ps = V.querySelector("[data-prog]");
          function draw() {
            var q = qs.value.toLowerCase(), rows = E.filter(function (e) { return (!ps.value || e.programme_id === ps.value) && (!q || [e.full_name, e.email, e.phone].join(" ").toLowerCase().indexOf(q) > -1); });
            tw.innerHTML = rows.length ? '<table class="pt-table"><thead><tr><th>Name</th><th>Masterclass</th><th>Status</th><th>Paid</th><th>Dashboard</th><th></th></tr></thead><tbody>' + rows.map(function (e) {
              return "<tr><td><b>" + esc(e.full_name || "—") + "</b><br><small>" + esc(e.email) + (e.phone ? " · " + esc(e.phone) : "") + "</small></td><td>" + esc(e.programmes ? e.programmes.title : "") + '</td><td><span class="pt-pill is-' + e.status + '">' + esc(STATUS[e.status] || e.status) + "</span></td><td>" + kes(e.amount_paid) + (e.total_fee ? " / " + kes(e.total_fee) : "") + (e.is_test ? "<br><small>Your test, not counted</small>" : "") + "</td><td>" + seenText(SM[e.student_id]) + '</td><td><button type="button" class="pt-link" data-open="' + e.student_id + '">Open</button></td></tr>';
            }).join("") + "</tbody></table><p class=\"pt-note\">" + rows.length + " shown</p>" : "<p>No students match.</p>";
          }
          ps.onchange = function () { state.prog = ps.value; draw(); }; qs.oninput = draw; draw();
          V.onclick = function (e) {
            var op = e.target.closest("[data-open]"), all = e.target.closest("[data-invite-all]");
            if (op) studentBook(op.dataset.open, P);
            if (e.target.closest("[data-new]")) enrolForm({ programme_id: state.prog }, P);
            if (all) { if (!all.dataset.sure) { all.dataset.sure = "1"; all.textContent = "Tap again to email " + due.length + (due.length === 1 ? " student" : " students"); return; } all.disabled = true; all.textContent = "Sending…"; invite(due).then(students); }
          };
        });
      }
      // Where a part payment stands against the Instalment Policy.
      function owing(e) {
        var p = e.programmes || {}, due = Date.parse(p.balance_due_at), end = Date.parse(p.grace_ends_at), more = Date.parse(e.extended_until), n = Date.now(); if (e.status !== "partial" || !due) return "";
        var t = more && n <= more ? "More time approved until " + day(e.extended_until) + "." : n <= due ? "Balance due " + day(p.balance_due_at) + "." : n <= end ? "In the grace period, until " + day(p.grace_ends_at) + "." : e.terms_accepted_at ? "Grace period over. This seat can be released." : "Grace period over, but this person never accepted the policy. Please decide with them.";
        return '<p class="pt-note"><b>' + t + "</b></p>";
      }
      function enrolForm(x, P) {
        V.onclick = null;
        V.innerHTML = '<div class="pt-card"><h2>' + (x.id ? "Edit student" : "Add a student") + '</h2><form class="pt-form">' +
          '<label>Masterclass<select name="programme_id" required>' + P.map(function (p) { return '<option value="' + p.id + '"' + (x.programme_id === p.id ? " selected" : "") + ">" + esc(p.title) + "</option>"; }).join("") + "</select></label>" +
          '<div class="pt-two"><label>Full name<input name="full_name" value="' + esc(x.full_name) + '"></label><label>Email<input type="email" name="email" required value="' + esc(x.email) + '"></label></div>' +
          '<div class="pt-two"><label>Phone<input name="phone" value="' + esc(x.phone) + '"></label><label>Status<select name="status">' + Object.keys(STATUS).map(function (k) { return '<option value="' + k + '"' + (x.status === k ? " selected" : "") + ">" + STATUS[k] + "</option>"; }).join("") + "</select></label></div>" +
          '<div class="pt-two"><label>Total fee (KES)<input type="number" min="0" name="total_fee" value="' + esc(x.total_fee) + '"></label><label>Amount paid (KES)<input type="number" min="0" name="amount_paid" value="' + esc(x.amount_paid) + '"></label></div>' +
          (x.status === "partial" ? '<label>Approved more time until (East Africa Time)<input type="datetime-local" name="extended_until" value="' + eat(x.extended_until) + '"></label><p class="pt-note">Leave empty unless you agreed an extension. While it runs, they can still pay their balance, their seat is kept, and reminder emails pause. ' + (x.terms_accepted_at ? "They accepted the Instalment Policy on " + day(x.terms_accepted_at) + "." : "They have not accepted the Instalment Policy, so the non-refundable rule does not apply to them.") + "</p>" : "") +
          '<label>Notes<textarea name="notes" rows="3">' + esc(x.notes) + "</textarea></label>" +
          (x.source === "january-checkout" ? '<p class="pt-note">Payment status and amounts for this one follow your checkout, so change them in the checkout dashboard. Changes made here are replaced. "Refunded" is the exception: set it here and it stays.</p>' : "") +
          '<div class="pt-row"><button class="btn" type="submit">Save</button><button type="button" class="pt-link" data-back>Cancel</button>' + (x.id ? '<button type="button" class="pt-link is-bad" data-del>Delete</button>' : "") + "</div></form></div>";
        var backTo = x.student_id ? function () { studentBook(x.student_id, P); } : students;
        V.querySelector("[data-back]").onclick = backTo;
        var del = V.querySelector("[data-del]"); if (del) del.onclick = function () { if (confirmTwice(del)) sb.from("enrolments").delete().eq("id", x.id).then(function (r) { if (done(r, "Deleted.")) students(); }); };
        V.querySelector("form").onsubmit = function (e) {
          e.preventDefault(); var d = formData(e.target);
          var row = { programme_id: d.programme_id, full_name: nz(d.full_name), email: d.email.toLowerCase(), phone: nz(d.phone), status: d.status, total_fee: num(d.total_fee), amount_paid: num(d.amount_paid) || 0, notes: nz(d.notes), updated_at: new Date().toISOString() };
          if (x.status === "partial") row.extended_until = toUtc(d.extended_until);
          (x.id ? sb.from("enrolments").update(row).eq("id", x.id) : sb.from("enrolments").insert(row)).then(function (r) { if (done(r, "Saved.")) backTo(); });
        };
      }
      function confirmTwice(btn) { if (btn.dataset.sure) return true; btn.dataset.sure = "1"; btn.textContent = "Tap again to delete"; setTimeout(function () { delete btn.dataset.sure; btn.textContent = "Delete"; }, 4000); return false; }

      // Clients and their report book
      function clients() {
        if (state.client) return clientBook(state.client);
        V.innerHTML = "<p>Loading…</p>";
        Promise.all([sb.from("clients").select("*").order("started_on", { ascending: false }), sb.from("touchpoints").select("client_id,happened_on")]).then(function (res) {
          var C = res[0].data || [], T = res[1].data || [];
          V.innerHTML = '<div class="pt-head"><h2>Clients</h2><button class="btn" type="button" data-new>Add a client</button></div>' +
            (C.length ? '<div class="pt-grid">' + C.map(function (c) {
              var t = T.filter(function (x) { return x.client_id === c.id; }), last = t.map(function (x) { return x.happened_on; }).sort().pop();
              return '<article class="pt-card"><p class="pt-kick">' + esc(c.status) + "</p><h3>" + esc(c.company || c.name) + "</h3><p>" + esc(c.name) + " · " + esc(c.email) + '</p><p class="pt-note">' + t.length + " touchpoints · last " + day(last) + '</p><button type="button" class="pt-link" data-open="' + c.id + '">Open report book</button></article>';
            }).join("") + "</div>" : "<p>No clients yet. Add your first one.</p>");
          V.onclick = function (e) { var o = e.target.closest("[data-open]"); if (o) { state.client = o.dataset.open; clientBook(o.dataset.open); } if (e.target.closest("[data-new]")) clientForm({}); };
        });
      }
      function clientForm(c) {
        V.onclick = null;
        V.innerHTML = '<div class="pt-card"><h2>' + (c.id ? "Edit client" : "Add a client") + '</h2><form class="pt-form">' +
          '<div class="pt-two"><label>Contact name<input name="name" required value="' + esc(c.name) + '"></label><label>Business<input name="company" value="' + esc(c.company) + '"></label></div>' +
          '<div class="pt-two"><label>Email (they sign in with this)<input type="email" name="email" required value="' + esc(c.email) + '"></label><label>Phone<input name="phone" value="' + esc(c.phone) + '"></label></div>' +
          '<div class="pt-two"><label>Status<select name="status">' + ["lead", "active", "paused", "past"].map(function (k) { return "<option" + (c.status === k ? " selected" : "") + ">" + k + "</option>"; }).join("") + '</select></label><label>First contact<input type="date" name="started_on" value="' + esc(c.started_on || new Date().toISOString().slice(0, 10)) + '"></label></div>' +
          '<label>Private notes (only you see these)<textarea name="notes" rows="3">' + esc(c.notes) + "</textarea></label>" +
          '<div class="pt-row"><button class="btn" type="submit">Save</button><button type="button" class="pt-link" data-back>Cancel</button></div></form></div>';
        V.querySelector("[data-back]").onclick = function () { c.id ? clientBook(c.id) : clients(); };
        V.querySelector("form").onsubmit = function (e) {
          e.preventDefault(); var d = formData(e.target);
          var row = { name: d.name, company: nz(d.company), email: d.email.toLowerCase(), phone: nz(d.phone), status: d.status, started_on: nz(d.started_on), notes: nz(d.notes) };
          (c.id ? sb.from("clients").update(row).eq("id", c.id) : sb.from("clients").insert(row).select("id").single()).then(function (r) { if (done(r, "Saved.")) { state.client = c.id || (r.data && r.data.id); clientBook(state.client); } });
        };
      }
      function clientBook(id) {
        V.innerHTML = "<p>Loading…</p>";
        Promise.all([sb.from("clients").select("*").eq("id", id).single(), sb.from("touchpoints").select("*").eq("client_id", id).order("happened_on")]).then(function (res) {
          var c = res[0].data, T = res[1].data || [];
          if (!c) { state.client = null; return clients(); }
          V.innerHTML = '<button type="button" class="pt-link" data-back>← All clients</button><div class="pt-card"><p class="pt-kick">' + esc(c.status) + "</p><h2>" + esc(c.company || c.name) + "</h2><p>" + esc(c.name) + " · " + esc(c.email) + (c.phone ? " · " + esc(c.phone) : "") + "</p><p>First contact " + day(c.started_on) + "</p>" + (c.notes ? '<p class="pt-note">' + esc(c.notes) + "</p>" : "") + '<button type="button" class="pt-link" data-editc>Edit client</button></div>' +
            '<div class="pt-card"><h2>Report book</h2>' + (T.length ? '<ol class="pt-time">' + T.map(function (t) { return '<li><span class="pt-date">' + day(t.happened_on) + '</span><span class="pt-kind">' + esc(t.kind) + (t.visible_to_client ? "" : " · private") + "</span><b>" + esc(t.title) + "</b>" + (t.details ? "<p>" + esc(t.details) + "</p>" : "") + (t.link ? '<a href="' + esc(t.link) + '" rel="noopener" target="_blank">Open</a> ' : "") + '<button type="button" class="pt-link is-bad" data-deltp="' + t.id + '">Delete</button></li>'; }).join("") + "</ol>" : "<p>No touchpoints yet. Add the first one below.</p>") + "</div>" +
            '<div class="pt-card"><h2>Add a touchpoint</h2><form class="pt-form"><div class="pt-two"><label>Date<input type="date" name="happened_on" required value="' + new Date().toISOString().slice(0, 10) + '"></label><label>Type<select name="kind">' + KINDS.map(function (k) { return "<option>" + k + "</option>"; }).join("") + "</select></label></div>" +
            '<label>What happened<input name="title" required placeholder="e.g. Strategy call: agreed Q1 ad plan"></label><label>Details<textarea name="details" rows="3"></textarea></label><label>Link (report, invoice, recording)<input type="url" name="link" placeholder="https://"></label>' +
            '<label class="pt-check"><input type="checkbox" name="visible" checked> The client can see this</label><button class="btn" type="submit">Add to report book</button></form></div>';
          V.onclick = function (e) {
            if (e.target.closest("[data-back]")) { state.client = null; clients(); }
            if (e.target.closest("[data-editc]")) clientForm(c);
            var dt = e.target.closest("[data-deltp]");
            if (dt && confirmTwice(dt)) sb.from("touchpoints").delete().eq("id", dt.dataset.deltp).then(function (r) { if (done(r, "Deleted.")) clientBook(id); });
          };
          V.querySelector("form").onsubmit = function (e) {
            e.preventDefault(); var d = formData(e.target);
            sb.from("touchpoints").insert({ client_id: id, happened_on: d.happened_on, kind: d.kind, title: d.title, details: nz(d.details), link: nz(d.link), visible_to_client: !!e.target.visible.checked }).then(function (r) { if (done(r, "Added.")) clientBook(id); });
          };
        });
      }

      // Certificates
// Search, filter and sort. The database does the work and sends 50 at a time, so it stays quick however many there are.
      var CX = { q: "", status: "", programme: "", when: "", from: "", to: "", sort: "issued", desc: true };
      function certTable(box, PR, share) {
        var S = CX, rows = [], total = 0, turn = 0, wait, COL = [["code", "Code"], ["name", "Name"], ["programme", "Programme"], ["issued", "Issued"], ["status", "Status"]];
        var WHEN = [["", "Any date"], ["30", "Last 30 days"], ["month", "This month"], ["year", "This year"], ["last", "Last year"], ["pick", "Choose dates"]], SORT = [["issued:1", "Newest first"], ["issued:", "Oldest first"], ["name:", "Name, A to Z"], ["name:1", "Name, Z to A"], ["programme:", "Programme"], ["status:", "Status"], ["code:", "Code"]];
        box.innerHTML = '<div class="cx__find"><svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><input type="search" data-q placeholder="Search a name, code, programme or date" aria-label="Search certificates" autocomplete="off" value="' + esc(S.q) + '"></div>' +
          '<div class="cx__bar"><select data-k="status" aria-label="Filter by status">' + options([["", "Any status"], ["valid", "Active"], ["expired", "Expired"], ["revoked", "Revoked"]], S.status) + '</select><select data-k="programme" aria-label="Filter by programme">' + options([["", "Any programme"]].concat(PR.map(function (p) { return [p.id, p.title]; })), S.programme) + '</select><select data-k="when" aria-label="Filter by date issued">' + options(WHEN, S.when) + '</select><label data-dates>From <input type="date" data-k="from" value="' + esc(S.from) + '"></label><label data-dates>To <input type="date" data-k="to" value="' + esc(S.to) + '"></label><select class="cx__sort" data-order aria-label="Sort">' + options(SORT, S.sort + ":" + (S.desc ? "1" : "")) + '</select><button type="button" class="pt-link" data-clear>Clear</button></div><p class="cx__n" role="status"></p><div class="cx__out"></div>';
        var out = box.querySelector(".cx__out"), n = box.querySelector(".cx__n"), q = box.querySelector("[data-q]");
        function iso(d) { return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi" }).format(d); }
        function range() {
          var t = iso(new Date()), y = +t.slice(0, 4);
          return { "30": [iso(new Date(Date.now() - 30 * 864e5)), null], month: [t.slice(0, 8) + "01", null], year: [y + "-01-01", null], last: [y - 1 + "-01-01", y - 1 + "-12-31"], pick: [S.from || null, S.to || null] }[S.when] || [null, null];
        }
        function lit(t) {
          var w = S.q.trim().split(/[\s,]+/).filter(Boolean).map(function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }); if (!w.length) return esc(t);
          return String(t || "").split(new RegExp("(" + w.join("|") + ")", "i" + "g")).map(function (x, i) { return i % 2 ? "<mark>" + esc(x) + "</mark>" : esc(x); }).join("");
        }
        function draw() {
          var on = S.q || S.status || S.programme || S.when; box.querySelector("[data-clear]").hidden = !on;
          box.querySelectorAll("[data-dates]").forEach(function (l) { l.hidden = S.when !== "pick"; }); box.querySelectorAll("select[data-k]").forEach(function (x) { x.classList.toggle("is-on", !!x.value); });
          n.textContent = total.toLocaleString("en-KE") + (total === 1 ? " certificate" : " certificates") + (on ? " found" : "") + (rows.length < total ? ", showing " + rows.length : "");
          out.innerHTML = !rows.length ? "<p>" + (on ? "Nothing matches. Try fewer words, or clear the filters." : "No certificates issued yet.") + "</p>" : '<div class="pt-tablewrap"><table class="pt-table"><thead><tr>' + COL.map(function (c) { var me = S.sort === c[0]; return "<th" + (me ? ' aria-sort="' + (S.desc ? "descending" : "ascending") + '"' : "") + '><button type="button" data-sort="' + c[0] + '">' + c[1] + "<i>" + (me ? S.desc ? "↓" : "↑" : "") + "</i></button></th>"; }).join("") + "<th></th></tr></thead><tbody>" + rows.map(function (c) {
            return '<tr><td><a href="/verify/?code=' + encodeURIComponent(c.code) + '" target="_blank">' + lit(c.code) + "</a></td><td>" + lit(c.full_name) + "</td><td>" + lit(c.title) + "</td><td>" + day(c.issued_on) + "<br><small>" + (c.expires_on ? "Until " + day(c.expires_on) : "No expiry") + '</small></td><td><span class="pt-pill is-' + { valid: "paid", expired: "partial", revoked: "rejected" }[c.state] + '">' + { valid: "Active", expired: "Expired", revoked: "Revoked" }[c.state] + '</span></td><td><button type="button" class="pt-link" data-flip="' + c.id + '">' + (c.status === "valid" ? "Revoke" : "Restore") + '</button> <button type="button" class="pt-link is-bad" data-wipe="' + c.id + '">Delete</button></td></tr>';
          }).join("") + "</tbody></table></div>" + (rows.length < total ? '<p><button type="button" class="btn btn--ghost" data-next>Show more</button></p>' : "");
        }
        function find(more) {
          var my = ++turn, d = range(); out.classList.add("is-busy");
          sb.rpc("search_certificates", { p_q: S.q.trim(), p_status: S.status, p_programme: S.programme || null, p_from: d[0], p_to: d[1], p_sort: S.sort, p_desc: S.desc, p_limit: 50, p_offset: more ? rows.length : 0 }).then(function (r) {
            if (my !== turn || !box.isConnected) return; out.classList.remove("is-busy"); if (!done(r)) return; // an older, slower answer never replaces a newer one
            rows = more ? rows.concat(r.data.rows) : r.data.rows; total = r.data.total; share(rows); draw();
          });
        }
        q.oninput = function () { S.q = q.value; clearTimeout(wait); wait = setTimeout(find, 180); };
        box.addEventListener("change", function (e) { var k = e.target.dataset.k; if (k) S[k] = e.target.value; else if ("order" in e.target.dataset) { var o = e.target.value.split(":"); S.sort = o[0]; S.desc = !!o[1]; } else return; if (k) draw(); find(); });
        box.addEventListener("click", function (e) {
          var t = e.target.closest("[data-sort],[data-next],[data-clear]"); if (!t) return;
          if (t.dataset.sort) { S.desc = S.sort === t.dataset.sort ? !S.desc : t.dataset.sort === "issued"; S.sort = t.dataset.sort; find(); }
          else if ("next" in t.dataset) find(true);
          else { S.q = S.status = S.programme = S.when = S.from = S.to = ""; q.value = ""; box.querySelectorAll("[data-k]").forEach(function (x) { x.value = ""; }); find(); q.focus(); }
        });
        find();
      }
      function askFor(o, run, ok) {
        var d = el('<dialog class="pt-ask"><form class="pt-form" method="dialog"><h2>' + esc(o.title) + "</h2><p><b>" + esc(o.who) + "</b></p><p>" + esc(o.text) + '</p><label>Reason (optional, only you see it)<input name="note" maxlength="300" autocomplete="off"></label>' + (o.type ? "<label>Type " + o.type + ' to confirm<input name="typed" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>' : "") + '<div class="pt-row"><button class="btn" type="submit"' + (o.type ? " disabled" : "") + ">" + esc(o.yes) + '</button><button class="pt-link" type="button" data-no>' + esc(o.no) + "</button></div></form></dialog>"), f = d.querySelector("form"), go1 = f.querySelector('[type="submit"]');
        root.appendChild(d); d.addEventListener("close", function () { d.remove(); }); d.querySelector("[data-no]").onclick = function () { d.close(); };
        if (o.type) f.typed.oninput = function () { go1.disabled = f.typed.value.trim() !== o.type; };
        f.onsubmit = function (e) { e.preventDefault(); if (o.type && f.typed.value.trim() !== o.type) return; go1.disabled = true; go1.textContent = "Please wait…"; run(f.note.value.trim() || null, o.type ? f.typed.value.trim() : null).then(function (r) { d.close(); if (done(r, ok)) certs(); }); };
        d.showModal();
      }
      function certs() {
        V.innerHTML = "<p>Loading…</p>";
        Promise.all([sb.from("programmes").select("id,title").order("starts_on", { ascending: false, nullsFirst: false }), sb.from("enrolments").select("email,full_name,programme_id,programmes(title,cert_valid_months)").eq("status", "paid"), sb.from("settings").select("value").eq("key", "default_cert_template").maybeSingle(), sb.from("certificate_log").select("*").order("happened_at", { ascending: false }).limit(100)]).then(function (res) {
          var PR = res[0].data || [], C = [], E = res[1].data || [], DEF = res[2].data && res[2].data.value, G = res[3].data || [];
          V.innerHTML = '<div class="pt-card"><h2>Your certificate design</h2><p>' + (DEF ? "Your Canva design is used for every masterclass, unless a masterclass has its own." : "Right now certificates use the built-in CCA design. Upload your Canva design to use it instead.") + '</p>' + (DEF ? '<img class="pt-tpl" alt="" src="' + esc(DEF) + '">' : "") +
            '<form class="pt-form" data-def><label>Upload a design<input type="file" name="tpl" accept="image/png,image/jpeg" required></label><p class="pt-note">' + TPL_HELP + '</p><div class="pt-row"><button class="btn" type="submit">Use this design</button>' + (DEF ? '<button type="button" class="pt-link" data-def-off>Go back to the built-in design</button>' : "") + '<a class="pt-link" target="_blank" href="/certificate/?sample=1">Preview a sample</a></div></form></div>' + '<div class="pt-card"><h2>Issue a certificate</h2><form class="pt-form"><label>Paid student<select name="pick" required><option value="">Choose a student</option>' + E.map(function (e, i) { return '<option value="' + i + '">' + esc((e.full_name || e.email) + " · " + (e.programmes ? e.programmes.title : "")) + "</option>"; }).join("") + '</select></label><label>Name as it should appear<input name="full_name" required></label><label>Issue date<input type="date" name="issued_on" value="' + new Date().toISOString().slice(0, 10) + '"></label><p class="pt-note" data-until-note></p><button class="btn" type="submit">Issue certificate</button></form></div>' +
            '<div class="pt-card"><h2>Issued</h2><p class="pt-note"><b>Revoke</b> withdraws a certificate. The public check page says so, and you can restore it any time. <b>Delete</b> removes it completely and cannot be undone. Expired certificates stay on record by themselves.</p><div class="cx" data-cx></div></div>' +
            '<details class="pt-card"><summary><b>Certificate history</b> (only you see this)</summary>' + (G.length ? '<ul class="pt-feed">' + G.map(function (g) { return "<li><b>" + esc({ issued: "Issued", revoked: "Revoked", restored: "Restored", changed: "Changed", deleted: "Deleted" }[g.action]) + ": " + esc(g.code) + "</b><span>" + esc(g.full_name) + (g.programme ? " · " + esc(g.programme) : "") + '</span><span class="pt-note">' + dayTime(g.happened_at) + " · " + esc(g.actor) + (g.note ? " · " + esc(g.note) : "") + "</span></li>"; }).join("") + "</ul>" : "<p>Nothing yet.</p>") + "</details>";
          certTable(V.querySelector("[data-cx]"), PR, function (rows) { C = rows; });
          var df = V.querySelector("[data-def]");
          df.onsubmit = function (ev) { ev.preventDefault(); var file = df.tpl.files[0]; if (!file) return; var b = df.querySelector('[type="submit"]'); b.disabled = true; b.textContent = "Uploading…";
            uploadTpl(file, "default").then(function (u) { return sb.from("settings").upsert({ key: "default_cert_template", value: u }); }).then(function (r) { if (done(r, "Design saved.")) certs(); }).catch(function (err) { say("Upload failed: " + (err.message || err), true); b.disabled = false; b.textContent = "Use this design"; }); };
          var off = V.querySelector("[data-def-off]"); if (off) off.onclick = function () { sb.from("settings").delete().eq("key", "default_cert_template").then(function (r) { if (done(r, "Back to the built-in design.")) certs(); }); };
          var f = V.querySelector("form:not([data-def])");
          f.pick.onchange = function () { var e = E[f.pick.value], m = e && e.programmes && e.programmes.cert_valid_months; if (e) f.full_name.value = e.full_name || ""; f.querySelector("[data-until-note]").textContent = !e ? "" : m ? "It will expire by itself after " + m + " months." : "It will have no expiry date. You can change this under Programmes, Edit details."; };
          f.onsubmit = function (ev) {
            ev.preventDefault(); var e = E[f.pick.value]; if (!e) return;
            sb.rpc("next_certificate_code").then(function (r) {
              if (!done(r)) return;
              sb.from("certificates").insert({ code: r.data, email: e.email, full_name: f.full_name.value.trim(), programme_id: e.programme_id, issued_on: f.issued_on.value }).then(function (r2) { if (done(r2, "Certificate " + r.data + " issued.")) certs(); });
            });
          };
          V.onclick = function (ev) {
            var b = ev.target.closest("[data-flip],[data-wipe]"); if (!b) return; var c = C.filter(function (x) { return x.id === (b.dataset.flip || b.dataset.wipe); })[0], who = c.full_name + ", " + c.code;
            if (b.dataset.wipe) return askFor({ title: "Delete this certificate forever?", who: who, text: "This cannot be undone. It leaves the student's dashboard, and the public check page will say no certificate was found. A private note of the deletion stays in your history. If you may need it back, choose Revoke instead.", type: "DELETE", yes: "Delete forever", no: "Keep it" }, function (note, typed) { return sb.rpc("delete_certificate", { p_id: c.id, p_confirm: typed, p_note: note }); }, "Certificate deleted.");
            var off = c.status === "valid";
            askFor(off ? { title: "Revoke this certificate?", who: who, text: "The student will see it marked as revoked, and the public check page will say so too. You can restore it any time.", yes: "Revoke", no: "Keep it active" } : { title: "Restore this certificate?", who: who, text: "It becomes active again with the same number" + (c.expires_on ? ". Its expiry date stays " + day(c.expires_on) : "") + ".", yes: "Restore", no: "Leave it revoked" }, function (note) { return sb.rpc("set_certificate_status", { p_id: c.id, p_status: off ? "revoked" : "valid", p_note: note }); }, off ? "Certificate revoked." : "Certificate restored.");
          };
        });
      }
      go(cur); if (cur !== "payments") waitingCount();
    });
  }
})();
