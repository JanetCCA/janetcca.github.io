// Comments under articles and case studies. Reading is open to everyone; posting needs a sign-in
// (email link or Google), using the same accounts as the student dashboard. Loads only when the
// visitor scrolls near the comments, so articles stay light.
(function () {
  "use strict";
  var box = document.querySelector("[data-comments]");
  if (!box) return;
  var URL_ = "https://ooffjecrfouhrlttonft.supabase.co";
  var KEY = "sb_publishable_K_32ngC-3_0HFFkRdzMVIA_qmb2w7wh";
  var path = box.getAttribute("data-comments");
  var sb, me = null, admin = false, all = [], replyTo = null;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function when(d) { try { return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return ""; } }
  function initial(n) { return esc((String(n || "?").trim()[0] || "?").toUpperCase()); }
  function savedName() { try { return localStorage.getItem("cca-comment-name") || ""; } catch (e) { return ""; } }
  function keepName(n) { try { localStorage.setItem("cca-comment-name", n); } catch (e) {} }

  var list = box.querySelector(".cm__list"), formWrap = box.querySelector(".cm__form"), count = box.querySelector(".cm__count");

  function one(c, isReply) {
    var mine = me && c.user_id === me.id;
    var tools = "";
    if (!isReply && me) tools += '<button type="button" class="cm__act" data-reply="' + c.id + '">Reply</button>';
    if (mine || admin) tools += '<button type="button" class="cm__act" data-del="' + c.id + '">Delete</button>';
    if (admin) tools += '<button type="button" class="cm__act" data-hide="' + c.id + '" data-to="' + (!c.hidden) + '">' + (c.hidden ? "Show" : "Hide") + "</button>";
    return '<li class="cm__item' + (c.is_team ? " cm__item--team" : "") + (c.hidden ? " cm__item--hidden" : "") + '">' +
      '<span class="cm__av" aria-hidden="true">' + (c.is_team ? "CCA" : initial(c.display_name)) + "</span>" +
      '<div class="cm__body"><p class="cm__who"><b>' + esc(c.display_name) + "</b>" + (c.is_team ? '<span class="cm__badge">CCA team</span>' : "") +
      '<time datetime="' + esc(c.created_at) + '">' + when(c.created_at) + "</time></p>" +
      '<p class="cm__text">' + esc(c.body).replace(/\n/g, "<br>") + "</p>" + (tools ? '<p class="cm__tools">' + tools + "</p>" : "") +
      (!isReply ? '<ol class="cm__replies">' + all.filter(function (r) { return r.parent_id === c.id; }).map(function (r) { return one(r, true); }).join("") + "</ol>" : "") +
      "</div></li>";
  }

  function draw() {
    var top = all.filter(function (c) { return !c.parent_id; });
    var shown = all.filter(function (c) { return !c.hidden; }).length;
    count.textContent = shown ? shown + (shown === 1 ? " comment" : " comments") : "";
    list.innerHTML = top.length ? top.map(function (c) { return one(c, false); }).join("") :
      '<li class="cm__empty">No comments yet. Start the conversation: what stood out to you?</li>';
  }

  function load() {
    return sb.from("comments").select("id,parent_id,user_id,display_name,body,is_team,hidden,created_at")
      .eq("post_path", path).order("created_at", { ascending: true })
      .then(function (r) { all = r.data || []; draw(); });
  }

  function signInCard() {
    formWrap.innerHTML = '<div class="cm__signin"><p class="cm__lead">Sign in to join the conversation</p>' +
      '<p class="cm__small">No password. We email you a link, or you can use Google.</p>' +
      '<form class="cm__row"><input type="email" name="email" required autocomplete="email" inputmode="email" placeholder="Your email address" aria-label="Your email address">' +
      '<button class="btn" type="submit">Email me a link</button></form>' +
      '<button class="btn btn--ghost" type="button" data-google>Continue with Google</button><p class="cm__msg" role="status"></p></div>';
    var f = formWrap.querySelector("form"), msg = formWrap.querySelector(".cm__msg");
    var back = location.origin + location.pathname + "#comments";
    formWrap.querySelector("[data-google]").addEventListener("click", function () {
      sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: back } }).then(function (r) { if (r.error) msg.textContent = "Google sign-in is not available right now. Please use the email link."; });
    });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var b = f.querySelector("button"), em = f.email.value.trim().toLowerCase();
      b.disabled = true; b.textContent = "Sending…";
      sb.auth.signInWithOtp({ email: em, options: { emailRedirectTo: back } }).then(function (r) {
        b.disabled = false; b.textContent = "Email me a link";
        msg.textContent = r.error ? "We could not send the link. Please try again in a minute." : "Check your inbox for a sign-in link from us. Open it on this device and you will come straight back here.";
      });
    });
  }

  function writeForm() {
    var meta = (me.user_metadata || {});
    var name = savedName() || meta.full_name || meta.name || "";
    var rep = replyTo ? all.filter(function (c) { return c.id === replyTo; })[0] : null;
    formWrap.innerHTML = '<form class="cm__write">' +
      (rep ? '<p class="cm__replying">Replying to <b>' + esc(rep.display_name) + '</b> <button type="button" class="cm__act" data-cancel>Cancel</button></p>' : "") +
      '<label class="cm__lab">Your name<input name="name" required maxlength="60" value="' + esc(name) + '" autocomplete="name"></label>' +
      '<label class="cm__lab">Your comment or question<textarea name="body" required maxlength="2000" rows="4" placeholder="Share a thought, a question or what you will try first."></textarea></label>' +
      '<div class="cm__row cm__row--end"><span class="cm__small">Signed in as ' + esc(me.email) + ' · <button type="button" class="cm__act" data-out>Sign out</button></span>' +
      '<button class="btn" type="submit">' + (rep ? "Post reply" : "Post comment") + '</button></div><p class="cm__msg" role="status"></p></form>';
    var f = formWrap.querySelector("form"), msg = f.querySelector(".cm__msg");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var n = f.name.value.trim(), t = f.body.value.trim(), b = f.querySelector("[type=submit]");
      if (!n || !t) return;
      b.disabled = true; keepName(n);
      sb.from("comments").insert({ post_path: path, parent_id: replyTo, display_name: n, body: t, is_team: admin }).then(function (r) {
        b.disabled = false;
        if (r.error) { msg.textContent = /wait/i.test(r.error.message) ? "Please wait a few minutes before posting again." : "That did not post. Please try again."; return; }
        replyTo = null; load().then(writeForm);
      });
    });
    if (rep) { f.body.focus(); }
  }

  box.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    if (t.hasAttribute("data-out")) { sb.auth.signOut().then(function () { me = null; admin = false; draw(); signInCard(); }); }
    else if (t.hasAttribute("data-cancel")) { replyTo = null; writeForm(); }
    else if (t.getAttribute("data-reply")) { replyTo = t.getAttribute("data-reply"); writeForm(); formWrap.scrollIntoView({ block: "center" }); }
    else if (t.getAttribute("data-del")) { if (confirmDel(t)) sb.from("comments").delete().eq("id", t.getAttribute("data-del")).then(load); }
    else if (t.getAttribute("data-hide")) { sb.from("comments").update({ hidden: t.getAttribute("data-to") === "true" }).eq("id", t.getAttribute("data-hide")).then(load); }
  });
  // Two taps to delete, so nothing disappears by accident.
  function confirmDel(t) { if (t.dataset.sure) return true; t.dataset.sure = "1"; t.textContent = "Tap again to delete"; setTimeout(function () { delete t.dataset.sure; t.textContent = "Delete"; }, 4000); return false; }

  function boot() {
    sb = window.supabase.createClient(URL_, KEY, { auth: { flowType: "implicit", persistSession: true, detectSessionInUrl: true } });
    sb.auth.getSession().then(function (r) {
      var s = r.data && r.data.session; me = s ? s.user : null;
      // A signed-in member who reaches the end of an article is noted as having read it (see the privacy policy).
      if (me) sb.rpc("note_activity", { p_kind: "article", p_item: ((document.querySelector("h1") || {}).textContent || document.title).trim() }).then(function () {});
      var ready = me ? sb.rpc("is_admin").then(function (a) { admin = !!a.data; }) : Promise.resolve();
      ready.then(load).then(function () { me ? writeForm() : signInCard(); });
    });
    sb.auth.onAuthStateChange(function (ev, s) {
      if (ev === "SIGNED_IN" && (!me || me.id !== s.user.id)) { me = s.user; sb.rpc("is_admin").then(function (a) { admin = !!a.data; load().then(writeForm); }); }
    });
  }
  function fetchLib() {
    if (window.supabase) return boot();
    var s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/dist/umd/supabase.js";
    s.onload = boot; s.onerror = function () { list.innerHTML = '<li class="cm__empty">Comments could not load. Please refresh the page.</li>'; };
    document.head.appendChild(s);
  }
  // Load straight away if the visitor arrived from a sign-in link or a #comments link; otherwise when they get close.
  if (/access_token|#comments/.test(location.hash) || !("IntersectionObserver" in window)) fetchLib();
  else { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); fetchLib(); } }, { rootMargin: "800px 0px" }); io.observe(box); }
})();
