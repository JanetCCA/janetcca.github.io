// CCA portal: student/client accounts (/account/), Janet's studio (/studio/), certificate check (/verify/).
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
          x.fillStyle = "#613D28"; x.font = "500 40px " + serif; x.fillText("Awarded " + longDate(c.issued_on), W / 2, 1150);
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
      x.font = "500 34px " + serif; x.fillStyle = "#613D28"; x.fillText("Awarded " + longDate(c.issued_on) + "  ·  Certificate no. " + c.code, W / 2, Hh * .86);
      return cv;
    });
  }
  if (page === "certificate") {
    var qs = new URLSearchParams(location.search), code = qs.get("code"), sample = qs.get("sample");
    var box = root;
    function show(c) {
      drawCert(c, c.template_url).then(function (cv) {
        var url = cv.toDataURL("image/png"), y = new Date(c.issued_on);
        var li = "https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=" + encodeURIComponent(c.programme || "Certificate") + "&organizationName=" + encodeURIComponent("Confident Creator Academy") + "&issueYear=" + y.getFullYear() + "&issueMonth=" + (y.getMonth() + 1) + "&certUrl=" + encodeURIComponent(location.origin + "/verify/?code=" + c.code) + "&certId=" + encodeURIComponent(c.code);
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
      if (c.status !== "valid") { box.innerHTML = '<div class="pt-card is-bad"><h2>This certificate is no longer valid</h2><p>Contact us if you think this is a mistake.</p></div>'; return; }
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
        out.innerHTML = '<div class="pt-card ' + (c.status === "valid" ? "is-ok" : "is-bad") + '"><p class="pt-kick">' + (c.status === "valid" ? "Valid certificate" : "This certificate has been revoked") + "</p><h2>" + esc(c.full_name) + "</h2><p>" + esc(c.programme || "") + "</p><p>Issued " + day(c.issued_on) + " · Code " + esc(c.code) + "</p>" + (c.status === "valid" ? '<a class="btn" href="/certificate/?code=' + encodeURIComponent(c.code) + '">View certificate</a>' : "") + "</div>";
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
      '<button class="btn" type="submit">Email me a sign-in link</button></form>' +
      '<p class="pt-note">or</p><button class="btn btn--ghost" type="button" data-google>Continue with Google</button>' +
      '<p class="pt-note">No password needed. We email you a link; open it on this device to sign in. New here? The same link creates your account.</p></div>';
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
      sb.auth.signInWithOtp({ email: email, options: { emailRedirectTo: location.origin + location.pathname } }).then(function (r) {
        b.disabled = false; b.textContent = "Email me a sign-in link";
        if (r.error) { say("We could not send the link: " + r.error.message, true); return; }
        root.querySelector(".pt-signin").innerHTML = "<h2>Check your inbox</h2><p>We sent a sign-in link to <b>" + esc(email) + "</b>. Open it on this device. It can take a minute; check spam if it does not arrive.</p>";
      });
    });
  }
  function bar(email, extra) {
    return '<div class="pt-bar"><span>Signed in as <b>' + esc(email) + "</b></span>" + (extra || "") + '<button type="button" class="pt-link" data-out>Sign out</button></div>';
  }
  root.addEventListener("click", function (e) { if (e.target.closest("[data-out]")) sb.auth.signOut().then(function () { location.reload(); }); });

  function start() {
    sb.auth.getSession().then(function (r) {
      var s = r.data && r.data.session;
      if (!s) { signInView(page === "studio" ? "Your private CCA studio. Only Janet's addresses can open it." : "See your programmes, certificates and, if we work together, your full project record."); return; }
      var email = (s.user.email || "").toLowerCase();
      if (page === "studio") studio(email); else if (page === "dashboard") dash(email); else account(email);
    });
  }
  sb.auth.onAuthStateChange(function (ev) { if (ev === "SIGNED_IN" && !root.dataset.ready) { root.dataset.ready = "1"; start(); } });
  start();

  // ── student dashboard (/dashboard/) ──
  function dash(email) {
    root.dataset.ready = "1";
    root.innerHTML = "<p>Loading your dashboard…</p>";
    Promise.all([
      sb.from("enrolments").select("id,status,total_fee,amount_paid,programmes(title)").eq("email", email).order("created_at", { ascending: false }),
      sb.from("certificates").select("code,issued_on,programmes(title)").eq("email", email).order("issued_on", { ascending: false })
    ]).then(function (res) {
      var en = res[0].data || [], ce = res[1].data || [];
      var h = '<div class="pt-bar"><span>Signed in as <b>' + esc(email) + '</b></span><button type="button" class="pt-link" data-out>Sign out</button></div>';
      h += '<div style="display:flex;gap:12px;flex-wrap:wrap"><section class="pt-card" style="flex:1;min-width:140px"><b>' + en.length + '</b><p class="pt-note">Courses</p></section><section class="pt-card" style="flex:1;min-width:140px"><b>' + ce.length + '</b><p class="pt-note">Certificates</p></section></div>';
      h += '<section class="pt-card"><p class="pt-kick">Home updates</p><h2>Latest from CCA</h2><p>Updates for you will appear here.</p></section>';
      h += en.length ? en.map(function (e) {
        var p = e.programmes || {}, paid = e.amount_paid || 0, tot = e.total_fee || 0, pct = tot ? Math.min(100, Math.round(paid / tot * 100)) : (e.status === "paid" ? 100 : 0);
        return '<section class="pt-card"><p class="pt-kick">' + esc(STATUS[e.status] || e.status) + '</p><h2>' + esc(p.title || "Programme") + '</h2>' +
          (tot ? '<div class="pt-meter" aria-label="Paid ' + pct + '%"><span style="width:' + pct + '%"></span></div><p class="pt-note">' + kes(paid) + " of " + kes(tot) + " paid</p>" : "") + "</section>";
      }).join("") : '<section class="pt-card"><h2>My courses</h2><p>Courses you join with this email will appear here.</p><a class="btn" href="/learn/">See what you can join</a></section>';
      h += ce.length ? '<section class="pt-card"><h2>My certificates</h2><ul class="pt-list">' + ce.map(function (c) {
        return "<li><b>" + esc(c.programmes ? c.programmes.title : "Certificate") + "</b> · " + day(c.issued_on) + ' · <a href="/certificate/?code=' + encodeURIComponent(c.code) + '">View and download</a></li>';
      }).join("") + "</ul></section>" : '<section class="pt-card"><h2>My certificates</h2><p>Your certificates appear here once you complete a programme.</p></section>';
      root.innerHTML = h;
    });
  }

  // ── student / client account ──
  function account(email) {
    root.dataset.ready = "1";
    root.innerHTML = "<p>Loading your account…</p>";
    Promise.all([
      sb.from("enrolments").select("id,status,total_fee,amount_paid,created_at,programmes(title,starts_on,ends_on,status)").eq("email", email).order("created_at", { ascending: false }),
      sb.from("certificates").select("code,full_name,issued_on,status,programmes(title)").eq("email", email).order("issued_on", { ascending: false }),
      sb.from("clients").select("id,name,company,status,started_on").order("started_on"),
      sb.from("touchpoints").select("id,client_id,happened_on,kind,title,details,link").order("happened_on"),
      sb.rpc("is_admin")
    ]).then(function (res) {
      var en = res[0].data || [], ce = res[1].data || [], cl = res[2].data || [], tp = res[3].data || [], admin = res[4].data === true;
      var hasS = en.length || ce.length, hasC = cl.length;
      var views = [];
      if (hasS || !hasC) views.push(["student", "Student"]);
      if (hasC) views.push(["client", "Client"]);
      var cur = sessionStorage.getItem("ptView");
      if (!views.some(function (v) { return v[0] === cur; })) cur = views[0][0];
      var sw = views.length > 1 ? '<div class="pt-switch" role="tablist">' + views.map(function (v) { return '<button type="button" role="tab" data-view="' + v[0] + '" aria-selected="' + (v[0] === cur) + '">' + v[1] + "</button>"; }).join("") + "</div>" : "";
      root.innerHTML = bar(email, admin ? '<a class="pt-link" href="/studio/">Open my studio</a>' : "") + sw + '<div class="pt-view"></div>';
      var T = document.querySelector("[data-portal-title]"), L = document.querySelector(".page-top .lead");
      function retitle() { if (!T) return; T.textContent = cur === "client" ? "Client dashboard" : "Student dashboard"; if (L) L.textContent = cur === "client" ? "Your project record with CCA, all in one place." : "Your programmes, certificates and updates, all in one place."; }
      function render() {
        retitle();
        var v = root.querySelector(".pt-view");
        if (cur === "client") {
          v.innerHTML = cl.map(function (c) {
            var mine = tp.filter(function (t) { return t.client_id === c.id; });
            return '<section class="pt-card"><p class="pt-kick">Your project record</p><h2>' + esc(c.company || c.name) + "</h2><p>Working together since " + day(c.started_on) + "</p>" +
              (mine.length ? '<ol class="pt-time">' + mine.map(function (t) { return '<li><span class="pt-date">' + day(t.happened_on) + '</span><span class="pt-kind">' + esc(t.kind) + "</span><b>" + esc(t.title) + "</b>" + (t.details ? "<p>" + esc(t.details) + "</p>" : "") + (t.link ? '<a href="' + esc(t.link) + '" rel="noopener" target="_blank">Open</a>' : "") + "</li>"; }).join("") + "</ol>" : "<p>Your record will fill up here as we work together.</p>") + "</section>";
          }).join("");
        } else {
          var h = "";
          h += '<section class="pt-card"><p class="pt-kick">Home updates</p><h2>Latest from CCA</h2><p>Updates for you will appear here.</p></section>';
          h += en.length ? en.map(function (e) {
            var p = e.programmes || {}, paid = e.amount_paid || 0, tot = e.total_fee || 0, pct = tot ? Math.min(100, Math.round(paid / tot * 100)) : (e.status === "paid" ? 100 : 0);
            return '<section class="pt-card"><p class="pt-kick">' + esc(STATUS[e.status] || e.status) + "</p><h2>" + esc(p.title || "Programme") + "</h2>" +
              (p.starts_on ? "<p>" + day(p.starts_on) + (p.ends_on ? " to " + day(p.ends_on) : "") + "</p>" : "") +
              (tot ? '<div class="pt-meter" aria-label="Paid ' + pct + '%"><span style="width:' + pct + '%"></span></div><p class="pt-note">' + kes(paid) + " of " + kes(tot) + " paid</p>" : "") + "</section>";
          }).join("") : '<section class="pt-card"><h2>No programmes yet</h2><p>When you join a CCA masterclass or programme with this email address, it appears here.</p><a class="btn" href="/learn/">See what you can join</a></section>';
          if (ce.length) h += '<section class="pt-card"><h2>Your certificates</h2><ul class="pt-list">' + ce.map(function (c) { return "<li><b>" + esc(c.programmes ? c.programmes.title : "Certificate") + "</b> · " + day(c.issued_on) + " · " + esc(c.code) + ' · <a href="/certificate/?code=' + encodeURIComponent(c.code) + '">View and download</a></li>'; }).join("") + "</ul></section>";
          v.innerHTML = h;
        }
      }
      render();
      root.addEventListener("click", function (e) { var b = e.target.closest("[data-view]"); if (!b) return; cur = b.dataset.view; sessionStorage.setItem("ptView", cur); root.querySelectorAll("[data-view]").forEach(function (x) { x.setAttribute("aria-selected", x === b); }); render(); });
    });
  }

  // ── Janet's studio ──
  function studio(email) {
    root.dataset.ready = "1";
    sb.rpc("is_admin").then(function (r) {
      if (r.data !== true) { root.innerHTML = bar(email) + '<div class="pt-card"><h2>This page is private</h2><p>It opens only for Janet. Looking for your own account? <a href="/account/">Go to your account</a>.</p></div>'; return; }
      var tabs = [["overview", "Overview"], ["programmes", "Masterclasses"], ["students", "Students"], ["clients", "Clients"], ["certs", "Certificates"], ["cases", "Case studies"]];
      var cur = sessionStorage.getItem("stTab") || "overview", state = { prog: "", client: null };
      root.innerHTML = bar(email, '<a class="pt-link" href="/account/">My account view</a>') +
        '<div class="pt-switch pt-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '">' + t[1] + "</button>"; }).join("") + '<a class="pt-link" href="/admin/" style="margin-left:auto;align-self:center">Website admin &rarr;</a></div><div class="pt-view"></div>';
      var V = root.querySelector(".pt-view");
      function mark(t) { cur = t; sessionStorage.setItem("stTab", t); root.querySelectorAll("[data-tab]").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.tab === t); }); }
      function go(t) { mark(t); ({ overview: overview, programmes: progs, students: students, clients: clients, certs: certs, cases: cases })[t](); }
      root.querySelector(".pt-tabs").addEventListener("click", function (e) { var b = e.target.closest("[data-tab]"); if (b) { if (b.dataset.tab !== "clients") state.client = null; go(b.dataset.tab); } });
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
          sb.from("enrolments").select("id,programme_id,full_name,email,phone,status,amount_paid,total_fee,notes,source,created_at,programmes(title)").order("created_at", { ascending: false }),
          sb.from("clients").select("id,name,company,email,phone,status"),
          sb.from("touchpoints").select("client_id,happened_on,kind,title").order("happened_on", { ascending: false }).limit(6),
          sb.from("certificates").select("id")
        ]).then(function (res) {
          var P = res[0].data || [], E = res[1].data || [], C = res[2].data || [], T = res[3].data || [], K = res[4].data || [];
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
            '<div class="pt-hello"><h2>' + hello + ', Janet.</h2><p>Here is CCA at a glance.</p></div>' +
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
            '<section class="pt-card pt-quick"><h3>Quick actions</h3><div class="pt-row"><button type="button" class="btn" data-q="students">Add a student</button><button type="button" class="btn" data-q="clients">Add a client</button><button type="button" class="btn" data-q="certs">Issue a certificate</button></div></section>';
          var box = V.querySelector("[data-all]"), out = V.querySelector(".pt-results");
          box.oninput = function () {
            var q = box.value.trim().toLowerCase(); if (q.length < 2) { out.innerHTML = ""; return; }
            var hs = E.filter(function (e) { return [e.full_name, e.email, e.phone].join(" ").toLowerCase().indexOf(q) > -1; }).slice(0, 8).map(function (e) { return '<li><button type="button" data-hit-s="' + e.id + '"><b>' + esc(e.full_name || e.email) + '</b> · student · ' + esc(e.programmes ? e.programmes.title : "") + ' · ' + esc(STATUS[e.status] || e.status) + '</button></li>'; });
            var hc = C.filter(function (c) { return [c.name, c.company, c.email, c.phone].join(" ").toLowerCase().indexOf(q) > -1; }).slice(0, 8).map(function (c) { return '<li><button type="button" data-hit-c="' + c.id + '"><b>' + esc(c.company || c.name) + '</b> · client · ' + esc(c.status) + '</button></li>'; });
            out.innerHTML = hs.length || hc.length ? '<ul>' + hs.concat(hc).join("") + '</ul>' : '<p class="pt-note">Nobody matches.</p>';
          };
          V.onclick = function (e) {
            var g = e.target.closest("[data-goprog]"); if (g) { state.prog = g.dataset.goprog; go("students"); return; }
            var hs = e.target.closest("[data-hit-s]"); if (hs) { mark("students"); enrolForm(E.filter(function (x) { return x.id === hs.dataset.hitS; })[0], P); return; }
            var hc = e.target.closest("[data-hit-c]"); if (hc) { state.client = hc.dataset.hitC; mark("clients"); clientBook(hc.dataset.hitC); return; }
            var q = e.target.closest("[data-q]");
            if (q) { if (q.dataset.q === "students") { mark("students"); enrolForm({ programme_id: state.prog }, P); } else if (q.dataset.q === "clients") { state.client = null; mark("clients"); clientForm({}); } else go("certs"); }
          };
        });
      }

      // Masterclasses
      function progs() {
        V.innerHTML = "<p>Loading…</p>";
        Promise.all([sb.from("programmes").select("*").order("starts_on", { ascending: false, nullsFirst: false }), sb.from("enrolments").select("programme_id,status,amount_paid")]).then(function (res) {
          var P = res[0].data || [], E = res[1].data || [];
          V.innerHTML = '<div class="pt-head"><h2>Masterclasses and programmes</h2><button class="btn" type="button" data-new>Add a masterclass</button></div>' +
            '<div class="pt-grid">' + P.map(function (p) {
              var mine = E.filter(function (e) { return e.programme_id === p.id; }), paid = mine.filter(function (e) { return e.status === "paid" || e.status === "partial"; });
              var money = mine.reduce(function (a, e) { return a + (e.amount_paid || 0); }, 0);
              return '<article class="pt-card pt-prog"><p class="pt-kick">' + esc(p.status) + "</p><h3>" + esc(p.title) + "</h3><p>" + (p.starts_on ? day(p.starts_on) : "Dates not set") + (p.ends_on ? " to " + day(p.ends_on) : "") + "</p>" +
                '<dl class="pt-stats"><div><dt>Registered</dt><dd>' + mine.length + "</dd></div><div><dt>Paid</dt><dd>" + paid.length + "</dd></div><div><dt>Collected</dt><dd>" + kes(money) + "</dd></div></dl>" +
                '<div class="pt-row"><button type="button" class="pt-link" data-open="' + p.id + '">See students</button><button type="button" class="pt-link" data-edit="' + p.id + '">Edit</button></div></article>';
            }).join("") + "</div>";
          V.onclick = function (e) {
            var o = e.target.closest("[data-open]"), ed = e.target.closest("[data-edit]");
            if (o) { state.prog = o.dataset.open; go("students"); }
            if (ed) progForm(P.filter(function (p) { return p.id === ed.dataset.edit; })[0]);
            if (e.target.closest("[data-new]")) progForm(null);
          };
        });
      }
      function progForm(p) {
        p = p || {};
        V.onclick = null;
        V.innerHTML = '<div class="pt-card"><h2>' + (p.id ? "Edit masterclass" : "Add a masterclass") + '</h2><form class="pt-form">' +
          '<label>Title<input name="title" required value="' + esc(p.title) + '"></label>' +
          '<label>Type<select name="kind">' + ["masterclass", "course", "programme", "workshop"].map(function (k) { return "<option" + (p.kind === k ? " selected" : "") + ">" + k + "</option>"; }).join("") + "</select></label>" +
          '<div class="pt-two"><label>Starts<input type="date" name="starts_on" value="' + esc(p.starts_on) + '"></label><label>Ends<input type="date" name="ends_on" value="' + esc(p.ends_on) + '"></label></div>' +
          '<div class="pt-two"><label>Price (KES)<input type="number" min="0" name="price_kes" value="' + esc(p.price_kes) + '"></label><label>Status<select name="status">' + ["upcoming", "live", "completed", "recordings"].map(function (k) { return "<option" + (p.status === k ? " selected" : "") + ">" + k + "</option>"; }).join("") + "</select></label></div>" +
          '<label>Notes<textarea name="notes" rows="3">' + esc(p.notes) + "</textarea></label>" +
          '<label>Certificate design for this masterclass (optional)<input type="file" name="tpl" accept="image/png,image/jpeg"></label><p class="pt-note">' + TPL_HELP + ' Leave it empty to use your main certificate design.</p>' +
          (p.cert_template_url ? '<p class="pt-note"><img class="pt-tpl" alt="" src="' + esc(p.cert_template_url) + '"><br><label class="pt-check"><input type="checkbox" name="tpl_remove"> Remove this design</label></p>' : "") +
          (p.id ? '<p><a class="pt-link" target="_blank" href="/certificate/?sample=1&programme=' + p.id + '">Preview a sample certificate</a></p>' : "") +
          '<div class="pt-row"><button class="btn" type="submit">Save</button><button type="button" class="pt-link" data-back>Cancel</button></div></form></div>';
        V.querySelector("[data-back]").onclick = progs;
        V.querySelector("form").onsubmit = function (e) {
          e.preventDefault(); var d = formData(e.target);
          var row = { title: d.title, kind: d.kind, starts_on: nz(d.starts_on), ends_on: nz(d.ends_on), price_kes: num(d.price_kes), status: d.status, notes: nz(d.notes) };
          var f = e.target.tpl.files && e.target.tpl.files[0], btn = e.target.querySelector('[type="submit"]'); btn.disabled = true; btn.textContent = "Saving…";
          var pre = f ? uploadTpl(f, slugify(d.title) || "programme").then(function (u) { row.cert_template_url = u; }) : Promise.resolve();
          if (!f && e.target.tpl_remove && e.target.tpl_remove.checked) row.cert_template_url = null;
          pre.then(function () {
            var q = p.id ? sb.from("programmes").update(row).eq("id", p.id) : sb.from("programmes").insert(Object.assign({ slug: slugify(d.title) + "-" + Date.now().toString(36) }, row));
            return q.then(function (r) { if (done(r, "Saved.")) progs(); });
          }).catch(function (err) { say("Upload failed: " + (err.message || err), true); }).then(function () { btn.disabled = false; btn.textContent = "Save"; });
        };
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
        Promise.all([sb.from("programmes").select("id,title").order("starts_on", { ascending: false, nullsFirst: false }), sb.from("enrolments").select("*,programmes(title)").order("created_at", { ascending: false })]).then(function (res) {
          var P = res[0].data || [], E = res[1].data || [];
          V.innerHTML = '<div class="pt-head"><h2>Students</h2><button class="btn" type="button" data-new>Add a student</button></div>' +
            '<div class="pt-filters"><select data-prog><option value="">All masterclasses</option>' + P.map(function (p) { return '<option value="' + p.id + '"' + (state.prog === p.id ? " selected" : "") + ">" + esc(p.title) + "</option>"; }).join("") + '</select><input type="search" placeholder="Search name, email or phone" data-q></div><div class="pt-tablewrap"></div>';
          var tw = V.querySelector(".pt-tablewrap"), qs = V.querySelector("[data-q]"), ps = V.querySelector("[data-prog]");
          function draw() {
            var q = qs.value.toLowerCase(), rows = E.filter(function (e) { return (!ps.value || e.programme_id === ps.value) && (!q || [e.full_name, e.email, e.phone].join(" ").toLowerCase().indexOf(q) > -1); });
            tw.innerHTML = rows.length ? '<table class="pt-table"><thead><tr><th>Name</th><th>Masterclass</th><th>Status</th><th>Paid</th><th></th></tr></thead><tbody>' + rows.map(function (e) {
              return "<tr><td><b>" + esc(e.full_name || "—") + "</b><br><small>" + esc(e.email) + (e.phone ? " · " + esc(e.phone) : "") + "</small></td><td>" + esc(e.programmes ? e.programmes.title : "") + '</td><td><span class="pt-pill is-' + e.status + '">' + esc(STATUS[e.status] || e.status) + "</span></td><td>" + kes(e.amount_paid) + (e.total_fee ? " / " + kes(e.total_fee) : "") + '</td><td><button type="button" class="pt-link" data-edit="' + e.id + '">Edit</button></td></tr>';
            }).join("") + "</tbody></table><p class=\"pt-note\">" + rows.length + " shown</p>" : "<p>No students match.</p>";
          }
          ps.onchange = function () { state.prog = ps.value; draw(); }; qs.oninput = draw; draw();
          V.onclick = function (e) {
            var ed = e.target.closest("[data-edit]");
            if (ed) enrolForm(E.filter(function (x) { return x.id === ed.dataset.edit; })[0], P);
            if (e.target.closest("[data-new]")) enrolForm({ programme_id: state.prog }, P);
          };
        });
      }
      function enrolForm(x, P) {
        V.onclick = null;
        V.innerHTML = '<div class="pt-card"><h2>' + (x.id ? "Edit student" : "Add a student") + '</h2><form class="pt-form">' +
          '<label>Masterclass<select name="programme_id" required>' + P.map(function (p) { return '<option value="' + p.id + '"' + (x.programme_id === p.id ? " selected" : "") + ">" + esc(p.title) + "</option>"; }).join("") + "</select></label>" +
          '<div class="pt-two"><label>Full name<input name="full_name" value="' + esc(x.full_name) + '"></label><label>Email<input type="email" name="email" required value="' + esc(x.email) + '"></label></div>' +
          '<div class="pt-two"><label>Phone<input name="phone" value="' + esc(x.phone) + '"></label><label>Status<select name="status">' + Object.keys(STATUS).map(function (k) { return '<option value="' + k + '"' + (x.status === k ? " selected" : "") + ">" + STATUS[k] + "</option>"; }).join("") + "</select></label></div>" +
          '<div class="pt-two"><label>Total fee (KES)<input type="number" min="0" name="total_fee" value="' + esc(x.total_fee) + '"></label><label>Amount paid (KES)<input type="number" min="0" name="amount_paid" value="' + esc(x.amount_paid) + '"></label></div>' +
          '<label>Notes<textarea name="notes" rows="3">' + esc(x.notes) + "</textarea></label>" +
          (x.source && x.source !== "manual" ? '<p class="pt-note">Came from: ' + esc(x.source) + "</p>" : "") +
          '<div class="pt-row"><button class="btn" type="submit">Save</button><button type="button" class="pt-link" data-back>Cancel</button>' + (x.id ? '<button type="button" class="pt-link is-bad" data-del>Delete</button>' : "") + "</div></form></div>";
        V.querySelector("[data-back]").onclick = students;
        var del = V.querySelector("[data-del]"); if (del) del.onclick = function () { if (confirmTwice(del)) sb.from("enrolments").delete().eq("id", x.id).then(function (r) { if (done(r, "Deleted.")) students(); }); };
        V.querySelector("form").onsubmit = function (e) {
          e.preventDefault(); var d = formData(e.target);
          var row = { programme_id: d.programme_id, full_name: nz(d.full_name), email: d.email.toLowerCase(), phone: nz(d.phone), status: d.status, total_fee: num(d.total_fee), amount_paid: num(d.amount_paid) || 0, notes: nz(d.notes), updated_at: new Date().toISOString() };
          (x.id ? sb.from("enrolments").update(row).eq("id", x.id) : sb.from("enrolments").insert(row)).then(function (r) { if (done(r, "Saved.")) students(); });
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
      function certs() {
        V.innerHTML = "<p>Loading…</p>";
        Promise.all([sb.from("certificates").select("*,programmes(title)").order("created_at", { ascending: false }), sb.from("enrolments").select("email,full_name,programme_id,programmes(title)").eq("status", "paid"), sb.from("settings").select("value").eq("key", "default_cert_template").maybeSingle()]).then(function (res) {
          var C = res[0].data || [], E = res[1].data || [], DEF = res[2].data && res[2].data.value;
          V.innerHTML = '<div class="pt-card"><h2>Your certificate design</h2><p>' + (DEF ? "Your Canva design is used for every masterclass, unless a masterclass has its own." : "Right now certificates use the built-in CCA design. Upload your Canva design to use it instead.") + '</p>' + (DEF ? '<img class="pt-tpl" alt="" src="' + esc(DEF) + '">' : "") +
            '<form class="pt-form" data-def><label>Upload a design<input type="file" name="tpl" accept="image/png,image/jpeg" required></label><p class="pt-note">' + TPL_HELP + '</p><div class="pt-row"><button class="btn" type="submit">Use this design</button>' + (DEF ? '<button type="button" class="pt-link" data-def-off>Go back to the built-in design</button>' : "") + '<a class="pt-link" target="_blank" href="/certificate/?sample=1">Preview a sample</a></div></form></div>' + '<div class="pt-card"><h2>Issue a certificate</h2><form class="pt-form"><label>Paid student<select name="pick" required><option value="">Choose a student</option>' + E.map(function (e, i) { return '<option value="' + i + '">' + esc((e.full_name || e.email) + " · " + (e.programmes ? e.programmes.title : "")) + "</option>"; }).join("") + '</select></label><label>Name as it should appear<input name="full_name" required></label><label>Issue date<input type="date" name="issued_on" value="' + new Date().toISOString().slice(0, 10) + '"></label><button class="btn" type="submit">Issue certificate</button></form></div>' +
            '<div class="pt-card"><h2>Issued</h2>' + (C.length ? '<table class="pt-table"><thead><tr><th>Code</th><th>Name</th><th>Masterclass</th><th>Status</th><th></th></tr></thead><tbody>' + C.map(function (c) { return '<tr><td><a href="/certificate/?code=' + encodeURIComponent(c.code) + '" target="_blank">' + esc(c.code) + "</a></td><td>" + esc(c.full_name) + "</td><td>" + esc(c.programmes ? c.programmes.title : "") + '</td><td><span class="pt-pill is-' + (c.status === "valid" ? "paid" : "rejected") + '">' + esc(c.status) + '</span></td><td><button type="button" class="pt-link" data-flip="' + c.id + '" data-to="' + (c.status === "valid" ? "revoked" : "valid") + '">' + (c.status === "valid" ? "Revoke" : "Restore") + "</button></td></tr>"; }).join("") + "</tbody></table>" : "<p>None yet.</p>") + "</div>";
          var df = V.querySelector("[data-def]");
          df.onsubmit = function (ev) { ev.preventDefault(); var file = df.tpl.files[0]; if (!file) return; var b = df.querySelector('[type="submit"]'); b.disabled = true; b.textContent = "Uploading…";
            uploadTpl(file, "default").then(function (u) { return sb.from("settings").upsert({ key: "default_cert_template", value: u }); }).then(function (r) { if (done(r, "Design saved.")) certs(); }).catch(function (err) { say("Upload failed: " + (err.message || err), true); b.disabled = false; b.textContent = "Use this design"; }); };
          var off = V.querySelector("[data-def-off]"); if (off) off.onclick = function () { sb.from("settings").delete().eq("key", "default_cert_template").then(function (r) { if (done(r, "Back to the built-in design.")) certs(); }); };
          var f = V.querySelector("form:not([data-def])");
          f.pick.onchange = function () { var e = E[f.pick.value]; if (e) f.full_name.value = e.full_name || ""; };
          f.onsubmit = function (ev) {
            ev.preventDefault(); var e = E[f.pick.value]; if (!e) return;
            sb.rpc("next_certificate_code").then(function (r) {
              if (!done(r)) return;
              sb.from("certificates").insert({ code: r.data, email: e.email, full_name: f.full_name.value.trim(), programme_id: e.programme_id, issued_on: f.issued_on.value }).then(function (r2) { if (done(r2, "Certificate " + r.data + " issued.")) certs(); });
            });
          };
          V.onclick = function (ev) { var b = ev.target.closest("[data-flip]"); if (b) sb.from("certificates").update({ status: b.dataset.to }).eq("id", b.dataset.flip).then(function (r) { if (done(r, "Updated.")) certs(); }); };
        });
      }
      go(cur);
    });
  }
})();
